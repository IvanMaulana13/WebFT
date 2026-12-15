import { z } from "zod";
import { JURNAL_SEMINAR_JENIS } from "@/lib/constants/penelitian";

/**
 * Validasi URL aset (foto/gambar/logo) yang mendukung:
 * - String kosong
 * - Path relatif internal (misal: /uploads/nama-file.webp)
 * - URL penuh http:// atau https://
 */
function optionalAssetUrlSchema(errorMessage = "URL tidak valid") {
  return z
    .string()
    .max(500)
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/") ||
        /^https?:\/\/.+/i.test(val),
      { message: errorMessage }
    )
    .nullable()
    .optional()
    .or(z.literal(""));
}

// ─────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ─────────────────────────────────────────────
// Tenaga Pendidikan
// ─────────────────────────────────────────────
export const tenagaPendidikanSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(255),
  jabatan: z.string().min(1, "Jabatan wajib diisi").max(255),
  email: z.string().email("Format email tidak valid").max(255),
  nuptk: z
    .string()
    .max(20, "NUPTK maksimal 20 karakter")
    .regex(/^\d*$/, "NUPTK hanya boleh berisi angka")
    .optional()
    .or(z.literal("")),
  photoUrl: optionalAssetUrlSchema("URL foto tidak valid"),
});

export type TenagaPendidikanInput = z.infer<typeof tenagaPendidikanSchema>;

export const tenagaPendidikanUpdateSchema = tenagaPendidikanSchema.partial().extend({
  name: z.string().min(1, "Nama wajib diisi").max(255),
  jabatan: z.string().min(1, "Jabatan wajib diisi").max(255),
  email: z.string().email("Format email tidak valid").max(255),
});

export type TenagaPendidikanUpdateInput = z.infer<typeof tenagaPendidikanUpdateSchema>;

// ─────────────────────────────────────────────
// Dosen
// ─────────────────────────────────────────────
export const PRODI_LIST = [
  "Teknik Sipil",
  "Informatika",
  "Teknologi Industri Pertanian",
] as const;

export const dosenSchema = z.object({
  photoUrl: z.string().max(500).optional().or(z.literal("")),
  nik: z
    .string()
    .trim()
    .min(1, "NIK wajib diisi")
    .max(30, "NIK maksimal 30 karakter")
    .regex(/^[A-Za-z0-9.\-/]+$/, "NIK hanya boleh berisi huruf, angka, titik, strip, atau garis miring"),
  kodeDosen: z
    .string()
    .min(1, "Kode Dosen wajib diisi")
    .max(20, "Kode Dosen maksimal 20 karakter")
    .regex(/^[A-Za-z0-9]+$/, "Kode Dosen hanya boleh berisi huruf dan angka"),
  nidn: z
    .string()
    .min(1, "NIDN wajib diisi")
    .max(20, "NIDN maksimal 20 karakter")
    .regex(/^\d+$/, "NIDN hanya boleh berisi angka"),
  name: z.string().min(1, "Nama wajib diisi").max(255, "Nama maksimal 255 karakter"),
  prodi: z.string().min(1, "Program Studi wajib diisi").max(255),
  email: z.string().email("Format email tidak valid").max(255),
});

export type DosenInput = z.infer<typeof dosenSchema>;

export const dosenUpdateSchema = dosenSchema;
export type DosenUpdateInput = z.infer<typeof dosenUpdateSchema>;

// ─────────────────────────────────────────────
// User Management
// ─────────────────────────────────────────────
export const createUserSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(255, "Nama maksimal 255 karakter"),
  email: z.string().email("Format email tidak valid").max(255, "Email maksimal 255 karakter"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(100, "Password maksimal 100 karakter"),
  role: z.enum(["super_admin", "admin"]),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export const updateUserSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(255).optional(),
  email: z.string().email("Format email tidak valid").max(255).optional(),
  role: z.enum(["super_admin", "admin"]).optional(),
  isActive: z.boolean().optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

// ─────────────────────────────────────────────
// Reorder (generic — dipakai oleh kemitraan/reorder)
// ─────────────────────────────────────────────
export const reorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.number().int().positive(),
      orderIndex: z.number().int().min(0),
    })
  ).min(1, "Minimal satu item diperlukan"),
});

