// TODO: teks statis, belum ada CMS untuk bagian ini.
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { asc, eq } from "drizzle-orm";
import { AlertCircle, Calendar, ExternalLink, Users } from "lucide-react";
import { db } from "@/lib/db";
import {
  programStudi,
  tracerStudy,
  tracerStudyStatistik,
} from "@/lib/db/schema";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("tracerStudy");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

interface TracerStudyStatItem {
  prodiId: number;
  nama: string;
  kode: string;
  jumlahPengisi: number;
}

const EN_PRODI_MAP: Record<string, string> = {
  "Teknik Sipil": "Civil Engineering",
  Informatika: "Informatics",
  "Teknologi Industri Pertanian": "Agro-Industrial Technology",
};

function formatDateDisplay(
  val: Date | string | null | undefined,
  locale: string
): string | null {
  if (!val) return null;
  const dateObj =
    typeof val === "string" ? new Date(`${val.slice(0, 10)}T00:00:00`) : val;
  if (Number.isNaN(dateObj.getTime())) return null;
  return dateObj.toLocaleDateString(locale === "en" ? "en-US" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

async function getTracerStudyData(): Promise<{
  linkPengisian: string | null;
  dataPerTanggal: Date | string | null;
  statistik: TracerStudyStatItem[];
  total: number;
  hasError: boolean;
}> {
  try {
    const [studyRows, statRows] = await Promise.all([
      db.select().from(tracerStudy).orderBy(asc(tracerStudy.id)).limit(1),
      db
        .select({
          prodiId: programStudi.id,
          nama: programStudi.nama,
          kode: programStudi.kode,
          jumlahPengisi: tracerStudyStatistik.jumlahPengisi,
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
      prodiId: row.prodiId,
      nama: row.nama,
      kode: row.kode,
      jumlahPengisi: Number(row.jumlahPengisi ?? 0),
    }));
    const total = statistik.reduce((sum, item) => sum + item.jumlahPengisi, 0);

    return {
      linkPengisian: study?.linkPengisian ?? null,
      dataPerTanggal: study?.dataPerTanggal ?? null,
      statistik,
      total,
      hasError: false,
    };
  } catch (err) {
    console.error("[Tracer Study Page] Failed to fetch data:", err);
    return {
      linkPengisian: null,
      dataPerTanggal: null,
      statistik: [],
      total: 0,
      hasError: true,
    };
  }
}

export default async function TracerStudyPage() {
  const [t, locale, data] = await Promise.all([
    getTranslations("tracerStudy"),
    getLocale(),
    getTracerStudyData(),
  ]);

  const goalKeys = ["1", "2", "3", "4", "5", "6"] as const;
  const formattedDate = formatDateDisplay(data.dataPerTanggal, locale);

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Judul Halaman */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {/* BAGIAN A — Penjelasan dan Tujuan (Statis) */}
      <section className="space-y-8">
        <div className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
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
                  <strong className="text-[#002347]">
                    {t(`goals.${key}.lead`)}
                  </strong>
                  : {t(`goals.${key}.body`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAGIAN B — Link Pengisian & Jumlah Pengisi (Dinamis) */}
      {data.hasError ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{t("error")}</span>
        </div>
      ) : (
        <section className="space-y-8">
          {/* Kartu CTA Isi Tracer Study */}
          <div className="rounded-xl border border-slate-200 bg-[#002347] text-white p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {t("ctaTitle")}
              </h3>
              <p className="text-slate-200 text-sm leading-relaxed">
                {t("ctaDescription")}
              </p>
            </div>
            <div className="shrink-0 w-full md:w-auto">
              {data.linkPengisian ? (
                <a
                  href={data.linkPengisian}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full md:w-auto px-5 py-3 rounded-lg bg-[#E5B80B] hover:bg-[#d4a909] text-[#002347] font-semibold text-sm transition-colors shadow-xs"
                >
                  <span>{t("ctaButton")}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center gap-2 w-full md:w-auto px-5 py-3 rounded-lg bg-slate-200 text-slate-500 font-medium text-sm cursor-not-allowed"
                >
                  <span>{t("ctaUnavailable")}</span>
                </button>
              )}
            </div>
          </div>

          {/* Section Jumlah Alumni yang Telah Mengisi */}
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg md:text-xl font-bold text-[#002347] font-sans flex items-center gap-2">
                <Users className="w-5 h-5 text-[#E5B80B]" />
                {t("statsTitle")}
              </h3>
              <div className="h-0.5 w-14 bg-[#E5B80B] rounded-full" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              {data.statistik.map((item) => {
                const displayProdi =
                  locale === "en"
                    ? (EN_PRODI_MAP[item.nama] ?? item.nama)
                    : item.nama;
                return (
                  <div
                    key={item.prodiId}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs h-full"
                  >
                    <p className="text-sm font-semibold text-[#002347] leading-snug">
                      {displayProdi}
                    </p>
                    <p className="mt-4 text-3xl font-bold text-[#002347] font-mono tracking-tight">
                      {item.jumlahPengisi.toLocaleString("id-ID")}
                    </p>
                  </div>
                );
              })}

              {/* Kartu Total */}
              <div className="flex flex-col justify-between rounded-xl border border-[#002347] bg-[#002347] text-white p-5 shadow-sm h-full">
                <p className="text-sm font-semibold text-[#E5B80B] uppercase tracking-wide">
                  {t("totalLabel")}
                </p>
                <p className="mt-4 text-3xl font-bold text-white font-mono tracking-tight">
                  {data.total.toLocaleString("id-ID")}
                </p>
              </div>
            </div>

            {formattedDate && (
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 pt-1">
                <Calendar className="w-4 h-4 text-[#002347]/70 shrink-0" />
                <span>{t("dataAsOf", { date: formattedDate })}</span>
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
