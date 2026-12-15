"use client";

import * as React from "react";
import { Calendar, ExternalLink, User } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  JURNAL_SEMINAR_JENIS,
  JURNAL_SEMINAR_LABELS,
  type JurnalSeminarJenis,
} from "@/lib/constants/penelitian";

export interface PublicJurnalSeminarItem {
  id: number;
  jenis: JurnalSeminarJenis;
  nama: string;
  tanggalSubmit: string;
  penanggungJawab: string | null;
  linkUrl: string | null;
  deskripsi: string | null;
}

const JENIS_BADGE_STYLES: Record<JurnalSeminarJenis, string> = {
  axial: "bg-blue-100 text-blue-800 border-blue-200",
  melek_it: "bg-emerald-100 text-emerald-800 border-emerald-200",
  peniti_bangsa: "bg-amber-100 text-amber-800 border-amber-200",
  seminar: "bg-purple-100 text-purple-800 border-purple-200",
};

export function JurnalSeminarList({
  items,
}: {
  items: PublicJurnalSeminarItem[];
}) {
  const t = useTranslations("jurnalSeminar");
  const locale = useLocale();
  const [selectedJenis, setSelectedJenis] = React.useState<
    "all" | JurnalSeminarJenis
  >("all");

  // Sembunyikan tab jenis yang belum punya data
  const availableJenis = React.useMemo(
    () =>
      JURNAL_SEMINAR_JENIS.filter((jenis) =>
        items.some((item) => item.jenis === jenis)
      ),
    [items]
  );

  const filteredItems = React.useMemo(() => {
    if (selectedJenis === "all") return items;
    return items.filter((item) => item.jenis === selectedJenis);
  }, [items, selectedJenis]);

  const formatDate = (dateVal: string) => {
    try {
      return new Date(dateVal).toLocaleDateString(
        locale === "en" ? "en-US" : "id-ID",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      );
    } catch {
      return dateVal;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Filter Jenis (scrollable horizontal di mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedJenis("all")}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
            selectedJenis === "all"
              ? "bg-[#002347] text-[#E5B80B] shadow-xs"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {t("filterAll")}
        </button>

        {availableJenis.map((jenis) => {
          const active = selectedJenis === jenis;
          return (
            <button
              key={jenis}
              type="button"
              onClick={() => setSelectedJenis(jenis)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
                active
                  ? "bg-[#002347] text-[#E5B80B] shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {JURNAL_SEMINAR_LABELS[jenis]}
            </button>
          );
        })}
      </div>

      {/* Daftar Kartu / Empty State */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 px-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-500">
          {t("empty")}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:shadow-md hover:border-[#002347]/25 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-2.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${
                      JENIS_BADGE_STYLES[item.jenis]
                    }`}
                  >
                    {JURNAL_SEMINAR_LABELS[item.jenis]}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-[#002347] leading-snug">
                  {item.nama}
                </h3>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#E5B80B] shrink-0" />
                    <span>
                      {t("tanggalSubmit")}:{" "}
                      <strong className="font-semibold text-[#002347]">
                        {formatDate(item.tanggalSubmit)}
                      </strong>
                    </span>
                  </div>

                  {item.penanggungJawab && (
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        {t("penanggungJawab")}: {item.penanggungJawab}
                      </span>
                    </div>
                  )}
                </div>

                {item.deskripsi && (
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                    {item.deskripsi}
                  </p>
                )}
              </div>

              {item.linkUrl && (
                <div className="shrink-0 sm:self-center">
                  <a
                    href={item.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-[#002347] bg-[#E5B80B] hover:bg-[#d4a800] rounded-lg transition-colors shadow-xs"
                  >
                    <span>{t("kunjungi")}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
