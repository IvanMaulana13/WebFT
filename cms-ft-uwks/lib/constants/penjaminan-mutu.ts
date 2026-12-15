export const PENJAMINAN_MUTU_SLUGS = [
  "evaluasi-pembelajaran",
  "spmi",
  "audit-mutu",
  "rtl",
  "rtm",
  "kepuasan-layanan",
] as const;

export type PenjaminanMutuSlug = (typeof PENJAMINAN_MUTU_SLUGS)[number];

export interface PenjaminanMutuMeta {
  slug: PenjaminanMutuSlug;
  title: string;
  defaultNarasi: string;
}

export const PENJAMINAN_MUTU_ITEMS: PenjaminanMutuMeta[] = [
  {
    slug: "evaluasi-pembelajaran",
    title: "Evaluasi Pembelajaran",
    defaultNarasi:
      "Evaluasi Pembelajaran merupakan proses penilaian terhadap pelaksanaan kegiatan belajar mengajar di Fakultas Teknik, mencakup kesesuaian proses perkuliahan, capaian pembelajaran, dan kualitas layanan pengajaran. Hasil evaluasi menjadi dasar perbaikan mutu pembelajaran secara berkelanjutan.",
  },
  {
    slug: "spmi",
    title: "Sistem Penjaminan Mutu Internal",
    defaultNarasi:
      "Sistem Penjaminan Mutu Internal (SPMI) adalah rangkaian kegiatan sistematis yang dijalankan secara mandiri oleh perguruan tinggi untuk mengendalikan dan meningkatkan mutu penyelenggaraan pendidikan secara berencana dan berkelanjutan. Dokumen SPMI menjadi acuan pelaksanaan penjaminan mutu di Fakultas Teknik.",
  },
  {
    slug: "audit-mutu",
    title: "Audit Mutu Internal",
    defaultNarasi:
      "Audit Mutu Internal (AMI) adalah pemeriksaan sistematis dan independen untuk memastikan pelaksanaan kegiatan di Fakultas Teknik sesuai dengan standar mutu yang telah ditetapkan. Hasil audit digunakan sebagai bahan perbaikan dan peningkatan mutu.",
  },
  {
    slug: "rtl",
    title: "Rencana Tindak Lanjut",
    defaultNarasi:
      "Rencana Tindak Lanjut (RTL) memuat langkah-langkah perbaikan atas temuan hasil audit dan evaluasi mutu, lengkap dengan penanggung jawab dan target waktu penyelesaiannya.",
  },
  {
    slug: "rtm",
    title: "Rapat Tinjauan Manajemen",
    defaultNarasi:
      "Rapat Tinjauan Manajemen (RTM) adalah forum pimpinan untuk meninjau pelaksanaan sistem penjaminan mutu, hasil audit, dan tindak lanjutnya, serta menetapkan keputusan untuk peningkatan mutu fakultas.",
  },
  {
    slug: "kepuasan-layanan",
    title: "Kepuasan Layanan",
    defaultNarasi:
      "Survei kepuasan layanan mengukur tingkat kepuasan mahasiswa, dosen, tenaga kependidikan, dan pemangku kepentingan terhadap layanan Fakultas Teknik. Hasilnya menjadi bahan perbaikan kualitas layanan secara berkelanjutan.",
  },
];

export const PENJAMINAN_MUTU_MAP: Record<PenjaminanMutuSlug, PenjaminanMutuMeta> =
  Object.fromEntries(
    PENJAMINAN_MUTU_ITEMS.map((item) => [item.slug, item])
  ) as Record<PenjaminanMutuSlug, PenjaminanMutuMeta>;

export function isValidPenjaminanMutuSlug(
  slug: string
): slug is PenjaminanMutuSlug {
  return (PENJAMINAN_MUTU_SLUGS as readonly string[]).includes(slug);
}
