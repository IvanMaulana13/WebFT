import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { lowonganPekerjaan } from "@/lib/db/schema";
import { lowonganPekerjaanSchema } from "@/lib/validations";
import { asc, eq, isNull } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

export async function GET() {
  try {
    const rows = await db
      .select()
      .from(lowonganPekerjaan)
      .where(isNull(lowonganPekerjaan.deletedAt))
      .orderBy(asc(lowonganPekerjaan.deadline));

    return NextResponse.json({ data: rows });
  } catch (error) {
    console.error("[GET /api/informasi/lowongan]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data lowongan pekerjaan" },
      { status: 500 }
    );
  }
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
    const parsed = lowonganPekerjaanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const data = parsed.data;

    const [inserted] = await db
      .insert(lowonganPekerjaan)
      .values({
        judul: data.judul,
        perusahaan: data.perusahaan || null,
        deskripsi: data.deskripsi,
        linkPengajuan: data.linkPengajuan,
        deadline: new Date(data.deadline),
        gambarUrl: data.gambarUrl || null,
      })
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "lowongan_pekerjaan",
      recordId: inserted.id,
      detail: JSON.stringify({ judul: data.judul, deadline: data.deadline }),
    });

    const [created] = await db
      .select()
      .from(lowonganPekerjaan)
      .where(eq(lowonganPekerjaan.id, inserted.id))
      .limit(1);

    revalidatePath("/id/informasi/lowongan-kerja");
    revalidatePath("/en/informasi/lowongan-kerja");

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/informasi/lowongan]", error);
    return NextResponse.json(
      { error: "Gagal menambahkan lowongan pekerjaan" },
      { status: 500 }
    );
  }
}
