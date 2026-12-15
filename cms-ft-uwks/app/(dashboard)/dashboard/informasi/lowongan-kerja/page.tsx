import { Metadata } from "next";
import { LowonganTable } from "@/components/dashboard/informasi/lowongan-table";

export const metadata: Metadata = {
  title: "Lowongan Pekerjaan | Dashboard FT UWKS",
};

export default function LowonganDashboardPage() {
  return <LowonganTable />;
}