export type ReorderInput = z.infer<typeof reorderSchema>;

// ─────────────────────────────────────────────
// Berita
// ─────────────────────────────────────────────
export const BERITA_KATEGORI = ["berita", "kegiatan", "beasiswa"] as const;
export type BeritaKategori = typeof BERITA_KATEGORI[number];
export const beritaSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").max(500, "Judul maksimal 500 karakter"),
  slug: z
    .string()
    .min(1, "Slug wajib diisi")
    .max(500)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung"),
  content: z.string().min(1, "Konten wajib diisi"),
  thumbnailUrl: optionalAssetUrlSchema("URL thumbnail tidak valid"),
  category: z.enum(["berita", "kegiatan", "beasiswa"], {
    error: "Kategori harus salah satu dari: berita, kegiatan, beasiswa",
  }),
  status: z.enum(["draft", "published", "archived"]),
  publishedAt: z.string().optional().or(z.literal("")),
});

export type BeritaInput = z.infer<typeof beritaSchema>;

export const beritaUpdateSchema = beritaSchema;
export type BeritaUpdateInput = z.infer<typeof beritaUpdateSchema>;

// ─────────────────────────────────────────────
// Prestasi
// ─────────────────────────────────────────────
const CURRENT_YEAR = new Date().getFullYear();

export const PRESTASI_LEVELS = [
  "kabupaten",
  "provinsi",
  "nasional",
  "internasional",
] as const;
export type PrestasiLevel = (typeof PRESTASI_LEVELS)[number];

export const prestasiSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").max(500, "Judul maksimal 500 karakter"),
  achieverName: z.string().min(1, "Nama peraih wajib diisi").max(255, "Nama peraih maksimal 255 karakter"),
  level: z.enum(PRESTASI_LEVELS, {
    error: "Level harus kabupaten, provinsi, nasional, atau internasional",
  }),
  year: z
    .number()
    .int("Tahun harus berupa bilangan bulat")
    .min(1000, "Tahun harus 4 digit")
    .max(9999, "Tahun harus 4 digit")
    .refine((y) => y <= CURRENT_YEAR, {
      message: `Tahun tidak boleh melebihi tahun berjalan (${CURRENT_YEAR})`,
    }),
  imageUrl: optionalAssetUrlSchema("URL gambar tidak valid"),
  description: z.string().max(5000, "Deskripsi maksimal 5000 karakter").optional().or(z.literal("")),
});

export type PrestasiInput = z.infer<typeof prestasiSchema>;

export const prestasiUpdateSchema = prestasiSchema;
export type PrestasiUpdateInput = z.infer<typeof prestasiUpdateSchema>;

// ─────────────────────────────────────────────
// Kemitraan
// ─────────────────────────────────────────────
export const KATEGORI_MITRA = ["universitas", "lembaga"] as const;
export type KategoriMitra = typeof KATEGORI_MITRA[number];

export const kemitraanSchema = z.object({
  partnerName: z.string().min(1, "Nama mitra wajib diisi").max(255, "Nama mitra maksimal 255 karakter"),
  kategoriMitra: z.enum(["universitas", "lembaga"], {
    error: "Kategori mitra wajib diisi ('universitas' atau 'lembaga')",
  }),
  logoUrl: optionalAssetUrlSchema("URL logo tidak valid"),
  partnershipType: z.string().max(100, "Tipe kemitraan maksimal 100 karakter").optional().or(z.literal("")),
  mouDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)")
    .optional()
    .or(z.literal("")),
  description: z.string().max(5000, "Deskripsi maksimal 5000 karakter").optional().or(z.literal("")),
  websiteUrl: z
    .string()
    .url("Format URL tidak valid (cth: https://example.com)")
    .max(500)
    .optional()
    .or(z.literal("")),
  orderIndex: z.number().int().min(0).optional(),
});

export type KemitraanInput = z.infer<typeof kemitraanSchema>;

export const kemitraanUpdateSchema = kemitraanSchema;
export type KemitraanUpdateInput = z.infer<typeof kemitraanUpdateSchema>;

// ─────────────────────────────────────────────
// Pimpinan Fakultas
// ─────────────────────────────────────────────
export const JABATAN_DEKAN = "Dekan";

