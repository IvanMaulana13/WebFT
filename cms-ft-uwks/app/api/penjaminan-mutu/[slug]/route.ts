import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { penjaminanMutuDokumen, users } from "@/lib/db/schema";
import { penjaminanMutuUpdateSchema } from "@/lib/validations";
import {
  isValidPenjaminanMutuSlug,
  PENJAMINAN_MUTU_MAP,
} from "@/lib/constants/penjaminan-mutu";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/penjaminan-mutu/[slug] (PUBLIK, read-only)
// ─────────────────────────────────────────────
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!isValidPenjaminanMutuSlug(slug)) {
    return NextResponse.json(
      { error: "Dokumen penjaminan mutu tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const [row] = await db
      .select({
        id: penjaminanMutuDokumen.id,
        slug: penjaminanMutuDokumen.slug,
        narasi: penjaminanMutuDokumen.narasi,
        fileUrl: penjaminanMutuDokumen.fileUrl,
        keteranganBerkas: penjaminanMutuDokumen.keteranganBerkas,
        updatedAt: penjaminanMutuDokumen.updatedAt,
        updatedByName: users.name,
      })
      .from(penjaminanMutuDokumen)
      .leftJoin(users, eq(penjaminanMutuDokumen.updatedBy, users.id))
      .where(eq(penjaminanMutuDokumen.slug, slug))
      .limit(1);

    const meta = PENJAMINAN_MUTU_MAP[slug];

    const result = row ?? {
      id: 0,
      slug,
      narasi: meta.defaultNarasi,
      fileUrl: null,
      keteranganBerkas: null,
      updatedAt: null,
      updatedByName: null,
    };

    return NextResponse.json({
      data: result,
      narasi: result.narasi,
      file_url: result.fileUrl,
      keterangan_berkas: result.keteranganBerkas,
      updated_at: result.updatedAt,
    });
  } catch (error) {
    console.error(`[GET /api/penjaminan-mutu/${slug}]`, error);
    return NextResponse.json(
      { error: "Gagal mengambil dokumen penjaminan mutu" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// PUT /api/penjaminan-mutu/[slug] (Wajib auth: admin | super_admin)
// ─────────────────────────────────────────────
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { slug } = await params;
  if (!isValidPenjaminanMutuSlug(slug)) {
    return NextResponse.json(
      { error: "Dokumen penjaminan mutu tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const normalizedBody = {
      narasi: body.narasi ?? "",
      keteranganBerkas:
        body.keteranganBerkas ?? body.keterangan_berkas ?? "",
      fileUrl: body.fileUrl ?? body.file_url,
    };

    const parsed = penjaminanMutuUpdateSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { narasi, keteranganBerkas, fileUrl } = parsed.data;
    const userId = Number(session.user.id);

    const [existing] = await db
      .select()
      .from(penjaminanMutuDokumen)
      .where(eq(penjaminanMutuDokumen.slug, slug))
      .limit(1);

    const nextFileUrl =
      fileUrl !== undefined
        ? fileUrl && fileUrl.trim() !== ""
          ? fileUrl.trim()
          : null
        : existing?.fileUrl ?? null;

    const nextKeterangan =
      keteranganBerkas && keteranganBerkas.trim() !== ""
        ? keteranganBerkas.trim()
        : null;

    let recordId: number;
    if (existing) {
      await db
        .update(penjaminanMutuDokumen)
        .set({
          narasi,
          fileUrl: nextFileUrl,
          keteranganBerkas: nextKeterangan,
          updatedBy: userId,
        })
        .where(eq(penjaminanMutuDokumen.id, existing.id));
      recordId = existing.id;
    } else {
      const [inserted] = await db
        .insert(penjaminanMutuDokumen)
        .values({
          slug,
          narasi,
          fileUrl: nextFileUrl,
          keteranganBerkas: nextKeterangan,
          updatedBy: userId,
        })
        .$returningId();
      recordId = inserted.id;
    }

    await logActivity({
      userId,
      action: "update",
      module: "penjaminan_mutu",
      recordId,
      detail: JSON.stringify({
        slug,
        hasFile: Boolean(nextFileUrl),
        keteranganBerkas: nextKeterangan,
      }),
    });

    const [updated] = await db
      .select({
        id: penjaminanMutuDokumen.id,
        slug: penjaminanMutuDokumen.slug,
        narasi: penjaminanMutuDokumen.narasi,
        fileUrl: penjaminanMutuDokumen.fileUrl,
        keteranganBerkas: penjaminanMutuDokumen.keteranganBerkas,
        updatedAt: penjaminanMutuDokumen.updatedAt,
        updatedByName: users.name,
      })
      .from(penjaminanMutuDokumen)
      .leftJoin(users, eq(penjaminanMutuDokumen.updatedBy, users.id))
      .where(eq(penjaminanMutuDokumen.id, recordId))
      .limit(1);

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error(`[PUT /api/penjaminan-mutu/${slug}]`, error);
    return NextResponse.json(
      { error: "Gagal menyimpan dokumen penjaminan mutu" },
      { status: 500 }
    );
  }
}
