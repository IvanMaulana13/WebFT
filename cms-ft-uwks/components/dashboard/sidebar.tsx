"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Newspaper,
  Trophy,
  Handshake,
  GraduationCap,
  BookUser,
  Users2,
  Building2,
  Users,
  Settings2,
  LogOut,
  GraduationCap as AkademikIcon,
  ChevronDown,
  ChevronRight,
  Calendar,
  BookOpen,
  CalendarDays,
  Award,
  ClipboardList,
  Database,
  Medal,
  HeartHandshake,
  X,
  UserPlus,
  Info,
  FlaskConical,
  Video,
  BookMarked,
  ShieldCheck,
  UserCheck,
  Briefcase,
} from "lucide-react";

const navItems = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Berita",
    href: "/dashboard/berita",
    icon: Newspaper,
  },
  {
    title: "Prestasi",
    href: "/dashboard/prestasi",
    icon: Trophy,
  },
  {
    title: "Kemitraan",
    href: "/dashboard/kemitraan",
    icon: Handshake,
  },
  {
    title: "Data Dosen",
    href: "/dashboard/dosen",
    icon: GraduationCap,
  },
  {
    title: "Tenaga Pendidikan",
    href: "/dashboard/tenaga-pendidikan",
    icon: BookUser,
  },
  {
    title: "Pimpinan Fakultas",
    href: "/dashboard/pimpinan",
    icon: Building2,
  },
  {
    title: "Struktur Org",
    href: "/dashboard/struktur",
    icon: Users2,
  },
];

const informasiSubItems = [
  {
    title: "Fasilitas",
    href: "/dashboard/informasi/fasilitas",
    icon: Building2,
  },
  {
    title: "Pendaftaran Mahasiswa Baru",
    href: "/dashboard/informasi/pmb",
    icon: UserPlus,
  },
  {
    title: "Lowongan Pekerjaan",
    href: "/dashboard/informasi/lowongan-kerja",
    icon: Briefcase,
  },
];

const penelitianSubItems = [
  {
    title: "Pengabdian kepada Masyarakat",
    href: "/dashboard/penelitian/pengabdian",
    icon: Video,
  },
  {
    title: "Pengelola Jurnal dan Seminar Ilmiah",
    href: "/dashboard/penelitian/jurnal-seminar",
    icon: BookMarked,
  },
];

const penjaminanMutuSubItems = [
  {
    title: "Evaluasi Pembelajaran",
    href: "/dashboard/penjaminan-mutu/evaluasi-pembelajaran",
    icon: ShieldCheck,
  },
  {
    title: "Sistem Penjaminan Mutu Internal",
    href: "/dashboard/penjaminan-mutu/spmi",
    icon: ShieldCheck,
  },
  {
    title: "Audit Mutu Internal",
    href: "/dashboard/penjaminan-mutu/audit-mutu",
    icon: ShieldCheck,
  },
  {
    title: "Rencana Tindak Lanjut",
    href: "/dashboard/penjaminan-mutu/rtl",
    icon: ShieldCheck,
  },
  {
    title: "Rapat Tinjauan Manajemen",
    href: "/dashboard/penjaminan-mutu/rtm",
    icon: ShieldCheck,
  },
  {
    title: "Kepuasan Layanan",
    href: "/dashboard/penjaminan-mutu/kepuasan-layanan",
    icon: ShieldCheck,
  },
];

const alumniSubItems = [
  {
    title: "Prominent Alumni",
    href: "/dashboard/alumni/prominent-alumni",
    icon: Award,
  },
  {
    title: "Tracer Study",
    href: "/dashboard/alumni/tracer-study",
    icon: ClipboardList,
  },
  {
    title: "Tracer Alumni",
    href: "/dashboard/alumni/tracer-alumni",
    icon: UserCheck,
  },
  {
    title: "Pengembangan Karir",
    href: "/dashboard/alumni/pengembangan-karir",
    icon: Briefcase,
  },
];

const akademikSubItems = [
  {
    title: "Kalender Akademik",
    href: "/dashboard/akademik/kalender",
    icon: Calendar,
  },
  {
    title: "Pedoman Akademik",
    href: "/dashboard/akademik/pedoman",
    icon: BookOpen,
  },
  {
    title: "Jadwal Perkuliahan",
    href: "/dashboard/akademik/jadwal",
    icon: CalendarDays,
  },
  {
    title: "Akreditasi",
    href: "/dashboard/akademik/akreditasi",
    icon: Award,
  },
  {
    title: "Prosedur Akademik",
    href: "/dashboard/akademik/prosedur",
    icon: ClipboardList,
  },
];

const kemahasiswaanSubItems = [
  {
    title: "Organisasi Kemahasiswaan",
    href: "/dashboard/kemahasiswaan/ormawa",
    icon: Users2,
  },
  {
    title: "Informasi Lomba",
    href: "/dashboard/kemahasiswaan/lomba",
    icon: Medal,
  },
  {
    title: "Layanan Konseling",
    href: "/dashboard/kemahasiswaan/konseling",
    icon: HeartHandshake,
  },
];

const adminItems = [
  {
    title: "Manajemen User",
    href: "/dashboard/users",
    icon: Users,
  },
  {
    title: "Pengaturan Situs",
    href: "/dashboard/pengaturan",
    icon: Settings2,
  },
];

