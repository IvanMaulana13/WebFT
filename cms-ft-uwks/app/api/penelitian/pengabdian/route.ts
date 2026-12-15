import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pengabdianMedia } from "@/lib/db/schema";
import { pengabdianMediaSchema } from "@/lib/validations";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/penelitian/pengabdian (PUBLIK, read-only)
// Query params: media_type ('foto' | 'video'), page, limit
// ─────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const mediaTypeParam = searchParams.get("media_type");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12)
    );
    const offset = (page - 1) * limit;

    const whereClause = and(
      isNull(pengabdianMedia.deletedAt),
      mediaTypeParam === "foto" || mediaTypeParam === "video"
        ? eq(pengabdianMedia.mediaType, mediaTypeParam)
        : undefined
    );

    const [rows, countResult] = await Promise.all([
      db
        .select()
        .from(pengabdianMedia)
        .where(whereClause)
        .orderBy(
          sql`CASE WHEN ${pengabdianMedia.tanggalKegiatan} IS NULL THEN 1 ELSE 0 END ASC`,
          desc(pengabdianMedia.tanggalKegiatan),
          desc(pengabdianMedia.createdAt)
        )
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(pengabdianMedia)
        .where(whereClause),
    ]);

    const total = Number(countResult[0]?.count ?? 0);

    return NextResponse.json({
      data: rows,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("[GET /api/penelitian/pengabdian]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data pengabdian" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// POST /api/penelitian/pengabdian (Wajib auth)
// ─────────────────────────────────────────────
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const normalizedBody = {
      mediaType: body.mediaType ?? body.media_type,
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

    const [inserted] = await db
      .insert(pengabdianMedia)
      .values({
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
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "pengabdian",
      recordId: inserted.id,
      detail: JSON.stringify({ mediaType, caption: caption.slice(0, 80) }),
    });

    const [newRecord] = await db
      .select()
      .from(pengabdianMedia)
      .where(eq(pengabdianMedia.id, inserted.id))
      .limit(1);

    return NextResponse.json({ data: newRecord }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/penelitian/pengabdian]", error);
    return NextResponse.json(
      { error: "Gagal menyimpan media pengabdian" },
      { status: 500 }
    );
  }
}