export const pimpinanSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(255, "Nama maksimal 255 karakter"),
  photoUrl: z.string().max(500).optional().or(z.literal("")),
  jabatan: z.string().min(1, "Jabatan wajib diisi").max(255),
  periodeMulai: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)")
    .optional()
    .or(z.literal("")),
  periodeSelesai: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)")
    .optional()
    .or(z.literal("")),
  sambutan: z.string().optional().or(z.literal("")),
});

export type PimpinanInput = z.infer<typeof pimpinanSchema>;

export const pimpinanUpdateSchema = pimpinanSchema;
export type PimpinanUpdateInput = z.infer<typeof pimpinanUpdateSchema>;

// ─────────────────────────────────────────────
// Akademik — Program Studi
// ─────────────────────────────────────────────
export const programStudiSchema = z.object({
  nama: z.string().min(1, "Nama program studi wajib diisi").max(255, "Nama maksimal 255 karakter"),
  kode: z
    .string()
    .min(1, "Kode wajib diisi")
    .max(20, "Kode maksimal 20 karakter")
    .regex(/^[A-Za-z0-9]+$/, "Kode hanya boleh berisi huruf dan angka"),
});

export type ProgramStudiInput = z.infer<typeof programStudiSchema>;
export const programStudiUpdateSchema = programStudiSchema;
export type ProgramStudiUpdateInput = z.infer<typeof programStudiUpdateSchema>;

// ─────────────────────────────────────────────
// Akademik — Kalender Akademik (single-record)
// ─────────────────────────────────────────────
export const kalenderAkademikSchema = z.object({
  fileUrl: z.string().min(1, "File wajib diunggah terlebih dahulu").max(500),
  tahunAjaran: z
    .string()
    .min(1, "Tahun ajaran wajib diisi")
    .max(20, "Tahun ajaran maksimal 20 karakter"),
});

export type KalenderAkademikInput = z.infer<typeof kalenderAkademikSchema>;

// ─────────────────────────────────────────────
// Akademik — Pedoman Akademik (single-record)
// ─────────────────────────────────────────────
export const pedomanAkademikSchema = z.object({
  fileUrl: z.string().min(1, "File wajib diunggah terlebih dahulu").max(500),
});

export type PedomanAkademikInput = z.infer<typeof pedomanAkademikSchema>;

// ─────────────────────────────────────────────
// Akademik — Jadwal Kuliah
// ─────────────────────────────────────────────
export const jadwalKuliahSchema = z.object({
  prodiId: z.number().int().positive("Program studi wajib dipilih"),
  fileUrl: z.string().min(1, "File jadwal wajib diunggah terlebih dahulu").max(500),
  semester: z.enum(["ganjil", "genap"], {
    error: "Semester harus 'ganjil' atau 'genap'",
  }),
  tahunAjaran: z
    .string()
    .min(1, "Tahun ajaran wajib diisi")
    .max(20, "Tahun ajaran maksimal 20 karakter"),
});

export type JadwalKuliahInput = z.infer<typeof jadwalKuliahSchema>;
export const jadwalKuliahUpdateSchema = jadwalKuliahSchema;
export type JadwalKuliahUpdateInput = z.infer<typeof jadwalKuliahUpdateSchema>;

// ─────────────────────────────────────────────
// Akademik — Akreditasi
// ─────────────────────────────────────────────
export const akreditasiSchema = z.object({
  prodiId: z.number().int().positive("Program studi wajib dipilih").nullable().optional(),
  peringkat: z.string().min(1, "Peringkat wajib diisi").max(100, "Peringkat maksimal 100 karakter"),
  noSk: z.string().min(1, "Nomor SK wajib diisi").max(255, "Nomor SK maksimal 255 karakter"),
  tanggalBerlaku: z
    .string()
    .min(1, "Tanggal berlaku wajib diisi")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)"),
  fileSertifikat: z.string().min(1, "File sertifikat wajib diunggah terlebih dahulu").max(500),
});

export type AkreditasiInput = z.infer<typeof akreditasiSchema>;
export const akreditasiUpdateSchema = akreditasiSchema;
export type AkreditasiUpdateInput = z.infer<typeof akreditasiUpdateSchema>;

