import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { programStudi } from "@/lib/db/schema";
import { sql } from "drizzle-orm";

// ─────────────────────────────────────────────
// GET /api/pmb/prodi-logo (PUBLIK, read-only)
// ─────────────────────────────────────────────
export async function GET() {
  try {
    const rows = await db
      .select({
        id: programStudi.id,
        nama: programStudi.nama,
        kode: programStudi.kode,
        logo_url: programStudi.logoUrl,
      })
      .from(programStudi)
      .orderBy(sql`FIELD(${programStudi.kode}, 'TS', 'IF', 'TIP')`, programStudi.id);

    return NextResponse.json({ data: rows });
  } catch (error) {
    console.error("[GET /api/pmb/prodi-logo]", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar logo program studi" },
      { status: 500 }
    );
  }
}
