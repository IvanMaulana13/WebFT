import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { asc, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { lowonganPekerjaan } from "@/lib/db/schema";
import LowonganClient from "@/components/public/informasi/lowongan-client";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("lowonganKerja");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

async function getLowonganData() {
  try {
    return await db
      .select()
      .from(lowonganPekerjaan)
      .where(isNull(lowonganPekerjaan.deletedAt))
      .orderBy(asc(lowonganPekerjaan.deadline));
  } catch (err) {
    console.error("[Lowongan Kerja Page] Failed to fetch data:", err);
    return [];
  }
}

export default async function LowonganKerjaPage() {
  const [lowonganList, t] = await Promise.all([
    getLowonganData(),
    getTranslations("lowonganKerja"),
  ]);

  return (
    <div className="space-y-8">
      {/* Title & Decorative Bar */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase tracking-tight">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      <p className="text-slate-600 text-sm md:text-base leading-relaxed text-justify">
        {t("narasi")}
      </p>

      <LowonganClient initialData={lowonganList} />
    </div>
  );
}