// ─────────────────────────────────────────────
// Akademik — Prosedur Akademik
// ─────────────────────────────────────────────
export const prosedurAkademikSchema = z
  .object({
    judulSop: z.string().min(1, "Judul SOP wajib diisi").max(500, "Judul maksimal 500 karakter"),
    narasi: z.string().min(1, "Narasi/deskripsi wajib diisi"),
    penanggungJawab: z.string().min(1, "Penanggung jawab wajib diisi").max(255, "Penanggung jawab maksimal 255 karakter"),
    fileUrl: z.string().max(500).optional().or(z.literal("")),
    linkUrl: z
      .string()
      .url("Format URL tidak valid (cth: https://example.com)")
      .max(500)
      .optional()
      .or(z.literal("")),
  })
  .refine(
    (data) => {
      const hasFile = data.fileUrl && data.fileUrl.trim() !== "";
      const hasLink = data.linkUrl && data.linkUrl.trim() !== "";
      return hasFile || hasLink;
    },
    {
      message: "Minimal salah satu dari File atau Link URL harus diisi",
      path: ["fileUrl"],
    }
  );

export type ProsedurAkademikInput = z.infer<typeof prosedurAkademikSchema>;
export const prosedurAkademikUpdateSchema = prosedurAkademikSchema;
export type ProsedurAkademikUpdateInput = z.infer<typeof prosedurAkademikUpdateSchema>;

// ─────────────────────────────────────────────
// Ormawa (Organisasi Kemahasiswaan)
// ─────────────────────────────────────────────
const urlOrEmpty = z
  .string()
  .url("Format URL tidak valid (harus diawali https:// atau http://)")
  .optional()
  .or(z.literal(""));

export const ormawaSchema = z
  .object({
    nama: z.string().min(1, "Nama ormawa wajib diisi").max(255),
    logoUrl: z.string().max(500).optional().or(z.literal("")),
    deskripsi: z.string().min(1, "Deskripsi wajib diisi"),
    websiteUrl: urlOrEmpty,
    instagramUrl: urlOrEmpty,
  })
  .refine(
    (data) => {
      const hasWeb = data.websiteUrl && data.websiteUrl.trim() !== "";
      const hasIg = data.instagramUrl && data.instagramUrl.trim() !== "";
      return hasWeb || hasIg;
    },
    {
      message: "Minimal salah satu dari Website URL atau Instagram URL wajib diisi",
      path: ["websiteUrl"],
    }
  );

export type OrmawaInput = z.infer<typeof ormawaSchema>;

// ─────────────────────────────────────────────
// Lomba (Informasi Lomba Mahasiswa)
// ─────────────────────────────────────────────
export const lombaSchema = z
  .object({
    namaLomba: z.string().min(1, "Nama lomba wajib diisi").max(500),
    tingkat: z.enum(["nasional", "internasional"], {
      error: "Tingkat harus 'nasional' atau 'internasional'",
    }),
    tanggalMulaiPendaftaran: z
      .string()
      .min(1, "Tanggal mulai pendaftaran wajib diisi")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)"),
    tanggalSelesaiPendaftaran: z
      .string()
      .min(1, "Tanggal selesai pendaftaran wajib diisi")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)"),
    linkPendaftaran: z
      .string()
      .url("Format URL tidak valid")
      .max(500, "URL terlalu panjang"),
    posterUrl: z.string().max(500).optional().or(z.literal("")),
    deskripsi: z.string().min(1, "Deskripsi wajib diisi"),
  })
  .refine(
    (data) => {
      if (!data.tanggalMulaiPendaftaran || !data.tanggalSelesaiPendaftaran) return true;
      return data.tanggalSelesaiPendaftaran >= data.tanggalMulaiPendaftaran;
    },
    {
      message: "Tanggal selesai pendaftaran harus sama atau setelah tanggal mulai",
      path: ["tanggalSelesaiPendaftaran"],
    }
  );

export type LombaInput = z.infer<typeof lombaSchema>;

