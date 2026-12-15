import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pmbBrosur, programStudi } from "@/lib/db/schema";
import { pmbBrosurSchema } from "@/lib/validations";
import { and, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PUT /api/pmb/brosur/[id] (Auth: admin | super_admin)
// ─────────────────────────────────────────────
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const brosurId = parseInt(id, 10);
  if (isNaN(brosurId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: pmbBrosur.id })
    .from(pmbBrosur)
    .where(and(eq(pmbBrosur.id, brosurId), isNull(pmbBrosur.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Brosur tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const parsed = pmbBrosurSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { judul, prodiId, fileUrl } = parsed.data;
    const normalizedProdiId = prodiId ?? null;
    let prodiNamaLabel = "Umum";

    if (normalizedProdiId !== null) {
      const [prodi] = await db
        .select({ id: programStudi.id, nama: programStudi.nama })
        .from(programStudi)
        .where(eq(programStudi.id, normalizedProdiId))
        .limit(1);

      if (!prodi) {
        return NextResponse.json(
          { error: "Program studi tidak ditemukan" },
          { status: 422 }
        );
      }
      prodiNamaLabel = prodi.nama;
    }

    await db
      .update(pmbBrosur)
      .set({
        judul,
        prodiId: normalizedProdiId,
        fileUrl,
      })
      .where(eq(pmbBrosur.id, brosurId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "pmb",
      recordId: brosurId,
      detail: JSON.stringify({
        type: "pmb_brosur",
        judul,
        prodi: prodiNamaLabel,
      }),
    });

    const [updated] = await db
      .select({
        id: pmbBrosur.id,
        judul: pmbBrosur.judul,
        prodiId: pmbBrosur.prodiId,
        prodiNama: programStudi.nama,
        fileUrl: pmbBrosur.fileUrl,
        orderIndex: pmbBrosur.orderIndex,
        createdAt: pmbBrosur.createdAt,
        updatedAt: pmbBrosur.updatedAt,
      })
      .from(pmbBrosur)
      .leftJoin(programStudi, eq(pmbBrosur.prodiId, programStudi.id))
      .where(eq(pmbBrosur.id, brosurId))
      .limit(1);

    revalidatePath("/id/informasi/pmb");
    revalidatePath("/en/informasi/pmb");

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/pmb/brosur/[id]]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui brosur PMB" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE /api/pmb/brosur/[id] — Soft Delete
// ─────────────────────────────────────────────
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const brosurId = parseInt(id, 10);
  if (isNaN(brosurId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: pmbBrosur.id, judul: pmbBrosur.judul })
    .from(pmbBrosur)
    .where(and(eq(pmbBrosur.id, brosurId), isNull(pmbBrosur.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Brosur tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    await db
      .update(pmbBrosur)
      .set({ deletedAt: new Date() })
      .where(eq(pmbBrosur.id, brosurId));

    await logActivity({
      userId: Number(session.user.id),
      action: "delete",
      module: "pmb",
      recordId: brosurId,
      detail: JSON.stringify({ type: "pmb_brosur", judul: existing.judul }),
    });

    revalidatePath("/id/informasi/pmb");
    revalidatePath("/en/informasi/pmb");

    return NextResponse.json({ message: "Brosur berhasil dihapus" });
  } catch (error) {
    console.error("[DELETE /api/pmb/brosur/[id]]", error);
    return NextResponse.json(
      { error: "Gagal menghapus brosur PMB" },
      { status: 500 }
    );
  }
}
