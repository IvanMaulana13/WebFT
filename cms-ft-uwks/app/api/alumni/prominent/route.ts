import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { prominentAlumni } from "@/lib/db/schema";
import { prominentAlumniSchema } from "@/lib/validations";
import { and, asc, desc, eq, isNotNull, isNull, like, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/alumni/prominent (PUBLIK, read-only)
// Query params: search, tahun_lulus, page, limit
// ─────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const search = (searchParams.get("search") ?? "").trim();
    const tahunParam = searchParams.get("tahun_lulus");
    const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12)
    );
    const offset = (page - 1) * limit;

    const parsedTahun =
      tahunParam && tahunParam !== "all" ? parseInt(tahunParam, 10) : NaN;

    const whereClause = and(
      isNull(prominentAlumni.deletedAt),
      search ? like(prominentAlumni.nama, `%${search}%`) : undefined,
      !isNaN(parsedTahun) ? eq(prominentAlumni.tahunLulus, parsedTahun) : undefined
    );

    const [rows, countResult, yearsResult] = await Promise.all([
      db
        .select()
        .from(prominentAlumni)
        .where(whereClause)
        .orderBy(desc(prominentAlumni.tahunLulus), asc(prominentAlumni.nama))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(prominentAlumni)
        .where(whereClause),
      db
        .selectDistinct({ tahunLulus: prominentAlumni.tahunLulus })
        .from(prominentAlumni)
        .where(
          and(
            isNull(prominentAlumni.deletedAt),
            isNotNull(prominentAlumni.tahunLulus)
          )
        )
        .orderBy(desc(prominentAlumni.tahunLulus)),
    ]);

    const total = Number(countResult[0]?.count ?? 0);
    const availableYears = yearsResult
      .map((y) => y.tahunLulus)
      .filter((y): y is number => y !== null);

    return NextResponse.json({
      data: rows,
      availableYears,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("[GET /api/alumni/prominent]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data prominent alumni" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// POST /api/alumni/prominent (Wajib auth: admin | super_admin)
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
    const rawTahun = body.tahunLulus ?? body.tahun_lulus;
    const normalizedBody = {
      nama: body.nama ?? "",
      fotoUrl: body.fotoUrl ?? body.foto_url ?? "",
      caption: body.caption ?? "",
      tahunLulus:
        rawTahun === null || rawTahun === undefined || rawTahun === ""
          ? null
          : rawTahun,
      tempatBekerja: body.tempatBekerja ?? body.tempat_bekerja ?? "",
    };

    const parsed = prominentAlumniSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { nama, fotoUrl, caption, tahunLulus, tempatBekerja } = parsed.data;

    const [inserted] = await db
      .insert(prominentAlumni)
      .values({
        nama,
        fotoUrl: fotoUrl && fotoUrl.trim() !== "" ? fotoUrl.trim() : null,
        caption,
        tahunLulus,
        tempatBekerja,
      })
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "prominent_alumni",
      recordId: inserted.id,
      detail: JSON.stringify({ nama, tahunLulus, tempatBekerja, caption }),
    });

    const [newRecord] = await db
      .select()
      .from(prominentAlumni)
      .where(eq(prominentAlumni.id, inserted.id))
      .limit(1);

    return NextResponse.json({ data: newRecord }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/alumni/prominent]", error);
    return NextResponse.json(
      { error: "Gagal menambahkan prominent alumni" },
      { status: 500 }
    );
  }
}