// ─────────────────────────────────────────────
// Konseling Layanan (single-record)
// ─────────────────────────────────────────────
export const konselingLayananSchema = z
  .object({
    narasi: z.string().optional().or(z.literal("")),
    offlineAktif: z.boolean(),
    lokasi: z.string().optional().or(z.literal("")),
    jamLayananOffline: z.string().optional().or(z.literal("")),
    onlineAktif: z.boolean(),
    kontakPenanggungJawab: z.string().optional().or(z.literal("")),
  })
  .refine((data) => data.offlineAktif || data.onlineAktif, {
    message: "Minimal salah satu layanan (offline atau online) harus diaktifkan",
    path: ["offlineAktif"],
  })
  .refine(
    (data) => {
      if (!data.offlineAktif) return true;
      return (
        data.lokasi && data.lokasi.trim() !== "" &&
        data.jamLayananOffline && data.jamLayananOffline.trim() !== ""
      );
    },
    {
      message: "Lokasi dan jam layanan wajib diisi jika layanan offline diaktifkan",
      path: ["lokasi"],
    }
  )
  .refine(
    (data) => {
      if (!data.onlineAktif) return true;
      return data.kontakPenanggungJawab && data.kontakPenanggungJawab.trim() !== "";
    },
    {
      message: "Kontak penanggung jawab wajib diisi jika layanan online diaktifkan",
      path: ["kontakPenanggungJawab"],
    }
  );

export type KonselingLayananInput = z.infer<typeof konselingLayananSchema>;

// ─────────────────────────────────────────────
// Jadwal Konseling
// ─────────────────────────────────────────────
export const jadwalKonselingSchema = z.object({
  tanggal: z
    .string()
    .min(1, "Tanggal wajib diisi")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)"),
  jam: z.string().min(1, "Jam wajib diisi").max(50, "Format jam terlalu panjang"),
  status: z.enum(["tersedia", "terisi"]).default("tersedia"),
});

export type JadwalKonselingInput = z.infer<typeof jadwalKonselingSchema>;

// ─────────────────────────────────────────────
// PMB (Pendaftaran Mahasiswa Baru)
// ─────────────────────────────────────────────
export const pmbInfoSchema = z.object({
  linkPendaftaran: z
    .string()
    .trim()
    .min(1, "Link pendaftaran wajib diisi")
    .url("Format URL tidak valid (cth: https://daftar.uwks.ac.id)")
    .refine((val) => /^https?:\/\//i.test(val), {
      message: "Link pendaftaran harus diawali http:// atau https://",
    }),
});

export type PmbInfoInput = z.infer<typeof pmbInfoSchema>;

export const pmbBrosurSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(1, "Judul brosur wajib diisi")
    .max(255, "Judul brosur maksimal 255 karakter"),
  prodiId: z.number().int().positive("Program studi tidak valid").nullable().optional(),
  fileUrl: z
    .string()
    .trim()
    .min(1, "File brosur wajib diunggah")
    .max(500)
    .refine((val) => val.startsWith("/") || /^https?:\/\//i.test(val), {
      message: "URL file brosur tidak valid",
    }),
});

export type PmbBrosurInput = z.infer<typeof pmbBrosurSchema>;

export const pmbBrosurReorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        order_index: z.number().int().min(0).optional(),
        orderIndex: z.number().int().min(0).optional(),
      })
    )
    .min(1),
});

export const pmbProdiLogoSchema = z.object({
  logoUrl: z
    .string()
    .trim()
    .min(1, "File logo wajib diunggah")
    .max(500)
    .refine((val) => val.startsWith("/") || /^https?:\/\//i.test(val), {
      message: "URL logo tidak valid",
    }),
});

export type PmbProdiLogoInput = z.infer<typeof pmbProdiLogoSchema>;

// ─────────────────────────────────────────────
// Fasilitas
// ─────────────────────────────────────────────
export const fasilitasSchema = z.object({
  namaRuangan: z
    .string()
    .trim()
    .min(1, "Nama ruangan wajib diisi")
    .max(100, "Nama ruangan maksimal 100 karakter"),
  fotoUrl: z
    .string()
    .trim()
    .min(1, "Foto ruangan wajib diunggah")
    .max(500)
    .refine((val) => val.startsWith("/") || /^https?:\/\//i.test(val), {
      message: "URL foto tidak valid",
    }),
});

export type FasilitasInput = z.infer<typeof fasilitasSchema>;

export const fasilitasReorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        order_index: z.number().int().min(0).optional(),
        orderIndex: z.number().int().min(0).optional(),
      })
    )
    .min(1),
});

