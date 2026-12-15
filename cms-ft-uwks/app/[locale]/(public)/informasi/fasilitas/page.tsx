import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { asc, desc, isNull } from "drizzle-orm";
import { AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { fasilitas } from "@/lib/db/schema";
import {
  FasilitasGallery,
  type PublicFasilitasItem,
} from "@/components/public/fasilitas-gallery";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("fasilitas");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

async function getFasilitasData(): Promise<{
  items: PublicFasilitasItem[];
  hasError: boolean;
}> {
  try {
    const rows = await db
      .select({
        id: fasilitas.id,
        namaRuangan: fasilitas.namaRuangan,
        fotoUrl: fasilitas.fotoUrl,
      })
      .from(fasilitas)
      .where(isNull(fasilitas.deletedAt))
      .orderBy(asc(fasilitas.orderIndex), desc(fasilitas.createdAt));

    return { items: rows, hasError: false };
  } catch (err) {
    console.error("[Fasilitas Page] Failed to fetch fasilitas:", err);
    return { items: [], hasError: true };
  }
}

export default async function FasilitasPage() {
  const [t, { items, hasError }] = await Promise.all([
    getTranslations("fasilitas"),
    getFasilitasData(),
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
        <FasilitasGallery
          items={items}
          emptyText={t("empty")}
          closeLabel={t("close")}
        />
      )}
    </div>
  );
}
