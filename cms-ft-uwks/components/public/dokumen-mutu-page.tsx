import { getLocale, getTranslations } from "next-intl/server";
import { eq } from "drizzle-orm";
import { AlertCircle, BookOpen, Download, FileText } from "lucide-react";
import { db } from "@/lib/db";
import { penjaminanMutuDokumen } from "@/lib/db/schema";
import {
  PENJAMINAN_MUTU_MAP,
  type PenjaminanMutuSlug,
} from "@/lib/constants/penjaminan-mutu";

interface DokumenMutuPageProps {
  slug: PenjaminanMutuSlug;
  title: string;
}

export async function DokumenMutuPage({ slug, title }: DokumenMutuPageProps) {
  const [t, locale] = await Promise.all([
    getTranslations("penjaminanMutuPages"),
    getLocale(),
  ]);

  let narasi = PENJAMINAN_MUTU_MAP[slug].defaultNarasi;
  let fileUrl: string | null = null;
  let keteranganBerkas: string | null = null;
  let updatedAt: Date | null = null;
  let hasError = false;

  try {
    const [row] = await db
      .select({
        narasi: penjaminanMutuDokumen.narasi,
        fileUrl: penjaminanMutuDokumen.fileUrl,
        keteranganBerkas: penjaminanMutuDokumen.keteranganBerkas,
        updatedAt: penjaminanMutuDokumen.updatedAt,
      })
      .from(penjaminanMutuDokumen)
      .where(eq(penjaminanMutuDokumen.slug, slug))
      .limit(1);

    if (row) {
      narasi = row.narasi;
      fileUrl = row.fileUrl;
      keteranganBerkas = row.keteranganBerkas;
      updatedAt = row.updatedAt;
    }
  } catch (err) {
    console.error(`[DokumenMutuPage:${slug}] Failed to fetch data:`, err);
    hasError = true;
  }

  const paragraphs = narasi
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const formattedDate = updatedAt
    ? new Date(updatedAt).toLocaleDateString(
        locale === "en" ? "en-US" : "id-ID",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {title}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {hasError ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{t("error")}</span>
        </div>
      ) : (
        <>
          {/* Penjelasan Singkat */}
          <div className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Kartu Dokumen (gaya konsisten dengan Pedoman Akademik) */}
          <div className="bg-[#F8F9FA] rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#002347] text-[#E5B80B] flex items-center justify-center shrink-0 shadow-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="font-bold text-[#002347] text-base sm:text-lg">
                  {t("docCardTitle")}
                </h3>
                {keteranganBerkas && (
                  <p className="text-xs sm:text-sm text-slate-600 font-medium break-words">
                    {keteranganBerkas}
                  </p>
                )}
                {formattedDate && (
                  <p className="text-xs text-slate-500">
                    {t("diperbarui")}: {formattedDate}
                  </p>
                )}
              </div>
            </div>

            <div className="w-full sm:w-auto shrink-0">
              {fileUrl ? (
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#E5B80B] hover:bg-[#d4a800] text-[#002347] font-bold text-xs sm:text-sm uppercase tracking-wider rounded-lg shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{t("unduhDokumen")}</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-200 text-slate-500 font-semibold text-xs sm:text-sm rounded-lg cursor-not-allowed whitespace-nowrap"
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <span>{t("berkasBelumTersedia")}</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
