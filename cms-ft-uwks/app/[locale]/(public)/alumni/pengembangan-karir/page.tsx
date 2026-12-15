// TODO: teks statis, belum ada CMS untuk bagian ini.
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { and, asc, eq, gte, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { karirLayanan, jadwalKarir } from "@/lib/db/schema";
import PengembanganKarirClient from "@/components/public/alumni/pengembangan-karir-client";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pengembanganKarir");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

async function getKarirData() {
  try {
    const [layananRows, jadwalRows] = await Promise.all([
      db.select().from(karirLayanan).where(eq(karirLayanan.id, 1)).limit(1),
      db
        .select()
        .from(jadwalKarir)
        .where(
          and(
            isNull(jadwalKarir.deletedAt),
            eq(jadwalKarir.status, "tersedia"),
            gte(jadwalKarir.tanggal, sql`CURDATE()`)
          )
        )
        .orderBy(asc(jadwalKarir.tanggal), asc(jadwalKarir.jam)),
    ]);

    return {
      layanan: layananRows[0] ?? null,
      jadwal: jadwalRows,
    };
  } catch (err) {
    console.error("[Pengembangan Karir Page] Failed to fetch data:", err);
    return {
      layanan: null,
      jadwal: [],
    };
  }
}

export default async function PengembanganKarirPage() {
  const [t, data] = await Promise.all([
    getTranslations("pengembanganKarir"),
    getKarirData(),
  ]);

  const goalKeys = ["1", "2", "3", "4", "5", "6"] as const;

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Judul Halaman */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {/* Bagian A — Penjelasan Singkat & Tujuan (Statis + Catatan Opsional CMS) */}
      <section className="space-y-8">
        <div className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
          {data.layanan?.narasi && (
            <p className="text-slate-600 text-xs sm:text-sm pt-2 border-t border-slate-200/60 whitespace-pre-line">
              {data.layanan.narasi}
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg md:text-xl font-bold text-[#002347] font-sans">
              {t("goalsTitle")}
            </h3>
            <div className="h-0.5 w-14 bg-[#E5B80B] rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {goalKeys.map((key) => (
              <div
                key={key}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 shadow-xs h-full"
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#002347] text-[#E5B80B] font-bold text-xs font-mono shrink-0 mt-0.5">
                  {key}
                </span>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {t(`goals.${key}`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bagian B — Pilihan Konsultasi Online & Offline */}
      <PengembanganKarirClient
        layanan={data.layanan}
        initialJadwal={data.jadwal}
      />
    </div>
  );
}
