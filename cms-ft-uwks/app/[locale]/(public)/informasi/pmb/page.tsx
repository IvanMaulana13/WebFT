import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import {
  Building2,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Sprout,
} from "lucide-react";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { pmbBrosur, pmbInfo, programStudi } from "@/lib/db/schema";
import { DEFAULT_PMB_URL } from "@/lib/config/external-links";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pmb");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

interface ProdiLogoRecord {
  id: number;
  nama: string;
  kode: string;
  logo_url: string | null;
}

interface BrosurRecord {
  id: number;
  judul: string;
  prodiId: number | null;
  prodiNama: string | null;
  fileUrl: string;
}

async function getPmbData(): Promise<{
  registrationUrl: string;
  prodiLogos: ProdiLogoRecord[];
  brosurs: BrosurRecord[];
}> {
  let registrationUrl = DEFAULT_PMB_URL;
  let prodiLogos: ProdiLogoRecord[] = [];
  let brosurs: BrosurRecord[] = [];

  try {
    const [infoRow] = await db.select().from(pmbInfo).limit(1);
    if (infoRow?.linkPendaftaran?.trim()) {
      registrationUrl = infoRow.linkPendaftaran.trim();
    }
  } catch (err) {
    console.error("[PMB Page] Failed to fetch pmb_info:", err);
  }

  try {
    prodiLogos = await db
      .select({
        id: programStudi.id,
        nama: programStudi.nama,
        kode: programStudi.kode,
        logo_url: programStudi.logoUrl,
      })
      .from(programStudi)
      .orderBy(
        sql`FIELD(${programStudi.kode}, 'TS', 'IF', 'TIP')`,
        programStudi.id
      );
  } catch (err) {
    console.error("[PMB Page] Failed to fetch prodi logos:", err);
  }

  try {
    brosurs = await db
      .select({
        id: pmbBrosur.id,
        judul: pmbBrosur.judul,
        prodiId: pmbBrosur.prodiId,
        prodiNama: programStudi.nama,
        fileUrl: pmbBrosur.fileUrl,
      })
      .from(pmbBrosur)
      .leftJoin(programStudi, eq(pmbBrosur.prodiId, programStudi.id))
      .where(and(isNull(pmbBrosur.deletedAt)))
      .orderBy(asc(pmbBrosur.orderIndex), desc(pmbBrosur.createdAt));
  } catch (err) {
    console.error("[PMB Page] Failed to fetch pmb_brosur:", err);
  }

  return { registrationUrl, prodiLogos, brosurs };
}

function isImageUrl(url: string): boolean {
  return /\.(jpe?g|png|webp|gif|svg)(\?.*)?$/i.test(url);
}

