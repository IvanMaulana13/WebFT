// TODO: konten statis, belum ada CMS untuk halaman ini.
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("komfak");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function KomfakPage() {
  const t = await getTranslations("komfak");

  const studyPrograms = [
    { number: "1", key: "sipil" as const },
    { number: "2", key: "informatika" as const },
    { number: "3", key: "tip" as const },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Judul Halaman */}
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-[#002347] font-sans uppercase">
          {t("title")}
        </h2>
        <div className="h-1 w-20 bg-[#E5B80B] rounded-full" />
      </div>

      {/* Blok 1: Pengantar Umum (Paragraf 1 - 4) */}
      <section className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
        <p>{t("p1")}</p>
        <p>{t("p2")}</p>
        <p>{t("p3")}</p>
        <p>{t("p4")}</p>
      </section>

      {/* Blok 2: KOMFAK Fakultas Teknik UWKS (Paragraf 5 - 8 + 3 Kartu Prodi) */}
      <section className="space-y-5">
        <div className="space-y-2">
          <h3 className="text-lg md:text-xl font-bold text-[#002347] font-sans">
            {t("subTitle")}
          </h3>
          <div className="h-0.5 w-14 bg-[#E5B80B] rounded-full" />
        </div>

        <div className="text-slate-700 text-sm md:text-base leading-relaxed space-y-4 text-justify">
          <p>{t("p5")}</p>
          <p>{t("p6")}</p>
          <p>{t("p7")}</p>
        </div>

        {/* 3 Kartu Program Studi Bernomor (Equal Height) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {studyPrograms.map((prodi) => (
            <div
              key={prodi.key}
              className="flex flex-col h-full rounded-xl border border-slate-200 bg-slate-50/70 p-5 shadow-xs"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#002347] text-[#E5B80B] font-bold text-sm font-mono mb-3 shrink-0">
                {prodi.number}
              </span>
              <h4 className="text-base font-bold text-[#002347] mb-2 leading-snug">
                {t(`prodi.${prodi.key}.name`)}
              </h4>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed flex-1">
                {t(`prodi.${prodi.key}.desc`)}
              </p>
            </div>
          ))}
        </div>

        <p className="text-slate-700 text-sm md:text-base leading-relaxed text-justify">
          {t("p8")}
        </p>
      </section>
    </div>
  );
}
