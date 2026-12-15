import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { desc, isNull } from "drizzle-orm";
import { AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { jurnalSeminar } from "@/lib/db/schema";
import {
  JurnalSeminarList,
  type PublicJurnalSeminarItem,
} from "@/components/public/jurnal-seminar-list";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("jurnalSeminar");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

async function getJurnalSeminarData(): Promise<{
  items: PublicJurnalSeminarItem[];
  hasError: boolean;
}> {
  try {
    const rows = await db
      .select({
        id: jurnalSeminar.id,
        jenis: jurnalSeminar.jenis,
        nama: jurnalSeminar.nama,
        tanggalSubmit: jurnalSeminar.tanggalSubmit,
        penanggungJawab: jurnalSeminar.penanggungJawab,
        linkUrl: jurnalSeminar.linkUrl,
        deskripsi: jurnalSeminar.deskripsi,
      })
      .from(jurnalSeminar)
      .where(isNull(jurnalSeminar.deletedAt))
      .orderBy(desc(jurnalSeminar.tanggalSubmit), desc(jurnalSeminar.createdAt));

    return {
      items: rows.map((r) => ({
        ...r,
        tanggalSubmit: new Date(r.tanggalSubmit).toISOString().slice(0, 10),
      })),
      hasError: false,
    };
  } catch (err) {
    console.error("[JurnalSeminar Page] Failed to fetch data:", err);
    return { items: [], hasError: true };
  }
}

export default async function JurnalSeminarPage() {
  const [t, { items, hasError }] = await Promise.all([
    getTranslations("jurnalSeminar"),
    getJurnalSeminarData(),
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {hasError ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{t("error")}</span>
        </div>
      ) : (
        <JurnalSeminarList items={items} />
      )}
    </div>
  );
}
