import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { fasilitas } from "@/lib/db/schema";
import { fasilitasSchema } from "@/lib/validations";
import { and, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PUT /api/informasi/fasilitas/[id] (Wajib auth)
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
  const fasilitasId = parseInt(id, 10);
  if (isNaN(fasilitasId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(fasilitas)
    .where(and(eq(fasilitas.id, fasilitasId), isNull(fasilitas.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Fasilitas tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const normalizedBody = {
      namaRuangan: body.namaRuangan ?? body.nama_ruangan ?? "",
      fotoUrl: body.fotoUrl ?? body.foto_url ?? existing.fotoUrl,
    };

    const parsed = fasilitasSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { namaRuangan, fotoUrl } = parsed.data;

    // Tidak menghapus file lama dari disk (soft-delete policy)
    await db
      .update(fasilitas)
      .set({
        namaRuangan,
        fotoUrl,
      })
      .where(eq(fasilitas.id, fasilitasId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "fasilitas",
      recordId: fasilitasId,
      detail: JSON.stringify({ namaRuangan }),
    });

    const [updated] = await db
      .select()
      .from(fasilitas)
      .where(eq(fasilitas.id, fasilitasId))
      .limit(1);

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/informasi/fasilitas/[id]]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui fasilitas" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE /api/informasi/fasilitas/[id] — Soft Delete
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
  const fasilitasId = parseInt(id, 10);
  if (isNaN(fasilitasId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: fasilitas.id, namaRuangan: fasilitas.namaRuangan })
    .from(fasilitas)
    .where(and(eq(fasilitas.id, fasilitasId), isNull(fasilitas.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Fasilitas tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    // Soft delete: isi deleted_at, jangan hapus file di disk
    await db
      .update(fasilitas)
      .set({ deletedAt: new Date() })
      .where(eq(fasilitas.id, fasilitasId));

    await logActivity({
      userId: Number(session.user.id),
      action: "delete",
      module: "fasilitas",
      recordId: fasilitasId,
      detail: JSON.stringify({ namaRuangan: existing.namaRuangan }),
    });

    return NextResponse.json({ message: "Fasilitas berhasil dihapus" });
  } catch (error) {
    console.error("[DELETE /api/informasi/fasilitas/[id]]", error);
    return NextResponse.json(
      { error: "Gagal menghapus fasilitas" },
      { status: 500 }
    );
  }
}
