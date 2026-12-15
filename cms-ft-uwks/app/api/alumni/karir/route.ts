import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { karirLayanan } from "@/lib/db/schema";
import { karirLayananSchema } from "@/lib/validations";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

export async function GET() {
  try {
    let [data] = await db
      .select()
      .from(karirLayanan)
      .where(eq(karirLayanan.id, 1))
      .limit(1);

    if (!data) {
      data = {
        id: 1,
        narasi: null,
        offlineAktif: true,
        lokasi:
          "Ruangan Pengembangan Karir, Alumni dan Sertifikasi Profesi Gedung G Lantai 2",
        jamLayananOffline: null,
        onlineAktif: false,
        kontakPenanggungJawab: null,
        updatedBy: null,
        updatedAt: new Date(),
      };
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/alumni/karir]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data layanan pengembangan karir" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = karirLayananSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const {
      narasi,
      offlineAktif,
      lokasi,
      jamLayananOffline,
      onlineAktif,
      kontakPenanggungJawab,
    } = parsed.data;

    const [existing] = await db
      .select()
      .from(karirLayanan)
      .where(eq(karirLayanan.id, 1))
      .limit(1);

    if (existing) {
      await db
        .update(karirLayanan)
        .set({
          narasi: narasi || null,
          offlineAktif,
          lokasi: lokasi || null,
          jamLayananOffline: jamLayananOffline || null,
          onlineAktif,
          kontakPenanggungJawab: kontakPenanggungJawab || null,
          updatedBy: Number(session.user.id),
        })
        .where(eq(karirLayanan.id, 1));
    } else {
      await db.insert(karirLayanan).values({
        id: 1,
        narasi: narasi || null,
        offlineAktif,
        lokasi: lokasi || null,
        jamLayananOffline: jamLayananOffline || null,
        onlineAktif,
        kontakPenanggungJawab: kontakPenanggungJawab || null,
        updatedBy: Number(session.user.id),
      });
    }

    await logActivity({
      userId: Number(session.user.id),
      action: "update",
      module: "karir_layanan",
      recordId: 1,
      detail: JSON.stringify({ offlineAktif, onlineAktif }),
    });

    const [updated] = await db
      .select()
      .from(karirLayanan)
      .where(eq(karirLayanan.id, 1))
      .limit(1);

    revalidatePath("/id/alumni/pengembangan-karir");
    revalidatePath("/en/alumni/pengembangan-karir");

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("[PUT /api/alumni/karir]", error);
    return NextResponse.json(
      { error: "Gagal menyimpan informasi layanan pengembangan karir" },
      { status: 500 }
    );
  }
}
