import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jadwalKarir } from "@/lib/db/schema";
import { jadwalKarirSchema } from "@/lib/validations";
import { and, asc, eq, gte, isNull, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const isPublic = searchParams.get("public") === "true";

  if (!isPublic) {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const statusFilter = searchParams.get("status")?.trim();
  const conditions = [isNull(jadwalKarir.deletedAt)];

  if (isPublic) {
    conditions.push(eq(jadwalKarir.status, "tersedia"));
    conditions.push(gte(jadwalKarir.tanggal, sql`CURDATE()`));
  } else if (
    statusFilter &&
    (statusFilter === "tersedia" || statusFilter === "terisi")
  ) {
    conditions.push(eq(jadwalKarir.status, statusFilter));
  }

  const rows = await db
    .select()
    .from(jadwalKarir)
    .where(and(...conditions))
    .orderBy(asc(jadwalKarir.tanggal), asc(jadwalKarir.jam));

  return NextResponse.json({ data: rows });
}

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
    const parsed = jadwalKarirSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { tanggal, jam, status } = parsed.data;

    const [inserted] = await db
      .insert(jadwalKarir)
      .values({
        tanggal: new Date(tanggal),
        jam,
        status: status || "tersedia",
      })
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "jadwal_karir",
      recordId: inserted.id,
      detail: JSON.stringify({ tanggal, jam }),
    });

    const [created] = await db
      .select()
      .from(jadwalKarir)
      .where(eq(jadwalKarir.id, inserted.id))
      .limit(1);

    revalidatePath("/id/alumni/pengembangan-karir");
    revalidatePath("/en/alumni/pengembangan-karir");

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/alumni/jadwal-karir]", error);
    return NextResponse.json(
      { error: "Gagal menambahkan jadwal konsultasi karir" },
      { status: 500 }
    );
  }
}
