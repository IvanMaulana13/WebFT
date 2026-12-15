"use client";

import { useQuery } from "@tanstack/react-query";
import { Briefcase } from "lucide-react";
import { KarirLayananForm } from "@/components/dashboard/alumni/karir-layanan-form";
import { JadwalKarirTable } from "@/components/dashboard/alumni/jadwal-karir-table";

export default function PengembanganKarirDashboardPage() {
  const { data } = useQuery({
    queryKey: ["karirLayanan"],
    queryFn: async () => {
      const res = await fetch("/api/alumni/karir");
      if (!res.ok) return null;
      return res.json();
    },
  });

  const isOnlineAktif = data?.data?.onlineAktif;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
            <Briefcase className="w-6 h-6 text-blue-600" />
            Pengembangan Karir
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola informasi layanan konsultasi karir dan atur ketersediaan jadwal bimbingan daring.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-12 xl:col-span-10">
          <KarirLayananForm />

          {isOnlineAktif && (
            <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <JadwalKarirTable />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