// ─────────────────────────────────────────────
// Penelitian & Pengabdian — Pengabdian Media
// ─────────────────────────────────────────────
function isValidVideoProviderUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    if (!["http:", "https:"].includes(parsed.protocol)) return false;
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    return (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be" ||
      host === "vimeo.com" ||
      host === "player.vimeo.com"
    );
  } catch {
    return false;
  }
}

export const pengabdianMediaSchema = z
  .object({
    mediaType: z.enum(["foto", "video"], {
      error: "Jenis media harus 'foto' atau 'video'",
    }),
    fileUrl: optionalAssetUrlSchema("URL file tidak valid"),
    videoLink: z.string().trim().max(500).nullable().optional().or(z.literal("")),
    caption: z
      .string()
      .trim()
      .min(1, "Caption wajib diisi")
      .max(500, "Caption maksimal 500 karakter"),
    tanggalKegiatan: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)")
      .nullable()
      .optional()
      .or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    const hasFile = Boolean(data.fileUrl && data.fileUrl.trim() !== "");
    const hasVideoLink = Boolean(data.videoLink && data.videoLink.trim() !== "");

    if (data.mediaType === "foto") {
      if (!hasFile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Foto wajib diunggah",
          path: ["fileUrl"],
        });
      }
      if (hasVideoLink) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Link video harus kosong untuk jenis media foto",
          path: ["videoLink"],
        });
      }
    }

    if (data.mediaType === "video") {
      if (!hasFile && !hasVideoLink) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Unggah file video atau masukkan link YouTube/Vimeo",
          path: ["videoLink"],
        });
      }
      if (hasVideoLink && !isValidVideoProviderUrl(data.videoLink!.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Link video harus berupa URL YouTube atau Vimeo yang valid",
          path: ["videoLink"],
        });
      }
    }
  });

export type PengabdianMediaInput = z.infer<typeof pengabdianMediaSchema>;

// ─────────────────────────────────────────────
// Penelitian & Pengabdian — Jurnal & Seminar
// ─────────────────────────────────────────────
export const jurnalSeminarSchema = z.object({
  jenis: z.enum(JURNAL_SEMINAR_JENIS, {
    error: "Jenis harus salah satu dari: axial, melek_it, peniti_bangsa, seminar",
  }),
  nama: z
    .string()
    .trim()
    .min(1, "Nama edisi/penerbitan wajib diisi")
    .max(255, "Nama maksimal 255 karakter"),
  tanggalSubmit: z
    .string()
    .min(1, "Tanggal submit wajib diisi")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid (YYYY-MM-DD)"),
  penanggungJawab: z.string().trim().max(255).nullable().optional().or(z.literal("")),
  linkUrl: z
    .string()
    .trim()
    .url("Format URL tidak valid (cth: https://ojs.uwks.ac.id)")
    .max(500)
    .nullable()
    .optional()
    .or(z.literal("")),
  deskripsi: z.string().trim().nullable().optional().or(z.literal("")),
});

export type JurnalSeminarInput = z.infer<typeof jurnalSeminarSchema>;

// ─────────────────────────────────────────────
// Penjaminan Mutu
// ─────────────────────────────────────────────
export const penjaminanMutuUpdateSchema = z.object({
  narasi: z
    .string()
    .trim()
    .min(1, "Penjelasan singkat wajib diisi")
    .max(1500, "Penjelasan singkat maksimal 1500 karakter"),
  keteranganBerkas: z
    .string()
    .trim()
    .max(150, "Keterangan berkas maksimal 150 karakter")
    .nullable()
    .optional()
    .or(z.literal("")),
  fileUrl: optionalAssetUrlSchema("URL berkas tidak valid"),
});

export type PenjaminanMutuUpdateInput = z.infer<typeof penjaminanMutuUpdateSchema>;

