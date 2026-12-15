import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  isValidPenjaminanMutuSlug,
  PENJAMINAN_MUTU_MAP,
} from "@/lib/constants/penjaminan-mutu";
import { PenjaminanMutuForm } from "@/components/dashboard/penjaminan-mutu/penjaminan-mutu-form";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidPenjaminanMutuSlug(slug)) {
    return { title: "Penjaminan Mutu" };
  }
  return {
    title: PENJAMINAN_MUTU_MAP[slug].title,
  };
}

export default async function DashboardPenjaminanMutuPage({
  params,
}: PageProps) {
  const { slug } = await params;
  if (!isValidPenjaminanMutuSlug(slug)) {
    notFound();
  }

  return <PenjaminanMutuForm slug={slug} />;
}
