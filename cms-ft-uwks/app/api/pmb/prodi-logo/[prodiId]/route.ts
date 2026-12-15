import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { programStudi } from "@/lib/db/schema";
import { pmbProdiLogoSchema } from "@/lib/validations";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PUT /api/pmb/prodi-logo/[prodiId] (Auth: admin | super_admin)
// Hanya mengubah kolom logo_url; tidak mengubah nama/kode prodi.
// ─────────────────────────────────────────────
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ prodiId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { prodiId: prodiIdStr } = await params;
  const prodiId = parseInt(prodiIdStr, 10);
  if (isNaN(prodiId)) {
    return NextResponse.json({ error: "ID program studi tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: programStudi.id, nama: programStudi.nama, kode: programStudi.kode })
    .from(programStudi)
    .where(eq(programStudi.id, prodiId))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Program studi tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const parsed = pmbProdiLogoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { logoUrl } = parsed.data;

    await db
      .update(programStudi)
      .set({ logoUrl })
      .where(eq(programStudi.id, prodiId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "pmb",
      recordId: prodiId,
      detail: JSON.stringify({
        type: "prodi_logo",
        prodi: existing.nama,
        logoUrl,
      }),
    });

    const [updated] = await db
      .select({
        id: programStudi.id,
        nama: programStudi.nama,
        kode: programStudi.kode,
        logo_url: programStudi.logoUrl,
      })
      .from(programStudi)
      .where(eq(programStudi.id, prodiId))
      .limit(1);

    revalidatePath("/id/informasi/pmb");
    revalidatePath("/en/informasi/pmb");

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/pmb/prodi-logo/[prodiId]]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui logo program studi" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE /api/pmb/prodi-logo/[prodiId] (Auth: admin | super_admin)
// Mengosongkan kolom logo_url prodi.
// ─────────────────────────────────────────────
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ prodiId: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { prodiId: prodiIdStr } = await params;
  const prodiId = parseInt(prodiIdStr, 10);
  if (isNaN(prodiId)) {
    return NextResponse.json({ error: "ID program studi tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: programStudi.id, nama: programStudi.nama })
    .from(programStudi)
    .where(eq(programStudi.id, prodiId))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Program studi tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    await db
      .update(programStudi)
      .set({ logoUrl: null })
      .where(eq(programStudi.id, prodiId));

    await logActivity({
      userId: Number(session.user.id),
      action: "delete",
      module: "pmb",
      recordId: prodiId,
      detail: JSON.stringify({
        type: "prodi_logo",
        prodi: existing.nama,
      }),
    });

    revalidatePath("/id/informasi/pmb");
    revalidatePath("/en/informasi/pmb");

    return NextResponse.json({ message: "Logo program studi berhasil dihapus" });
  } catch (error) {
    console.error("[DELETE /api/pmb/prodi-logo/[prodiId]]", error);
    return NextResponse.json(
      { error: "Gagal menghapus logo program studi" },
      { status: 500 }
    );
  }
}
