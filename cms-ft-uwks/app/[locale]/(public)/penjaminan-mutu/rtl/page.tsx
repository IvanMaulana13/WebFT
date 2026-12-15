import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DokumenMutuPage } from "@/components/public/dokumen-mutu-page";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("penjaminanMutuPages");
  return {
    title: t("rtl"),
    description: `${t("rtl")} Fakultas Teknik Universitas Wijaya Kusuma Surabaya`,
  };
}

export default async function RtlPage() {
  const t = await getTranslations("penjaminanMutuPages");
  return <DokumenMutuPage slug="rtl" title={t("rtl")} />;
}
