import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { prominentAlumni } from "@/lib/db/schema";
import { prominentAlumniSchema } from "@/lib/validations";
import { and, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PUT /api/alumni/prominent/[id] (Wajib auth)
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
  const alumniId = parseInt(id, 10);
  if (isNaN(alumniId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(prominentAlumni)
    .where(and(eq(prominentAlumni.id, alumniId), isNull(prominentAlumni.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Data alumni tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const rawTahun = body.tahunLulus ?? body.tahun_lulus;
    const normalizedBody = {
      nama: body.nama ?? "",
      fotoUrl:
        body.fotoUrl !== undefined || body.foto_url !== undefined
          ? (body.fotoUrl ?? body.foto_url ?? "")
          : existing.fotoUrl ?? "",
      caption: body.caption ?? "",
      tahunLulus:
        rawTahun === null || rawTahun === undefined || rawTahun === ""
          ? null
          : rawTahun,
      tempatBekerja: body.tempatBekerja ?? body.tempat_bekerja ?? "",
    };

    const parsed = prominentAlumniSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { nama, fotoUrl, caption, tahunLulus, tempatBekerja } = parsed.data;

    await db
      .update(prominentAlumni)
      .set({
        nama,
        fotoUrl: fotoUrl && fotoUrl.trim() !== "" ? fotoUrl.trim() : null,
        caption,
        tahunLulus,
        tempatBekerja,
      })
      .where(eq(prominentAlumni.id, alumniId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "prominent_alumni",
      recordId: alumniId,
      detail: JSON.stringify({ nama, tahunLulus, tempatBekerja, caption }),
    });

    const [updated] = await db
      .select()
      .from(prominentAlumni)
      .where(eq(prominentAlumni.id, alumniId))
      .limit(1);

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/alumni/prominent/[id]]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data alumni" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE /api/alumni/prominent/[id] — Soft Delete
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
  const alumniId = parseInt(id, 10);
  if (isNaN(alumniId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: prominentAlumni.id, nama: prominentAlumni.nama })
    .from(prominentAlumni)
    .where(and(eq(prominentAlumni.id, alumniId), isNull(prominentAlumni.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Data alumni tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    await db
      .update(prominentAlumni)
      .set({ deletedAt: new Date() })
      .where(eq(prominentAlumni.id, alumniId));

    await logActivity({
      userId: Number(session.user.id),
      action: "delete",
      module: "prominent_alumni",
      recordId: alumniId,
      detail: JSON.stringify({ nama: existing.nama }),
    });

    return NextResponse.json({ message: "Data alumni berhasil dihapus" });
  } catch (error) {
    console.error("[DELETE /api/alumni/prominent/[id]]", error);
    return NextResponse.json(
      { error: "Gagal menghapus data alumni" },
      { status: 500 }
    );
  }
}
