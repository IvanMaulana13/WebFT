import type { Metadata } from "next";
import { PmbLinkSection } from "@/components/dashboard/pmb/pmb-link-section";
import { PmbBrosurSection } from "@/components/dashboard/pmb/pmb-brosur-section";
import { PmbProdiLogoSection } from "@/components/dashboard/pmb/pmb-prodi-logo-section";

export const metadata: Metadata = {
  title: "Pendaftaran Mahasiswa Baru (PMB)",
};

export default function DashboardPmbPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Pendaftaran Mahasiswa Baru (PMB)
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Kelola tautan pendaftaran online, brosur PMB, dan logo program studi.
        </p>
      </div>

      {/* A. Link Pendaftaran */}
      <PmbLinkSection />

      {/* B. Brosur */}
      <PmbBrosurSection />

      {/* C. Logo Program Studi */}
      <PmbProdiLogoSection />
    </div>
  );
}