// ─────────────────────────────────────────────
// Alumni — Prominent Alumni
// ─────────────────────────────────────────────
export const prominentAlumniSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(1, "Nama alumni wajib diisi")
    .max(150, "Nama alumni maksimal 150 karakter"),
  fotoUrl: optionalAssetUrlSchema("URL foto tidak valid"),
  caption: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => (typeof val === "string" ? val.trim() : ""))
    .refine(
      (val) => val.length <= 1000,
      "Caption maksimal 1000 karakter"
    )
    .transform((val) => (val === "" ? null : val)),
  tahunLulus: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === null || val === undefined || val === "") return null;
      const num = typeof val === "number" ? val : Number(String(val).trim());
      return num;
    })
    .refine(
      (val) => val === null || (Number.isInteger(val) && !Number.isNaN(val)),
      "Tahun lulus harus bilangan bulat"
    )
    .refine(
      (val) => val === null || val >= 1981,
      "Tahun lulus minimal 1981"
    )
    .refine(
      (val) => val === null || val <= new Date().getFullYear(),
      `Tahun lulus maksimal ${new Date().getFullYear()}`
    ),
  tempatBekerja: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => (typeof val === "string" ? val.trim() : ""))
    .refine(
      (val) => val.length <= 150,
      "Tempat bekerja maksimal 150 karakter"
    )
    .transform((val) => (val === "" ? null : val)),
});

export type ProminentAlumniInput = z.infer<typeof prominentAlumniSchema>;

// ─────────────────────────────────────────────
// Alumni — Tracer Study
// ─────────────────────────────────────────────
function isValidHttpUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getTodayDateStringJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const tracerStudyStatistikItemSchema = z.object({
  prodi_id: z
    .number({ error: "ID program studi harus berupa angka" })
    .int("ID program studi tidak valid")
    .positive("ID program studi tidak valid"),
  jumlah_pengisi: z
    .number({ error: "Jumlah pengisi harus berupa angka" })
    .int("Jumlah pengisi harus bilangan bulat")
    .min(0, "Jumlah pengisi minimal 0")
    .max(100000, "Jumlah pengisi maksimal 100.000"),
});

export const tracerStudySchema = z.object({
  link_pengisian: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => (typeof val === "string" ? val.trim() : ""))
    .refine(
      (val) => val === "" || isValidHttpUrl(val),
      "Link pengisian harus berupa URL valid berawalan http:// atau https://"
    )
    .transform((val) => (val === "" ? null : val)),
  data_per_tanggal: z
    .union([z.string(), z.null(), z.undefined()])
    .transform((val) => (typeof val === "string" ? val.trim() : ""))
    .refine((val) => {
      if (val === "") return true;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(val)) return false;
      const [y, m, d] = val.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
      );
    }, "Data per tanggal harus berupa tanggal yang valid")
    .refine((val) => {
      if (val === "") return true;
      return val <= getTodayDateStringJakarta();
    }, "Data per tanggal tidak boleh di masa depan")
    .transform((val) => (val === "" ? null : val)),
  statistik: z.array(tracerStudyStatistikItemSchema),
});

export type TracerStudyInput = z.infer<typeof tracerStudySchema>;

export const tracerAlumniSchema = tracerStudySchema;
export type TracerAlumniInput = TracerStudyInput;

export const karirLayananSchema = konselingLayananSchema;
export type KarirLayananInput = KonselingLayananInput;

export const jadwalKarirSchema = jadwalKonselingSchema;
export type JadwalKarirInput = JadwalKonselingInput;

// ─────────────────────────────────────────────
// Informasi — Lowongan Pekerjaan
// ─────────────────────────────────────────────
export const lowonganPekerjaanSchema = z.object({
  judul: z
    .string()
    .trim()
    .min(1, "Judul lowongan wajib diisi")
    .max(500, "Judul lowongan maksimal 500 karakter"),
  perusahaan: z
    .string()
    .trim()
    .max(255, "Nama perusahaan maksimal 255 karakter")
    .optional()
    .or(z.literal("")),
  deskripsi: z
    .string()
    .trim()
    .min(1, "Penjelasan singkat lowongan wajib diisi"),
  linkPengajuan: z
    .string()
    .trim()
    .min(1, "Link pengajuan lowongan wajib diisi")
    .refine(
      (val) => isValidHttpUrl(val),
      "Link pengajuan harus berupa URL valid berawalan http:// atau https://"
    ),
  deadline: z
    .string()
    .trim()
    .min(1, "Deadline pengajuan wajib diisi")
    .refine(
      (val) => /^\d{4}-\d{2}-\d{2}$/.test(val),
      "Format tanggal deadline tidak valid"
    ),
  gambarUrl: optionalAssetUrlSchema("URL gambar lowongan tidak valid"),
});

export type LowonganPekerjaanInput = z.infer<typeof lowonganPekerjaanSchema>;
