// TODO: teks statis, belum ada CMS untuk bagian ini.
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { and, asc, desc, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { prominentAlumni } from "@/lib/db/schema";
import {
  ProminentAlumniList,
  type PublicProminentAlumniItem,
} from "@/components/public/prominent-alumni-list";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("prominentAlumni");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

async function getInitialProminentAlumni(): Promise<{
  items: PublicProminentAlumniItem[];
  years: number[];
  total: number;
  totalPages: number;
  hasError: boolean;
}> {
  const limit = 12;
  try {
    const [rows, countRows, yearRows] = await Promise.all([
      db
        .select({
          id: prominentAlumni.id,
          nama: prominentAlumni.nama,
          fotoUrl: prominentAlumni.fotoUrl,
          caption: prominentAlumni.caption,
          tahunLulus: prominentAlumni.tahunLulus,
          tempatBekerja: prominentAlumni.tempatBekerja,
        })
        .from(prominentAlumni)
        .where(isNull(prominentAlumni.deletedAt))
        .orderBy(desc(prominentAlumni.tahunLulus), asc(prominentAlumni.nama))
        .limit(limit),
      db
        .select({ count: sql<number>`count(*)` })
        .from(prominentAlumni)
        .where(isNull(prominentAlumni.deletedAt)),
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

    const total = Number(countRows[0]?.count ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      items: rows,
      years: yearRows
        .map((y) => y.tahunLulus)
        .filter((y): y is number => y !== null),
      total,
      totalPages,
      hasError: false,
    };
  } catch (err) {
    console.error("[Prominent Alumni Page] Failed to fetch data:", err);
    return {
      items: [],
      years: [],
      total: 0,
      totalPages: 1,
      hasError: true,
    };
  }
}

export default async function ProminentAlumniPage() {
  const [t, initialData] = await Promise.all([
    getTranslations("prominentAlumni"),
    getInitialProminentAlumni(),
  ]);

  const programs = [
    { number: "1", key: "prodi1" as const },
    { number: "2", key: "prodi2" as const },
    { number: "3", key: "prodi3" as const },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-10">
      {/* Judul Halaman */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {/* Bagian A — Teks Penjelasan Statis */}
      <section className="space-y-5">
        <p className="text-base md:text-lg font-medium text-[#002347]/90 leading-relaxed text-justify">
          {t("p1")}
        </p>

        <div className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
          <p>{t("p2")}</p>
          <p>{t("p3")}</p>
          <p>{t("p4")}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {programs.map((prodi) => (
            <div
              key={prodi.key}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 shadow-xs"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#002347] text-[#E5B80B] font-bold text-xs font-mono shrink-0">
                {prodi.number}
              </span>
              <span className="text-sm font-semibold text-[#002347] leading-snug">
                {t(prodi.key)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Bagian B — Daftar Alumni Dinamis */}
      <ProminentAlumniList
        initialItems={initialData.items}
        initialYears={initialData.years}
        initialTotal={initialData.total}
        initialTotalPages={initialData.totalPages}
        initialError={initialData.hasError}
      />
    </div>
  );
}
