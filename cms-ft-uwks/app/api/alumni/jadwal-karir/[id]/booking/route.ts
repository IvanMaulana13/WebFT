import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { jadwalKarir } from "@/lib/db/schema";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

const bookingSchema = z.object({
  nama_pemesan: z.string().min(1, "Nama pemesan wajib diisi").max(255),
  nim_pemesan: z.string().min(1, "NPM / NIM wajib diisi").max(50),
  keperluan: z.string().min(1, "Keperluan wajib diisi").max(1000),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const jadwalId = parseInt(id, 10);
  if (isNaN(jadwalId)) {
    return NextResponse.json({ error: "ID jadwal tidak valid" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const [existing] = await db
      .select()
      .from(jadwalKarir)
      .where(
        and(
          eq(jadwalKarir.id, jadwalId),
          eq(jadwalKarir.status, "tersedia"),
          isNull(jadwalKarir.deletedAt)
        )
      )
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Slot jadwal sudah terisi atau tidak ditemukan" },
        { status: 400 }
      );
    }

    await db
      .update(jadwalKarir)
      .set({ status: "terisi" })
      .where(eq(jadwalKarir.id, jadwalId));

    revalidatePath("/id/alumni/pengembangan-karir");
    revalidatePath("/en/alumni/pengembangan-karir");

    return NextResponse.json({
      success: true,
      message:
        "Permintaan janji temu berhasil dikirim, silakan konfirmasi ulang ke kontak penanggung jawab.",
    });
  } catch (error) {
    console.error("[POST /api/alumni/jadwal-karir/[id]/booking]", error);
    return NextResponse.json(
      { error: "Gagal memproses booking jadwal konsultasi karir" },
      { status: 500 }
    );
  }
}
