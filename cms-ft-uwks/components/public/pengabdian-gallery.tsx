"use client";

import * as React from "react";
import { Calendar, Play, Video, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  getVideoEmbedUrl,
  getYouTubeThumbnailUrl,
} from "@/lib/constants/penelitian";

export interface PublicPengabdianItem {
  id: number;
  mediaType: "foto" | "video";
  fileUrl: string | null;
  videoLink: string | null;
  caption: string;
  tanggalKegiatan: string | null;
}

const PAGE_SIZE = 12;

export function PengabdianGallery({
  items,
}: {
  items: PublicPengabdianItem[];
}) {
  const t = useTranslations("pengabdian");
  const locale = useLocale();
  const [filter, setFilter] = React.useState<"all" | "foto" | "video">("all");
  const [visibleCount, setVisibleCount] = React.useState(PAGE_SIZE);
  const [selected, setSelected] = React.useState<PublicPengabdianItem | null>(
    null
  );

  const filteredItems = React.useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.mediaType === filter);
  }, [items, filter]);

  const displayedItems = filteredItems.slice(0, visibleCount);
  const hasMore = visibleCount < filteredItems.length;

  const formatDate = (dateVal: string | null) => {
    if (!dateVal) return null;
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

  const handleFilterChange = (next: "all" | "foto" | "video") => {
    setFilter(next);
    setVisibleCount(PAGE_SIZE);
  };

  const selectedEmbedUrl =
    selected?.mediaType === "video"
      ? getVideoEmbedUrl(selected.videoLink)
      : null;

  return (
    <div className="space-y-6">
      {/* Filter Tabs (scrollable horizontal di mobile) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { key: "all", label: t("filterAll") },
            { key: "foto", label: t("filterFoto") },
            { key: "video", label: t("filterVideo") },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleFilterChange(tab.key)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors shrink-0 ${
                active
                  ? "bg-[#002347] text-[#E5B80B] shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Empty State */}
      {displayedItems.length === 0 ? (
        <div className="text-center py-12 px-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-500">
          {t("empty")}
        </div>
      ) : (
        <>
          {/* Grid Kartu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedItems.map((item) => {
              const ytThumb =
                item.mediaType === "video"
                  ? getYouTubeThumbnailUrl(item.videoLink)
                  : null;
              const dateLabel = formatDate(item.tanggalKegiatan);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className="group text-left bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-[#002347]/30 hover:-translate-y-0.5 transition-all duration-200 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B80B]"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[4/3] w-full bg-slate-900 overflow-hidden flex items-center justify-center">
                    {item.mediaType === "foto" && item.fileUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.fileUrl}
                        alt={item.caption}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : ytThumb ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ytThumb}
                          alt={item.caption}
                          loading="lazy"
                          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="w-12 h-12 rounded-full bg-[#E5B80B] text-[#002347] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 ml-0.5 fill-current" />
                          </span>
                        </span>
                      </>
                    ) : item.fileUrl ? (
                      <>
                        <video
                          src={`${item.fileUrl}#t=0.5`}
                          preload="metadata"
                          muted
                          className="w-full h-full object-cover opacity-80"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <span className="w-12 h-12 rounded-full bg-[#E5B80B] text-[#002347] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 ml-0.5 fill-current" />
                          </span>
                        </span>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-300">
                        <Video className="w-8 h-8" />
                        <span className="w-10 h-10 rounded-full bg-[#E5B80B] text-[#002347] flex items-center justify-center shadow-md">
                          <Play className="w-4 h-4 ml-0.5 fill-current" />
                        </span>
                      </div>
                    )}

                    {/* Badge Jenis */}
                    <span
                      className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-xs ${
                        item.mediaType === "foto"
                          ? "bg-[#002347]/90 text-white"
                          : "bg-[#E5B80B] text-[#002347]"
                      }`}
                    >
                      {item.mediaType === "foto"
                        ? t("badgeFoto")
                        : t("badgeVideo")}
                    </span>
                  </div>

                  {/* Caption & Tanggal */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-2.5 border-t border-slate-100">
                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-3 font-medium">
                      {item.caption}
                    </p>
                    {dateLabel && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-[#E5B80B] shrink-0" />
                        <span>{dateLabel}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Muat Lebih Banyak */}
          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="border-[#002347] text-[#002347] hover:bg-[#002347] hover:text-white font-semibold"
              >
                {t("loadMore")}
              </Button>
            </div>
          )}
        </>
      )}

      {/* Lightbox Dialog */}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-3xl w-[95vw] p-0 overflow-hidden bg-white"
        >
          <DialogHeader className="px-5 py-3.5 border-b border-slate-100 flex flex-row items-center justify-between gap-3">
            <DialogTitle className="text-sm sm:text-base font-bold text-[#002347] flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                  selected?.mediaType === "foto"
                    ? "bg-[#002347] text-white"
                    : "bg-[#E5B80B] text-[#002347]"
                }`}
              >
                {selected?.mediaType === "foto"
                  ? t("badgeFoto")
                  : t("badgeVideo")}
              </span>
              {selected?.tanggalKegiatan && (
                <span className="text-xs font-normal text-slate-500">
                  {formatDate(selected.tanggalKegiatan)}
                </span>
              )}
            </DialogTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setSelected(null)}
              aria-label={t("close")}
              className="text-slate-500 hover:text-[#002347] shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </DialogHeader>

          {/* Media Player / Image Viewer (di-unmount otomatis saat Dialog ditutup sehingga video berhenti) */}
          {selected && (
            <div>
              <div className="bg-slate-950 flex items-center justify-center p-2 sm:p-4">
                {selected.mediaType === "foto" && selected.fileUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.fileUrl}
                    alt={selected.caption}
                    className="max-h-[65vh] w-auto max-w-full object-contain rounded-md"
                  />
                ) : selectedEmbedUrl ? (
                  <div className="w-full aspect-video">
                    <iframe
                      src={selectedEmbedUrl}
                      title={selected.caption}
                      className="w-full h-full rounded-md"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : selected.fileUrl ? (
                  <video
                    src={selected.fileUrl}
                    controls
                    className="w-full max-h-[65vh] rounded-md bg-black"
                  />
                ) : null}
              </div>

              <div className="p-5 bg-white">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selected.caption}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
