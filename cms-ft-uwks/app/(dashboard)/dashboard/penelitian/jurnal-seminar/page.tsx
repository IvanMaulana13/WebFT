import type { Metadata } from "next";
import { JurnalSeminarTable } from "@/components/dashboard/penelitian/jurnal-seminar-table";

export const metadata: Metadata = {
  title: "Pengelola Jurnal dan Seminar Ilmiah",
};

export default function DashboardJurnalSeminarPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Pengelola Jurnal dan Seminar Ilmiah
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Kelola daftar edisi jurnal (Axial, Melek IT, Peniti Bangsa) dan Seminar Ilmiah.
        </p>
      </div>

      <JurnalSeminarTable />
    </div>
  );
}
