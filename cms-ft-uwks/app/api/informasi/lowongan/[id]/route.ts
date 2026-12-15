import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { lowonganPekerjaan } from "@/lib/db/schema";
import { lowonganPekerjaanSchema } from "@/lib/validations";
import { and, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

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
  const lowonganId = parseInt(id, 10);
  if (isNaN(lowonganId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: lowonganPekerjaan.id })
    .from(lowonganPekerjaan)
    .where(
      and(
        eq(lowonganPekerjaan.id, lowonganId),
        isNull(lowonganPekerjaan.deletedAt)
      )
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "Lowongan tidak ditemukan" },
      { status: 404 }
    );
  }

  try {
    const body = await request.json();
    const parsed = lowonganPekerjaanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const data = parsed.data;

    await db
      .update(lowonganPekerjaan)
      .set({
        judul: data.judul,
        perusahaan: data.perusahaan || null,
        deskripsi: data.deskripsi,
        linkPengajuan: data.linkPengajuan,
        deadline: new Date(data.deadline),
        gambarUrl: data.gambarUrl || null,
      })
      .where(eq(lowonganPekerjaan.id, lowonganId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "lowongan_pekerjaan",
      recordId: lowonganId,
      detail: JSON.stringify({ judul: data.judul, deadline: data.deadline }),
    });

    const [updated] = await db
      .select()
      .from(lowonganPekerjaan)
      .where(eq(lowonganPekerjaan.id, lowonganId))
      .limit(1);

    revalidatePath("/id/informasi/lowongan-kerja");
    revalidatePath("/en/informasi/lowongan-kerja");

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/informasi/lowongan/[id]]", error);
    return NextResponse.json(
      { error: "Gagal mengubah lowongan pekerjaan" },
      { status: 500 }
    );
  }
}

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
  const lowonganId = parseInt(id, 10);
  if (isNaN(lowonganId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  await db
    .update(lowonganPekerjaan)
    .set({ deletedAt: new Date() })
    .where(
      and(
        eq(lowonganPekerjaan.id, lowonganId),
        isNull(lowonganPekerjaan.deletedAt)
      )
    );

  await logActivity({
    userId: Number(session.user.id),
    action: "delete",
    module: "lowongan_pekerjaan",
    recordId: lowonganId,
  });

  revalidatePath("/id/informasi/lowongan-kerja");
  revalidatePath("/en/informasi/lowongan-kerja");

  return NextResponse.json({ message: "Lowongan pekerjaan berhasil dihapus" });
}
