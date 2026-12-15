import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jurnalSeminar } from "@/lib/db/schema";
import { jurnalSeminarSchema } from "@/lib/validations";
import { and, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PUT /api/penelitian/jurnal-seminar/[id] (Wajib auth)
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
  const recordId = parseInt(id, 10);
  if (isNaN(recordId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(jurnalSeminar)
    .where(and(eq(jurnalSeminar.id, recordId), isNull(jurnalSeminar.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Data jurnal/seminar tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const normalizedBody = {
      jenis: body.jenis ?? existing.jenis,
      nama: body.nama ?? "",
      tanggalSubmit: body.tanggalSubmit ?? body.tanggal_submit ?? "",
      penanggungJawab: body.penanggungJawab ?? body.penanggung_jawab ?? "",
      linkUrl: body.linkUrl ?? body.link_url ?? "",
      deskripsi: body.deskripsi ?? "",
    };

    const parsed = jurnalSeminarSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { jenis, nama, tanggalSubmit, penanggungJawab, linkUrl, deskripsi } =
      parsed.data;

    await db
      .update(jurnalSeminar)
      .set({
        jenis,
        nama,
        tanggalSubmit: new Date(tanggalSubmit),
        penanggungJawab:
          penanggungJawab && penanggungJawab.trim() !== ""
            ? penanggungJawab.trim()
            : null,
        linkUrl: linkUrl && linkUrl.trim() !== "" ? linkUrl.trim() : null,
        deskripsi:
          deskripsi && deskripsi.trim() !== "" ? deskripsi.trim() : null,
      })
      .where(eq(jurnalSeminar.id, recordId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "jurnal_seminar",
      recordId,
      detail: JSON.stringify({ jenis, nama, tanggalSubmit }),
    });

    const [updated] = await db
      .select()
      .from(jurnalSeminar)
      .where(eq(jurnalSeminar.id, recordId))
      .limit(1);

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/penelitian/jurnal-seminar/[id]]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui data jurnal & seminar" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE /api/penelitian/jurnal-seminar/[id] — Soft Delete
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
  const recordId = parseInt(id, 10);
  if (isNaN(recordId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: jurnalSeminar.id, nama: jurnalSeminar.nama, jenis: jurnalSeminar.jenis })
    .from(jurnalSeminar)
    .where(and(eq(jurnalSeminar.id, recordId), isNull(jurnalSeminar.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Data jurnal/seminar tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    await db
      .update(jurnalSeminar)
      .set({ deletedAt: new Date() })
      .where(eq(jurnalSeminar.id, recordId));

    await logActivity({
      userId: Number(session.user.id),
      action: "delete",
      module: "jurnal_seminar",
      recordId,
      detail: JSON.stringify({ jenis: existing.jenis, nama: existing.nama }),
    });

    return NextResponse.json({ message: "Data jurnal/seminar berhasil dihapus" });
  } catch (error) {
    console.error("[DELETE /api/penelitian/jurnal-seminar/[id]]", error);
    return NextResponse.json(
      { error: "Gagal menghapus data jurnal & seminar" },
      { status: 500 }
    );
  }
}
