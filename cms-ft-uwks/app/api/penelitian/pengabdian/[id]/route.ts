import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pengabdianMedia } from "@/lib/db/schema";
import { pengabdianMediaSchema } from "@/lib/validations";
import { and, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PUT /api/penelitian/pengabdian/[id] (Wajib auth)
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
    .from(pengabdianMedia)
    .where(and(eq(pengabdianMedia.id, recordId), isNull(pengabdianMedia.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Media pengabdian tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const normalizedBody = {
      mediaType: body.mediaType ?? body.media_type ?? existing.mediaType,
      fileUrl: body.fileUrl ?? body.file_url ?? "",
      videoLink: body.videoLink ?? body.video_link ?? "",
      caption: body.caption ?? "",
      tanggalKegiatan: body.tanggalKegiatan ?? body.tanggal_kegiatan ?? "",
    };

    const parsed = pengabdianMediaSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { mediaType, fileUrl, videoLink, caption, tanggalKegiatan } =
      parsed.data;

    await db
      .update(pengabdianMedia)
      .set({
        mediaType,
        fileUrl: fileUrl && fileUrl.trim() !== "" ? fileUrl.trim() : null,
        videoLink:
          mediaType === "video" && videoLink && videoLink.trim() !== ""
            ? videoLink.trim()
            : null,
        caption,
        tanggalKegiatan:
          tanggalKegiatan && tanggalKegiatan.trim() !== ""
            ? new Date(tanggalKegiatan.trim())
            : null,
      })
      .where(eq(pengabdianMedia.id, recordId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "pengabdian",
      recordId,
      detail: JSON.stringify({ mediaType, caption: caption.slice(0, 80) }),
    });

    const [updated] = await db
      .select()
      .from(pengabdianMedia)
      .where(eq(pengabdianMedia.id, recordId))
      .limit(1);

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/penelitian/pengabdian/[id]]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui media pengabdian" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// DELETE /api/penelitian/pengabdian/[id] — Soft Delete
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
    .select({ id: pengabdianMedia.id, caption: pengabdianMedia.caption })
    .from(pengabdianMedia)
    .where(and(eq(pengabdianMedia.id, recordId), isNull(pengabdianMedia.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Media pengabdian tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    await db
      .update(pengabdianMedia)
      .set({ deletedAt: new Date() })
      .where(eq(pengabdianMedia.id, recordId));

    await logActivity({
      userId: Number(session.user.id),
      action: "delete",
      module: "pengabdian",
      recordId,
      detail: JSON.stringify({ caption: existing.caption.slice(0, 80) }),
    });

    return NextResponse.json({ message: "Media pengabdian berhasil dihapus" });
  } catch (error) {
    console.error("[DELETE /api/penelitian/pengabdian/[id]]", error);
    return NextResponse.json(
      { error: "Gagal menghapus media pengabdian" },
      { status: 500 }
    );
  }
}
