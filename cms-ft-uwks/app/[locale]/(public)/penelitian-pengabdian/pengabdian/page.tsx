import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { desc, isNull, sql } from "drizzle-orm";
import { AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { pengabdianMedia } from "@/lib/db/schema";
import {
  PengabdianGallery,
  type PublicPengabdianItem,
} from "@/components/public/pengabdian-gallery";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pengabdian");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

async function getPengabdianData(): Promise<{
  items: PublicPengabdianItem[];
  hasError: boolean;
}> {
  try {
    const rows = await db
      .select({
        id: pengabdianMedia.id,
        mediaType: pengabdianMedia.mediaType,
        fileUrl: pengabdianMedia.fileUrl,
        videoLink: pengabdianMedia.videoLink,
        caption: pengabdianMedia.caption,
        tanggalKegiatan: pengabdianMedia.tanggalKegiatan,
      })
      .from(pengabdianMedia)
      .where(isNull(pengabdianMedia.deletedAt))
      .orderBy(
        sql`CASE WHEN ${pengabdianMedia.tanggalKegiatan} IS NULL THEN 1 ELSE 0 END ASC`,
        desc(pengabdianMedia.tanggalKegiatan),
        desc(pengabdianMedia.createdAt)
      );

    return {
      items: rows.map((r) => ({
        ...r,
        tanggalKegiatan: r.tanggalKegiatan
          ? new Date(r.tanggalKegiatan).toISOString().slice(0, 10)
          : null,
      })),
      hasError: false,
    };
  } catch (err) {
    console.error("[Pengabdian Page] Failed to fetch data:", err);
    return { items: [], hasError: true };
  }
}

export default async function PengabdianPage() {
  const [t, { items, hasError }] = await Promise.all([
    getTranslations("pengabdian"),
    getPengabdianData(),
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
        <PengabdianGallery items={items} />
      )}
    </div>
  );
}
