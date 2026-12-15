import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DokumenMutuPage } from "@/components/public/dokumen-mutu-page";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("penjaminanMutuPages");
  return {
    title: t("kepuasan-layanan"),
    description: `${t("kepuasan-layanan")} Fakultas Teknik Universitas Wijaya Kusuma Surabaya`,
  };
}

export default async function KepuasanLayananPage() {
  const t = await getTranslations("penjaminanMutuPages");
  return (
    <DokumenMutuPage slug="kepuasan-layanan" title={t("kepuasan-layanan")} />
  );
}
