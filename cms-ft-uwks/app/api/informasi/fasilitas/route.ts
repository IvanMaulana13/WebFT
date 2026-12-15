import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { fasilitas } from "@/lib/db/schema";
import { fasilitasSchema } from "@/lib/validations";
import { and, asc, desc, eq, isNull, like, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/informasi/fasilitas (PUBLIK, read-only)
// Query params: search
// ─────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const search = (request.nextUrl.searchParams.get("search") ?? "").trim();

    const whereClause = and(
      isNull(fasilitas.deletedAt),
      search ? like(fasilitas.namaRuangan, `%${search}%`) : undefined
    );

    const data = await db
      .select()
      .from(fasilitas)
      .where(whereClause)
      .orderBy(asc(fasilitas.orderIndex), desc(fasilitas.createdAt));

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/informasi/fasilitas]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data fasilitas" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// POST /api/informasi/fasilitas (Wajib auth)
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
    // Dukung payload snake_case (nama_ruangan, foto_url) maupun camelCase
    const normalizedBody = {
      namaRuangan: body.namaRuangan ?? body.nama_ruangan ?? "",
      fotoUrl: body.fotoUrl ?? body.foto_url ?? "",
    };

    const parsed = fasilitasSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { namaRuangan, fotoUrl } = parsed.data;

    const [maxOrderResult] = await db
      .select({
        maxOrder: sql<number>`COALESCE(MAX(${fasilitas.orderIndex}), -1)`,
      })
      .from(fasilitas)
      .where(isNull(fasilitas.deletedAt));

    const nextOrder = Number(maxOrderResult?.maxOrder ?? -1) + 1;

    const [inserted] = await db
      .insert(fasilitas)
      .values({
        namaRuangan,
        fotoUrl,
        orderIndex: nextOrder,
      })
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "fasilitas",
      recordId: inserted.id,
      detail: JSON.stringify({ namaRuangan }),
    });

    const [newRecord] = await db
      .select()
      .from(fasilitas)
      .where(eq(fasilitas.id, inserted.id))
      .limit(1);

    return NextResponse.json({ data: newRecord }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/informasi/fasilitas]", error);
    return NextResponse.json(
      { error: "Gagal menambahkan fasilitas" },
      { status: 500 }
    );
  }
}
