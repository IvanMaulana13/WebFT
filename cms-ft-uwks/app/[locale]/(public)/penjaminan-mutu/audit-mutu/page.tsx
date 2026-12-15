import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { DokumenMutuPage } from "@/components/public/dokumen-mutu-page";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("penjaminanMutuPages");
  return {
    title: t("audit-mutu"),
    description: `${t("audit-mutu")} Fakultas Teknik Universitas Wijaya Kusuma Surabaya`,
  };
}

export default async function AuditMutuPage() {
  const t = await getTranslations("penjaminanMutuPages");
  return <DokumenMutuPage slug="audit-mutu" title={t("audit-mutu")} />;
}
