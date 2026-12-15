"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  Search,
  GraduationCap,
  Briefcase,
  Loader2,
  AlertCircle,
  Award,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PublicProminentAlumniItem {
  id: number;
  nama: string;
  fotoUrl: string | null;
  caption: string | null;
  tahunLulus: number | null;
  tempatBekerja: string | null;
}

interface ProminentAlumniListProps {
  initialItems: PublicProminentAlumniItem[];
  initialYears: number[];
  initialTotal: number;
  initialTotalPages: number;
  initialError?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProminentAlumniList({
  initialItems,
  initialYears,
  initialTotal,
  initialTotalPages,
  initialError = false,
}: ProminentAlumniListProps) {
  const t = useTranslations("prominentAlumni");

  const [items, setItems] = useState<PublicProminentAlumniItem[]>(initialItems);
  const [availableYears, setAvailableYears] = useState<number[]>(initialYears);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [total, setTotal] = useState(initialTotal);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasError, setHasError] = useState(initialError);

  const isFirstRender = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let cancelled = false;
    async function fetchFiltered() {
      setIsLoading(true);
      setHasError(false);
      try {
        const params = new URLSearchParams();
        params.set("page", "1");
        params.set("limit", "12");
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (selectedYear !== "all") params.set("tahun_lulus", selectedYear);

        const res = await fetch(`/api/alumni/prominent?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        if (cancelled) return;

        setItems(json.data ?? []);
        if (Array.isArray(json.availableYears)) {
          setAvailableYears(json.availableYears);
        }
        setPage(1);
        setTotal(json.meta?.total ?? 0);
        setTotalPages(json.meta?.totalPages ?? 1);
      } catch {
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchFiltered();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, selectedYear]);

  const handleLoadMore = async () => {
    if (isLoadingMore || page >= totalPages) return;
    const nextPage = page + 1;
    setIsLoadingMore(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", "12");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (selectedYear !== "all") params.set("tahun_lulus", selectedYear);

      const res = await fetch(`/api/alumni/prominent?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load more");
      const json = await res.json();
      setItems((prev) => [...prev, ...(json.data ?? [])]);
      setPage(nextPage);
      setTotal(json.meta?.total ?? total);
      setTotalPages(json.meta?.totalPages ?? totalPages);
    } catch {
      setHasError(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const isFiltered = Boolean(debouncedSearch) || selectedYear !== "all";
  const hasMore = page < totalPages;

  return (
    <section className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="pl-9 bg-white border-slate-200 focus-visible:ring-[#002347]"
          />
        </div>
        <div className="w-full sm:w-52 shrink-0">
          <Select
            value={selectedYear}
            onValueChange={(val) => setSelectedYear(val ?? "all")}
          >
            <SelectTrigger
              aria-label={t("graduationYearLabel")}
              className="w-full bg-white border-slate-200"
            >
              <SelectValue>
                {selectedYear === "all"
                  ? t("allYears")
                  : t("graduateOf", { year: selectedYear })}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="p-1">
              <SelectItem value="all" className="pr-9">
                {t("allYears")}
              </SelectItem>
              {availableYears.map((yr) => (
                <SelectItem key={yr} value={String(yr)} className="pr-9">
                  {t("graduateOf", { year: yr })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content */}
      {hasError ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{t("error")}</span>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-16 text-slate-500 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#002347]" />
          <span>{t("loading")}</span>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center space-y-2">
          <Award className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-600 text-sm md:text-base">
            {isFiltered ? t("emptyFiltered") : t("empty")}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="group rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row items-start gap-4 sm:gap-5"
              >
                {/* Foto / Avatar Inisial */}
                <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center relative shrink-0 border border-slate-200">
                  {item.fotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.fotoUrl}
                      alt={item.nama}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#002347] flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-[#E5B80B]/15 border-2 border-[#E5B80B] text-[#E5B80B] flex items-center justify-center text-lg font-bold tracking-wide select-none">
                        {getInitials(item.nama)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info: Nama + Caption (+ opsional Tahun Lulus & Tempat Bekerja) */}
                <div className="flex-1 min-w-0 space-y-2">
                  <div>
                    <h3
                      translate="no"
                      className="notranslate font-bold text-[#002347] text-base sm:text-lg leading-snug border-b border-dotted border-slate-300 pb-0.5 inline-block"
                    >
                      {item.nama}
                    </h3>
                  </div>
                  {item.caption && (
                    <p
                      translate="no"
                      className="notranslate text-sm text-slate-700 leading-relaxed [overflow-wrap:anywhere]"
                    >
                      {item.caption}
                    </p>
                  )}
                  {(item.tahunLulus !== null || item.tempatBekerja) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-600 pt-1">
                      {item.tahunLulus !== null && (
                        <div className="flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-[#E5B80B] shrink-0" />
                          <span>{t("graduateOf", { year: item.tahunLulus })}</span>
                        </div>
                      )}
                      {item.tempatBekerja && (
                        <div className="flex items-center gap-1.5">
                          <Briefcase className="w-4 h-4 text-[#002347]/70 shrink-0" />
                          <span translate="no" className="notranslate">
                            {t("worksAt", { place: item.tempatBekerja })}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="border-[#002347] text-[#002347] hover:bg-[#002347] hover:text-white gap-2"
              >
                {isLoadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                {t("loadMore")}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
