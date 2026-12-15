import type { Metadata } from "next";
import { FasilitasGrid } from "@/components/dashboard/informasi/fasilitas-grid";

export const metadata: Metadata = {
  title: "Fasilitas",
};

export default function DashboardFasilitasPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Manajemen Fasilitas
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Kelola daftar ruangan dan fasilitas Fakultas Teknik UWKS.
        </p>
      </div>

      <FasilitasGrid />
    </div>
  );
}
