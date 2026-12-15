import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  programStudi,
  tracerStudy,
  tracerStudyStatistik,
} from "@/lib/db/schema";
import { tracerStudySchema } from "@/lib/validations";
import { asc, eq, inArray } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

function formatDateOnly(val: Date | string | null | undefined): string | null {
  if (!val) return null;
  if (typeof val === "string") return val.slice(0, 10);
  return val.toISOString().slice(0, 10);
}

// ─────────────────────────────────────────────
// GET /api/alumni/tracer-study (PUBLIK, read-only)
// ─────────────────────────────────────────────
export async function GET() {
  try {
    const [studyRows, statRows] = await Promise.all([
      db.select().from(tracerStudy).orderBy(asc(tracerStudy.id)).limit(1),
      db
        .select({
          prodi_id: programStudi.id,
          nama: programStudi.nama,
          kode: programStudi.kode,
          jumlah_pengisi: tracerStudyStatistik.jumlahPengisi,
        })
        .from(programStudi)
        .leftJoin(
          tracerStudyStatistik,
          eq(programStudi.id, tracerStudyStatistik.prodiId)
        )
        .orderBy(asc(programStudi.id)),
    ]);

    const study = studyRows[0];
    const statistik = statRows.map((row) => ({
      prodi_id: row.prodi_id,
      nama: row.nama,
      kode: row.kode,
      jumlah_pengisi: Number(row.jumlah_pengisi ?? 0),
    }));

    const total = statistik.reduce((acc, item) => acc + item.jumlah_pengisi, 0);

    return NextResponse.json({
      link_pengisian: study?.linkPengisian ?? null,
      data_per_tanggal: formatDateOnly(study?.dataPerTanggal),
      statistik,
      total,
    });
  } catch (error) {
    console.error("[GET /api/alumni/tracer-study]", error);
    return NextResponse.json(
      { error: "Gagal mengambil data tracer study" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// PUT /api/alumni/tracer-study (Wajib auth: admin | super_admin)
// ─────────────────────────────────────────────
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
    const parsed = tracerStudySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Data tidak valid",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { link_pengisian, data_per_tanggal, statistik } = parsed.data;

    // Validasi seluruh prodi_id ada di program_studi (tolak seluruh request jika ada yang tidak valid)
    const uniqueProdiIds = Array.from(new Set(statistik.map((s) => s.prodi_id)));
    if (uniqueProdiIds.length > 0) {
      const existingProdi = await db
        .select({ id: programStudi.id })
        .from(programStudi)
        .where(inArray(programStudi.id, uniqueProdiIds));

      const existingIds = new Set(existingProdi.map((p) => p.id));
      const invalidIds = uniqueProdiIds.filter((id) => !existingIds.has(id));
      if (invalidIds.length > 0) {
        return NextResponse.json(
          {
            error: `Program studi tidak ditemukan untuk ID: ${invalidIds.join(", ")}`,
          },
          { status: 400 }
        );
      }
    }

    const userId = session.user.id ? Number(session.user.id) : null;
    const dateValue = data_per_tanggal
      ? new Date(`${data_per_tanggal}T00:00:00.000Z`)
      : null;

    await db.transaction(async (tx) => {
      const existingStudy = await tx
        .select({ id: tracerStudy.id })
        .from(tracerStudy)
        .orderBy(asc(tracerStudy.id))
        .limit(1);

      if (existingStudy[0]) {
        await tx
          .update(tracerStudy)
          .set({
            linkPengisian: link_pengisian,
            dataPerTanggal: dateValue,
            updatedBy: userId,
          })
          .where(eq(tracerStudy.id, existingStudy[0].id));
      } else {
        await tx.insert(tracerStudy).values({
          linkPengisian: link_pengisian,
          dataPerTanggal: dateValue,
          updatedBy: userId,
        });
      }

      for (const item of statistik) {
        await tx
          .insert(tracerStudyStatistik)
          .values({
            prodiId: item.prodi_id,
            jumlahPengisi: item.jumlah_pengisi,
          })
          .onDuplicateKeyUpdate({
            set: {
              jumlahPengisi: item.jumlah_pengisi,
            },
          });
      }
    });

    const total = statistik.reduce((acc, item) => acc + item.jumlah_pengisi, 0);

    await logActivity({
      userId,
      action: "update",
      module: "tracer_study",
      detail: `Memperbarui Tracer Study (link: ${
        link_pengisian ?? "kosong"
      }, total pengisi: ${total}${
        data_per_tanggal ? `, per ${data_per_tanggal}` : ""
      })`,
    });

    // Return updated state
    const [studyRows, statRows] = await Promise.all([
      db.select().from(tracerStudy).orderBy(asc(tracerStudy.id)).limit(1),
      db
        .select({
          prodi_id: programStudi.id,
          nama: programStudi.nama,
          kode: programStudi.kode,
          jumlah_pengisi: tracerStudyStatistik.jumlahPengisi,
        })
        .from(programStudi)
        .leftJoin(
          tracerStudyStatistik,
          eq(programStudi.id, tracerStudyStatistik.prodiId)
        )
        .orderBy(asc(programStudi.id)),
    ]);

    const updatedStatistik = statRows.map((row) => ({
      prodi_id: row.prodi_id,
      nama: row.nama,
      kode: row.kode,
      jumlah_pengisi: Number(row.jumlah_pengisi ?? 0),
    }));
    const updatedTotal = updatedStatistik.reduce(
      (acc, item) => acc + item.jumlah_pengisi,
      0
    );

    revalidatePath("/id/alumni/tracer-study");
    revalidatePath("/en/alumni/tracer-study");

    return NextResponse.json({
      link_pengisian: studyRows[0]?.linkPengisian ?? null,
      data_per_tanggal: formatDateOnly(studyRows[0]?.dataPerTanggal),
      statistik: updatedStatistik,
      total: updatedTotal,
    });
  } catch (error) {
    console.error("[PUT /api/alumni/tracer-study]", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data tracer study" },
      { status: 500 }
    );
  }
}
