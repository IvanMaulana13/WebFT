import type { Metadata } from "next";
import { PengabdianGrid } from "@/components/dashboard/penelitian/pengabdian-grid";

export const metadata: Metadata = {
  title: "Pengabdian kepada Masyarakat",
};

export default function DashboardPengabdianPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Pengabdian kepada Masyarakat
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Kelola dokumentasi foto dan video kegiatan pengabdian kepada masyarakat.
        </p>
      </div>

      <PengabdianGrid />
    </div>
  );
}
