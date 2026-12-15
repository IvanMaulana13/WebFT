import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jadwalKarir } from "@/lib/db/schema";
import { jadwalKarirSchema } from "@/lib/validations";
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
  const jadwalId = parseInt(id, 10);
  if (isNaN(jadwalId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  const [existing] = await db
    .select({ id: jadwalKarir.id })
    .from(jadwalKarir)
    .where(and(eq(jadwalKarir.id, jadwalId), isNull(jadwalKarir.deletedAt)))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Jadwal tidak ditemukan" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = jadwalKarirSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { tanggal, jam, status } = parsed.data;

    await db
      .update(jadwalKarir)
      .set({
        tanggal: new Date(tanggal),
        jam,
        status,
      })
      .where(eq(jadwalKarir.id, jadwalId));

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "jadwal_karir",
      recordId: jadwalId,
      detail: JSON.stringify({ tanggal, jam, status }),
    });

    const [updated] = await db
      .select()
      .from(jadwalKarir)
      .where(eq(jadwalKarir.id, jadwalId))
      .limit(1);

    revalidatePath("/id/alumni/pengembangan-karir");
    revalidatePath("/en/alumni/pengembangan-karir");

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/alumni/jadwal-karir/[id]]", error);
    return NextResponse.json(
      { error: "Gagal mengubah jadwal konsultasi karir" },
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
  const jadwalId = parseInt(id, 10);
  if (isNaN(jadwalId)) {
    return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
  }

  await db
    .update(jadwalKarir)
    .set({ deletedAt: new Date() })
    .where(and(eq(jadwalKarir.id, jadwalId), isNull(jadwalKarir.deletedAt)));

  await logActivity({
    userId: Number(session.user.id),
    action: "delete",
    module: "jadwal_karir",
    recordId: jadwalId,
  });

  revalidatePath("/id/alumni/pengembangan-karir");
  revalidatePath("/en/alumni/pengembangan-karir");

  return NextResponse.json({ message: "Jadwal konsultasi karir berhasil dihapus" });
}