interface DashboardSidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function DashboardSidebar({
  mobileOpen = false,
  onMobileClose,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isSuperAdmin = session?.user?.role === "super_admin";

  // Auto-expand Akademik group jika sedang di halaman akademik
  const isInAkademik = pathname.startsWith("/dashboard/akademik");
  const [akademikOpen, setAkademikOpen] = useState(isInAkademik);

  // Auto-expand Kemahasiswaan group jika sedang di halaman kemahasiswaan
  const isInKemahasiswaan = pathname.startsWith("/dashboard/kemahasiswaan");
  const [kemahasiswaanOpen, setKemahasiswaanOpen] = useState(isInKemahasiswaan);

  // Auto-expand Informasi group jika sedang di halaman informasi
  const isInInformasi = pathname.startsWith("/dashboard/informasi");
  const [informasiOpen, setInformasiOpen] = useState(isInInformasi);

  // Auto-expand Penelitian & Pengabdian group
  const isInPenelitian = pathname.startsWith("/dashboard/penelitian");
  const [penelitianOpen, setPenelitianOpen] = useState(isInPenelitian);

  // Auto-expand Penjaminan Mutu group
  const isInPenjaminanMutu = pathname.startsWith("/dashboard/penjaminan-mutu");
  const [penjaminanMutuOpen, setPenjaminanMutuOpen] = useState(isInPenjaminanMutu);

  // Auto-expand Alumni group
  const isInAlumni = pathname.startsWith("/dashboard/alumni");
  const [alumniOpen, setAlumniOpen] = useState(isInAlumni);

  return (
    <>
      {/* Backdrop overlay pada tampilan mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col shrink-0 transition-transform duration-200 ease-in-out lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-700 flex items-center justify-between gap-2">
          <Link
            href="/dashboard"
            onClick={onMobileClose}
            className="flex items-center gap-3 min-w-0"
          >
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden p-0.5 shrink-0">
              <Image
                src="/logo-uwks.png"
                alt="Logo UWKS"
                width={32}
                height={32}
                className="object-contain"
              />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm">FT UWKS</div>
              <div className="text-xs text-gray-400">Dashboard Admin</div>
            </div>
          </Link>

          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Tutup menu"
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {item.title}
              </Link>
            );
          })}

          {/* ─── Akademik Collapsible Group ─── */}
          <div>
            <button
              id="sidebar-akademik-toggle"
              onClick={() => setAkademikOpen((o) => !o)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isInAkademik
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <AkademikIcon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Akademik</span>
              {akademikOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {akademikOpen && (
              <div className="ml-3 mt-0.5 pl-3 border-l border-gray-700 space-y-0.5">
                {akademikSubItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-blue-600 text-white font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}

                {/* Program Studi — Super Admin only */}
                {isSuperAdmin && (
                  <Link
                    href="/dashboard/akademik/program-studi"
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                      pathname.startsWith("/dashboard/akademik/program-studi")
                        ? "bg-blue-600 text-white font-medium"
                        : "text-gray-400 hover:bg-gray-800 hover:text-white"
                    )}
                  >
                    <Database className="w-3.5 h-3.5 flex-shrink-0" />
                    Program Studi
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* ─── Kemahasiswaan Collapsible Group ─── */}
          <div>
            <button
              id="sidebar-kemahasiswaan-toggle"
              onClick={() => setKemahasiswaanOpen((o) => !o)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isInKemahasiswaan
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <Users2 className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Kemahasiswaan</span>
              {kemahasiswaanOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {kemahasiswaanOpen && (
              <div className="ml-3 mt-0.5 pl-3 border-l border-gray-700 space-y-0.5">
                {kemahasiswaanSubItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-blue-600 text-white font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* ─── Informasi Collapsible Group ─── */}
          <div>
            <button
              id="sidebar-informasi-toggle"
              onClick={() => setInformasiOpen((o) => !o)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isInInformasi
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <Info className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Informasi</span>
              {informasiOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {informasiOpen && (
              <div className="ml-3 mt-0.5 pl-3 border-l border-gray-700 space-y-0.5">
                {informasiSubItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-blue-600 text-white font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* ─── Penelitian & Pengabdian Collapsible Group ─── */}
          <div>
            <button
              id="sidebar-penelitian-toggle"
              onClick={() => setPenelitianOpen((o) => !o)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isInPenelitian
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <FlaskConical className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Penelitian &amp; Pengabdian</span>
              {penelitianOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {penelitianOpen && (
              <div className="ml-3 mt-0.5 pl-3 border-l border-gray-700 space-y-0.5">
                {penelitianSubItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-blue-600 text-white font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* ─── Penjaminan Mutu Collapsible Group ─── */}
          <div>
            <button
              id="sidebar-penjaminan-mutu-toggle"
              onClick={() => setPenjaminanMutuOpen((o) => !o)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isInPenjaminanMutu
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Penjaminan Mutu</span>
              {penjaminanMutuOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {penjaminanMutuOpen && (
              <div className="ml-3 mt-0.5 pl-3 border-l border-gray-700 space-y-0.5">
                {penjaminanMutuSubItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-blue-600 text-white font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* ─── Alumni Collapsible Group ─── */}
          <div>
            <button
              id="sidebar-alumni-toggle"
              onClick={() => setAlumniOpen((o) => !o)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isInAlumni
                  ? "bg-blue-600/20 text-blue-300"
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <GraduationCap className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 text-left">Alumni</span>
              {alumniOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {alumniOpen && (
              <div className="ml-3 mt-0.5 pl-3 border-l border-gray-700 space-y-0.5">
                {alumniSubItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onMobileClose}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors",
                        isActive
                          ? "bg-blue-600 text-white font-medium"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Admin Section */}
        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Admin
          </p>
          <div className="space-y-1">
            {adminItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onMobileClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-400 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {item.title}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* User / Logout */}
      <div className="p-4 border-t border-gray-700">
        <button
          id="sidebar-logout-btn"
          onClick={async () => {
            try {
              await signOut({ redirectTo: "/login", callbackUrl: "/login" });
            } catch (err) {
              console.error("Logout error:", err);
              window.location.href = "/login";
            }
          }}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </aside>
    </>
  );
}
