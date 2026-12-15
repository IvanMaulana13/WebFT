import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pmbBrosur, programStudi } from "@/lib/db/schema";
import { pmbBrosurSchema } from "@/lib/validations";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/pmb/brosur (PUBLIK, read-only)
// Query params optional: prodi_id ("umum" atau ID numerik)
// ─────────────────────────────────────────────
export async function GET(request: NextRequest) {
  try {
    const prodiIdParam = request.nextUrl.searchParams.get("prodi_id");
    const conditions = [isNull(pmbBrosur.deletedAt)];

    if (prodiIdParam === "umum") {
      conditions.push(isNull(pmbBrosur.prodiId));
    } else if (prodiIdParam && prodiIdParam !== "all") {
      const parsedId = parseInt(prodiIdParam, 10);
      if (!isNaN(parsedId)) {
        conditions.push(eq(pmbBrosur.prodiId, parsedId));
      }
    }

    const data = await db
      .select({
        id: pmbBrosur.id,
        judul: pmbBrosur.judul,
        prodiId: pmbBrosur.prodiId,
        prodiNama: programStudi.nama,
        fileUrl: pmbBrosur.fileUrl,
        orderIndex: pmbBrosur.orderIndex,
        createdAt: pmbBrosur.createdAt,
        updatedAt: pmbBrosur.updatedAt,
      })
      .from(pmbBrosur)
      .leftJoin(programStudi, eq(pmbBrosur.prodiId, programStudi.id))
      .where(and(...conditions))
      .orderBy(asc(pmbBrosur.orderIndex), desc(pmbBrosur.createdAt));

    return NextResponse.json({ data });
  } catch (error) {
    console.error("[GET /api/pmb/brosur]", error);
    return NextResponse.json(
      { error: "Gagal mengambil daftar brosur PMB" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// POST /api/pmb/brosur (Auth: admin | super_admin)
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
    const parsed = pmbBrosurSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { judul, prodiId, fileUrl } = parsed.data;
    const normalizedProdiId = prodiId ?? null;
    let prodiNamaLabel = "Umum";

    if (normalizedProdiId !== null) {
      const [prodi] = await db
        .select({ id: programStudi.id, nama: programStudi.nama })
        .from(programStudi)
        .where(eq(programStudi.id, normalizedProdiId))
        .limit(1);

      if (!prodi) {
        return NextResponse.json(
          { error: "Program studi tidak ditemukan" },
          { status: 422 }
        );
      }
      prodiNamaLabel = prodi.nama;
    }

    const [maxOrderResult] = await db
      .select({
        maxOrder: sql<number>`COALESCE(MAX(${pmbBrosur.orderIndex}), -1)`,
      })
      .from(pmbBrosur)
      .where(isNull(pmbBrosur.deletedAt));

    const nextOrder = Number(maxOrderResult?.maxOrder ?? -1) + 1;

    const [inserted] = await db
      .insert(pmbBrosur)
      .values({
        judul,
        prodiId: normalizedProdiId,
        fileUrl,
        orderIndex: nextOrder,
      })
      .$returningId();

    await logActivity({
      userId: Number(session.user.id),
      action: "create",
      module: "pmb",
      recordId: inserted.id,
      detail: JSON.stringify({
        type: "pmb_brosur",
        judul,
        prodi: prodiNamaLabel,
      }),
    });

    const [newRecord] = await db
      .select({
        id: pmbBrosur.id,
        judul: pmbBrosur.judul,
        prodiId: pmbBrosur.prodiId,
        prodiNama: programStudi.nama,
        fileUrl: pmbBrosur.fileUrl,
        orderIndex: pmbBrosur.orderIndex,
        createdAt: pmbBrosur.createdAt,
        updatedAt: pmbBrosur.updatedAt,
      })
      .from(pmbBrosur)
      .leftJoin(programStudi, eq(pmbBrosur.prodiId, programStudi.id))
      .where(eq(pmbBrosur.id, inserted.id))
      .limit(1);

    revalidatePath("/id/informasi/pmb");
    revalidatePath("/en/informasi/pmb");

    return NextResponse.json({ data: newRecord }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/pmb/brosur]", error);
    return NextResponse.json(
      { error: "Gagal menambahkan brosur PMB" },
      { status: 500 }
    );
  }
}
