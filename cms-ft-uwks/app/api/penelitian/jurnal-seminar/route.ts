import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { jurnalSeminar } from "@/lib/db/schema";
import { jurnalSeminarSchema } from "@/lib/validations";
import { JURNAL_SEMINAR_JENIS, type JurnalSeminarJenis } from "@/lib/constants/penelitian";
import { and, desc, eq, isNull, like } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/penelitian/jurnal-seminar (PUBLIK, read-only)
// Query params: jenis, search
// ─────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const jenisParam = searchParams.get("jenis");
    const search = (searchParams.get("search") ?? "").trim();

    const isValidJenis =
      jenisParam &&
      (JURNAL_SEMINAR_JENIS as readonly string[]).includes(jenisParam);

    const whereClause = and(
      isNull(jurnalSeminar.deletedAt),
      isValidJenis ? eq(jurnalSeminar.jenis, jenisParam as JurnalSeminarJenis) : undefined,
      search ? like(jurnalSeminar.nama, `%${search}%`) : undefined
    );

    const data = await db
      .select()
      .from(jurnalSeminar)
      .where(whereClause)
      .orderBy(desc(jurnalSeminar.tanggalSubmit), desc(jurnalSeminar.createdAt));

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/penelitian/jurnal-seminar]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data jurnal & seminar" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// POST /api/penelitian/jurnal-seminar (Wajib auth)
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
      jenis: body.jenis,
      nama: body.nama ?? "",
      tanggalSubmit: body.tanggalSubmit ?? body.tanggal_submit ?? "",
      penanggungJawab: body.penanggungJawab ?? body.penanggung_jawab ?? "",
      linkUrl: body.linkUrl ?? body.link_url ?? "",
      deskripsi: body.deskripsi ?? "",
    };

    const parsed = jurnalSeminarSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { jenis, nama, tanggalSubmit, penanggungJawab, linkUrl, deskripsi } =
      parsed.data;

    const [inserted] = await db
      .insert(jurnalSeminar)
      .values({
        jenis,
        nama,
        tanggalSubmit: new Date(tanggalSubmit),
        penanggungJawab:
          penanggungJawab && penanggungJawab.trim() !== ""
            ? penanggungJawab.trim()
            : null,
        linkUrl: linkUrl && linkUrl.trim() !== "" ? linkUrl.trim() : null,
        deskripsi:
          deskripsi && deskripsi.trim() !== "" ? deskripsi.trim() : null,
      })
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "jurnal_seminar",
      recordId: inserted.id,
      detail: JSON.stringify({ jenis, nama, tanggalSubmit }),
    });

    const [newRecord] = await db
      .select()
      .from(jurnalSeminar)
      .where(eq(jurnalSeminar.id, inserted.id))
      .limit(1);

    return NextResponse.json({ data: newRecord }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/penelitian/jurnal-seminar]", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data jurnal & seminar" },
      { status: 500 }
    );
  }
}
