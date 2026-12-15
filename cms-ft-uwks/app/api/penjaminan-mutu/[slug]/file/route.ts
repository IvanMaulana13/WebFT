import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { penjaminanMutuDokumen } from "@/lib/db/schema";
import { isValidPenjaminanMutuSlug } from "@/lib/constants/penjaminan-mutu";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// DELETE /api/penjaminan-mutu/[slug]/file (Wajib auth)
// Hanya mengosongkan file_url dan keterangan_berkas; narasi tetap.
// ─────────────────────────────────────────────
export async function DELETE(
  _request: NextRequest,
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
    const [existing] = await db
      .select({ id: penjaminanMutuDokumen.id })
      .from(penjaminanMutuDokumen)
      .where(eq(penjaminanMutuDokumen.slug, slug))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Dokumen penjaminan mutu tidak ditemukan" },
        { status: 404 }
      );
    }

    const userId = Number(session.user.id);

    await db
      .update(penjaminanMutuDokumen)
      .set({
        fileUrl: null,
        keteranganBerkas: null,
        updatedBy: userId,
      })
      .where(eq(penjaminanMutuDokumen.id, existing.id));

    await logActivity({
      userId,
      action: "delete",
      module: "penjaminan_mutu",
      recordId: existing.id,
      detail: JSON.stringify({ slug, action: "delete_file" }),
    });

    return NextResponse.json({
      message: "Berkas penjaminan mutu berhasil dihapus",
    });
  } catch (error) {
    console.error(`[DELETE /api/penjaminan-mutu/${slug}/file]`, error);
    return NextResponse.json(
      { error: "Gagal menghapus berkas penjaminan mutu" },
      { status: 500 }
    );
  }
}