export default async function PmbPage() {
  const [t, { registrationUrl, prodiLogos, brosurs }] = await Promise.all([
    getTranslations("pmb"),
    getPmbData(),
  ]);

  const findLogoForProdi = (kode: string, namaKeywords: string[]): string | null => {
    const match = prodiLogos.find((p) => {
      const pKode = p.kode.trim().toUpperCase();
      const pNama = p.nama.trim().toLowerCase();
      return (
        pKode === kode.toUpperCase() ||
        namaKeywords.some((kw) => pNama.includes(kw))
      );
    });
    return match?.logo_url ?? null;
  };

  const studyPrograms = [
    {
      number: "01",
      key: "sipil" as const,
      icon: Building2,
      logoUrl: findLogoForProdi("TS", ["teknik sipil", "civil"]),
    },
    {
      number: "02",
      key: "informatika" as const,
      icon: Cpu,
      logoUrl: findLogoForProdi("IF", ["informatika", "informatics"]),
    },
    {
      number: "03",
      key: "tip" as const,
      icon: Sprout,
      logoUrl: findLogoForProdi("TIP", ["industri pertanian", "agro"]),
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* 1. Judul Halaman */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {/* 2. Section Pengantar */}
      <section className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
        <p>{t("intro1")}</p>
        <p>{t("intro2")}</p>
      </section>

      {/* 3. Section Program Studi */}
      <section className="space-y-5">
        <div className="space-y-2">
          <h3 className="text-lg md:text-xl font-bold text-[#002347] font-sans uppercase">
            {t("prodiSectionTitle")}
          </h3>
          <div className="h-0.5 w-14 bg-[#E5B80B] rounded-full" />
        </div>

        <p className="text-slate-700 text-sm md:text-base leading-relaxed text-justify">
          {t("prodiIntro")}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {studyPrograms.map((prodi) => {
            const Icon = prodi.icon;
            return (
              <div
                key={prodi.key}
                className="flex flex-col h-full rounded-xl border border-slate-200 bg-slate-50/70 p-5 shadow-xs hover:border-[#002347]/30 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between gap-3 mb-4 min-h-12">
                  {prodi.logoUrl ? (
                    <div className="relative h-12 w-24 max-w-full shrink-0 overflow-hidden">
                      <Image
                        src={prodi.logoUrl}
                        alt={t(`prodi.${prodi.key}.name`)}
                        fill
                        className="object-contain object-left"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-[#002347] text-[#E5B80B] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  )}
                  <span className="text-xs font-bold tracking-widest text-slate-400 font-mono shrink-0">
                    {prodi.number}
                  </span>
                </div>

                <h4 className="text-base font-bold text-[#002347] mb-2.5 leading-snug">
                  {t(`prodi.${prodi.key}.name`)}
                </h4>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed flex-1">
                  {t(`prodi.${prodi.key}.desc`)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Section Brosur Pendaftaran (disembunyikan jika belum ada brosur) */}
      {brosurs.length > 0 && (
        <section className="space-y-5">
          <div className="space-y-2">
            <h3 className="text-lg md:text-xl font-bold text-[#002347] font-sans uppercase">
              {t("brosurSectionTitle")}
            </h3>
            <div className="h-0.5 w-14 bg-[#E5B80B] rounded-full" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {brosurs.map((brosur) => {
              const isImg = isImageUrl(brosur.fileUrl);
              return (
                <div
                  key={brosur.id}
                  className="flex flex-col h-full rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  {/* Thumbnail Gambar atau Ikon Dokumen PDF */}
                  <div className="relative h-36 w-full bg-slate-100 border-b border-slate-100 flex items-center justify-center overflow-hidden">
                    {isImg ? (
                      <Image
                        src={brosur.fileUrl}
                        alt={brosur.judul}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-[#002347]/70">
                        <FileText className="w-10 h-10" />
                        <span className="text-[11px] font-semibold uppercase tracking-wider">
                          PDF
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Detail & Tombol Unduh */}
                  <div className="p-4 flex flex-col flex-1 gap-3">
                    <div className="flex-1 space-y-1.5">
                      <span className="inline-block px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-amber-100 text-[#002347]">
                        {brosur.prodiNama ?? t("brosurUmum")}
                      </span>
                      <h4 className="text-sm font-bold text-[#002347] leading-snug line-clamp-2">
                        {brosur.judul}
                      </h4>
                    </div>

                    <a
                      href={brosur.fileUrl}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#002347] bg-[#E5B80B] hover:bg-[#d4a800] rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>{t("brosurUnduh")}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Section Pendaftaran Mahasiswa Baru + Blok Laman Pendaftaran Online */}
      <section className="space-y-5">
        <div className="space-y-2">
          <h3 className="text-lg md:text-xl font-bold text-[#002347] font-sans uppercase">
            {t("pendaftaranSectionTitle")}
          </h3>
          <div className="h-0.5 w-14 bg-[#E5B80B] rounded-full" />
        </div>

        <p className="text-slate-700 text-sm md:text-base leading-relaxed text-justify">
          {t("pendaftaranDesc")}
        </p>

        {/* Callout Laman Pendaftaran Online */}
        <div className="rounded-2xl bg-gradient-to-br from-[#002347] to-[#003366] text-white p-6 sm:p-8 shadow-md border border-[#002347]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-[#E5B80B]">
                {t("lamanTitle")}
              </p>
              <p className="text-base sm:text-lg font-semibold text-white">
                {t("lamanLabel")}
              </p>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-blue-100/90 break-all">
                <Globe className="w-4 h-4 text-[#E5B80B] shrink-0" />
                <span className="font-mono">{registrationUrl}</span>
              </div>
            </div>

            <a
              href={registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#E5B80B] hover:bg-[#d4a800] text-[#002347] font-bold text-sm transition-colors shadow-sm shrink-0"
            >
              <span>{t("daftarButton")}</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
