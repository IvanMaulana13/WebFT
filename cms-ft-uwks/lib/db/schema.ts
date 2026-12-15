import {
  mysqlTable,
  mysqlEnum,
  varchar,
  text,
  int,
  boolean,
  timestamp,
  datetime,
  date,
} from "drizzle-orm/mysql-core";

// ─────────────────────────────────────────────
// 1. users
// ─────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["super_admin", "admin"]).notNull().default("admin"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// ─────────────────────────────────────────────
// 2. berita
// ─────────────────────────────────────────────
export const berita = mysqlTable("berita", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  content: text("content").notNull(),
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  category: mysqlEnum("category", ["berita", "kegiatan", "beasiswa"])
    .notNull()
    .default("berita"),
  status: mysqlEnum("status", ["draft", "published", "archived"])
    .notNull()
    .default("draft"),
  publishedAt: datetime("published_at"),
  createdBy: int("created_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Berita = typeof berita.$inferSelect;
export type NewBerita = typeof berita.$inferInsert;

// ─────────────────────────────────────────────
// 4. prestasi
// ─────────────────────────────────────────────
export const prestasi = mysqlTable("prestasi", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 500 }).notNull(),
  achieverName: varchar("achiever_name", { length: 255 }).notNull(),
  level: mysqlEnum("level", [
    "kabupaten",
    "provinsi",
    "nasional",
    "internasional",
  ]).notNull(),
  year: int("year").notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Prestasi = typeof prestasi.$inferSelect;
export type NewPrestasi = typeof prestasi.$inferInsert;

// ─────────────────────────────────────────────
// 5. kemitraan
// ─────────────────────────────────────────────
export const kemitraan = mysqlTable("kemitraan", {
  id: int("id").primaryKey().autoincrement(),
  partnerName: varchar("partner_name", { length: 255 }).notNull(),
  kategoriMitra: mysqlEnum("kategori_mitra", ["universitas", "lembaga"])
    .notNull()
    .default("universitas"),
  logoUrl: varchar("logo_url", { length: 500 }),
  partnershipType: varchar("partnership_type", { length: 100 }),
  mouDate: date("mou_date"),
  description: text("description"),
  websiteUrl: varchar("website_url", { length: 500 }),
  orderIndex: int("order_index").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Kemitraan = typeof kemitraan.$inferSelect;
export type NewKemitraan = typeof kemitraan.$inferInsert;

// ─────────────────────────────────────────────
// 6. dosen
// ─────────────────────────────────────────────
export const dosen = mysqlTable("dosen", {
  id: int("id").primaryKey().autoincrement(),
  photoUrl: varchar("photo_url", { length: 500 }),
  nik: varchar("nik", { length: 30 }).notNull().unique(),
  kodeDosen: varchar("kode_dosen", { length: 20 }).notNull().unique(),
  nidn: varchar("nidn", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  prodi: varchar("prodi", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Dosen = typeof dosen.$inferSelect;
export type NewDosen = typeof dosen.$inferInsert;

// ─────────────────────────────────────────────
// 7. tenaga_pendidikan
// ─────────────────────────────────────────────
export const tenagaPendidikan = mysqlTable("tenaga_pendidikan", {
  id: int("id").primaryKey().autoincrement(),
  photoUrl: varchar("photo_url", { length: 500 }),
  nuptk: varchar("nuptk", { length: 20 }).unique(),
  name: varchar("name", { length: 255 }).notNull(),
  jabatan: varchar("jabatan", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type TenagaPendidikan = typeof tenagaPendidikan.$inferSelect;
export type NewTenagaPendidikan = typeof tenagaPendidikan.$inferInsert;

// ─────────────────────────────────────────────
// 8. pimpinan_fakultas
// ─────────────────────────────────────────────
export const pimpinanFakultas = mysqlTable("pimpinan_fakultas", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  photoUrl: varchar("photo_url", { length: 500 }),
  jabatan: varchar("jabatan", { length: 255 }).notNull(),
  periodeMulai: date("periode_mulai"),
  periodeSelesai: date("periode_selesai"),
  /** Sambutan khusus untuk jabatan Dekan */
  sambutan: text("sambutan"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type PimpinanFakultas = typeof pimpinanFakultas.$inferSelect;
export type NewPimpinanFakultas = typeof pimpinanFakultas.$inferInsert;

// ─────────────────────────────────────────────
// 9. struktur_organisasi
// Single-record table: selalu UPDATE baris yang sama, bukan INSERT baru.
// Seed awal: 1 baris dengan id = 1 (image_url boleh null/placeholder).
// ─────────────────────────────────────────────
export const strukturOrganisasi = mysqlTable("struktur_organisasi", {
  id: int("id").primaryKey().autoincrement(),
  imageUrl: varchar("image_url", { length: 500 }),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type StrukturOrganisasi = typeof strukturOrganisasi.$inferSelect;
export type NewStrukturOrganisasi = typeof strukturOrganisasi.$inferInsert;

// ─────────────────────────────────────────────
// 10. site_settings
// Single-record table: selalu UPDATE baris yang sama, bukan INSERT baru.
// Seed awal: 1 baris dengan id = 1 (semua value null/kosong).
// ─────────────────────────────────────────────
export const siteSettings = mysqlTable("site_settings", {
  id: int("id").primaryKey().autoincrement(),
  /** URL file video hero (mp4/webm), diisi otomatis dari upload */
  heroVideoUrl: varchar("hero_video_url", { length: 500 }),
  /** URL gambar fallback/poster saat video belum termuat */
  heroPosterUrl: varchar("hero_poster_url", { length: 500 }),
  /** Nomor WhatsApp format internasional tanpa "+", contoh: 6281234567890 */
  waNumber: varchar("wa_number", { length: 20 }),
  /** Pesan default saat tombol WA diklik */
  waDefaultMessage: text("wa_default_message"),
  socialInstagram: varchar("social_instagram", { length: 500 }),
  socialFacebook: varchar("social_facebook", { length: 500 }),
  socialYoutube: varchar("social_youtube", { length: 500 }),
  socialTwitter: varchar("social_twitter", { length: 500 }),
  socialLinkedin: varchar("social_linkedin", { length: 500 }),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type SiteSettings = typeof siteSettings.$inferSelect;
export type NewSiteSettings = typeof siteSettings.$inferInsert;

// ─────────────────────────────────────────────
// 11. activity_logs
// ─────────────────────────────────────────────
export const activityLogs = mysqlTable("activity_logs", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 50 }).notNull(), // 'create' | 'update' | 'delete'
  module: varchar("module", { length: 100 }).notNull(), // 'berita' | 'dosen' | ...
  recordId: int("record_id"),
  detail: text("detail"), // JSON string atau deskripsi bebas
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type NewActivityLog = typeof activityLogs.$inferInsert;

// ─────────────────────────────────────────────
// 12. visitor_logs
// Anonymous visitor tracking — tidak menyimpan data pribadi.
// visitor_id = UUID dari cookie 'visitor_id' yang di-set client-side.
// ─────────────────────────────────────────────
export const visitorLogs = mysqlTable("visitor_logs", {
  id: int("id").primaryKey().autoincrement(),
  /** UUID v4 dari cookie 'visitor_id' — tidak ada data pribadi */
  visitorId: varchar("visitor_id", { length: 36 }).notNull(),
  /** Path halaman yang dikunjungi, contoh: "/" atau "/berita/judul-berita" */
  path: varchar("path", { length: 500 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type VisitorLog = typeof visitorLogs.$inferSelect;
export type NewVisitorLog = typeof visitorLogs.$inferInsert;

// ─────────────────────────────────────────────
// 13. program_studi
// Master data program studi — direferensikan oleh jadwal_kuliah & akreditasi.
// ─────────────────────────────────────────────
export const programStudi = mysqlTable("program_studi", {
  id: int("id").primaryKey().autoincrement(),
  nama: varchar("nama", { length: 255 }).notNull(),
  kode: varchar("kode", { length: 20 }).notNull().unique(),
  logoUrl: varchar("logo_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ProgramStudi = typeof programStudi.$inferSelect;
export type NewProgramStudi = typeof programStudi.$inferInsert;

// ─────────────────────────────────────────────
// 14. kalender_akademik
// Single-record: selalu UPDATE baris yang sama (id = 1).
// Seed awal: 1 baris dengan file_url = null.
// ─────────────────────────────────────────────
export const kalenderAkademik = mysqlTable("kalender_akademik", {
  id: int("id").primaryKey().autoincrement(),
  fileUrl: varchar("file_url", { length: 500 }),
  tahunAjaran: varchar("tahun_ajaran", { length: 20 }),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type KalenderAkademik = typeof kalenderAkademik.$inferSelect;
export type NewKalenderAkademik = typeof kalenderAkademik.$inferInsert;

// ─────────────────────────────────────────────
// 15. pedoman_akademik
// Single-record: selalu UPDATE baris yang sama (id = 1).
// Seed awal: 1 baris dengan file_url = null.
// ─────────────────────────────────────────────
export const pedomanAkademik = mysqlTable("pedoman_akademik", {
  id: int("id").primaryKey().autoincrement(),
  fileUrl: varchar("file_url", { length: 500 }),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PedomanAkademik = typeof pedomanAkademik.$inferSelect;
export type NewPedomanAkademik = typeof pedomanAkademik.$inferInsert;

// ─────────────────────────────────────────────
// 16. jadwal_kuliah
// CRUD biasa: satu prodi bisa punya banyak jadwal (beda semester/tahun).
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const jadwalKuliah = mysqlTable("jadwal_kuliah", {
  id: int("id").primaryKey().autoincrement(),
  prodiId: int("prodi_id")
    .notNull()
    .references(() => programStudi.id, { onDelete: "restrict" }),
  fileUrl: varchar("file_url", { length: 500 }).notNull(),
  semester: mysqlEnum("semester", ["ganjil", "genap"]).notNull(),
  tahunAjaran: varchar("tahun_ajaran", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type JadwalKuliah = typeof jadwalKuliah.$inferSelect;
export type NewJadwalKuliah = typeof jadwalKuliah.$inferInsert;

// ─────────────────────────────────────────────
// 17. akreditasi
// CRUD: satu prodi bisa punya 1 atau lebih data akreditasi.
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const akreditasi = mysqlTable("akreditasi", {
  id: int("id").primaryKey().autoincrement(),
  /** NULL berarti akreditasi tingkat Universitas; jika terisi berarti tingkat Program Studi */
  prodiId: int("prodi_id")
    .references(() => programStudi.id, { onDelete: "restrict" }),
  /** Peringkat fleksibel (text) agar tidak perlu ubah enum saat BAN-PT ubah istilah */
  peringkat: varchar("peringkat", { length: 100 }).notNull(),
  noSk: varchar("no_sk", { length: 255 }).notNull(),
  tanggalBerlaku: date("tanggal_berlaku").notNull(),
  fileSertifikat: varchar("file_sertifikat", { length: 500 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Akreditasi = typeof akreditasi.$inferSelect;
export type NewAkreditasi = typeof akreditasi.$inferInsert;

// ─────────────────────────────────────────────
// 18. prosedur_akademik
// CRUD SOP/prosedur akademik: bisa berupa file upload atau link eksternal.
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const prosedurAkademik = mysqlTable("prosedur_akademik", {
  id: int("id").primaryKey().autoincrement(),
  judulSop: varchar("judul_sop", { length: 500 }).notNull(),
  narasi: text("narasi").notNull(),
  fileUrl: varchar("file_url", { length: 500 }),
  linkUrl: varchar("link_url", { length: 500 }),
  penanggungJawab: varchar("penanggung_jawab", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type ProsedurAkademik = typeof prosedurAkademik.$inferSelect;
export type NewProsedurAkademik = typeof prosedurAkademik.$inferInsert;

// ─────────────────────────────────────────────
// 19. ormawa
// Organisasi Kemahasiswaan — soft delete.
// ─────────────────────────────────────────────
export const ormawa = mysqlTable("ormawa", {
  id: int("id").primaryKey().autoincrement(),
  nama: varchar("nama", { length: 255 }).notNull(),
  logoUrl: varchar("logo_url", { length: 500 }),
  deskripsi: text("deskripsi").notNull(),
  websiteUrl: varchar("website_url", { length: 500 }),
  instagramUrl: varchar("instagram_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Ormawa = typeof ormawa.$inferSelect;
export type NewOrmawa = typeof ormawa.$inferInsert;

// ─────────────────────────────────────────────
// 20. lomba
// Informasi lomba mahasiswa — soft delete.
// Status "dibuka"/"ditutup" dihitung runtime (tanggal_selesai >= NOW), BUKAN kolom tersimpan.
// ─────────────────────────────────────────────
export const lomba = mysqlTable("lomba", {
  id: int("id").primaryKey().autoincrement(),
  namaLomba: varchar("nama_lomba", { length: 500 }).notNull(),
  tingkat: mysqlEnum("tingkat", ["nasional", "internasional"]).notNull(),
  tanggalMulaiPendaftaran: date("tanggal_mulai_pendaftaran").notNull(),
  tanggalSelesaiPendaftaran: date("tanggal_selesai_pendaftaran").notNull(),
  linkPendaftaran: varchar("link_pendaftaran", { length: 500 }).notNull(),
  posterUrl: text("poster_url"),
  deskripsi: text("deskripsi").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Lomba = typeof lomba.$inferSelect;
export type NewLomba = typeof lomba.$inferInsert;

// ─────────────────────────────────────────────
// 21. konseling_layanan
// Single-record table — info layanan konseling mahasiswa.
// Seed: 1 baris id=1, semua nullable/false siap diisi admin.
// ─────────────────────────────────────────────
export const konselingLayanan = mysqlTable("konseling_layanan", {
  id: int("id").primaryKey().autoincrement(),
  narasi: text("narasi"),
  offlineAktif: boolean("offline_aktif").notNull().default(false),
  lokasi: text("lokasi"),
  jamLayananOffline: varchar("jam_layanan_offline", { length: 255 }),
  onlineAktif: boolean("online_aktif").notNull().default(false),
  kontakPenanggungJawab: varchar("kontak_penanggung_jawab", { length: 255 }),
  updatedBy: int("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type KonselingLayanan = typeof konselingLayanan.$inferSelect;
export type NewKonselingLayanan = typeof konselingLayanan.$inferInsert;

// ─────────────────────────────────────────────
// 22. jadwal_konseling
// Slot jadwal konseling online — soft delete.
// ─────────────────────────────────────────────
export const jadwalKonseling = mysqlTable("jadwal_konseling", {
  id: int("id").primaryKey().autoincrement(),
  tanggal: date("tanggal").notNull(),
  jam: varchar("jam", { length: 50 }).notNull(),
  status: mysqlEnum("status", ["tersedia", "terisi"]).notNull().default("tersedia"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type JadwalKonseling = typeof jadwalKonseling.$inferSelect;
export type NewJadwalKonseling = typeof jadwalKonseling.$inferInsert;

// ─────────────────────────────────────────────
// 23. pmb_info
// Single-record: selalu UPDATE baris yang sama (id = 1).
// Seed awal: 1 baris dengan link_pendaftaran = "https://daftar.uwks.ac.id".
// ─────────────────────────────────────────────
export const pmbInfo = mysqlTable("pmb_info", {
  id: int("id").primaryKey().autoincrement(),
  linkPendaftaran: text("link_pendaftaran").notNull(),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PmbInfo = typeof pmbInfo.$inferSelect;
export type NewPmbInfo = typeof pmbInfo.$inferInsert;

// ─────────────────────────────────────────────
// 24. pmb_brosur
// CRUD brosur PMB (bisa spesifik prodi atau umum jika prodi_id NULL).
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const pmbBrosur = mysqlTable("pmb_brosur", {
  id: int("id").primaryKey().autoincrement(),
  judul: text("judul").notNull(),
  prodiId: int("prodi_id").references(() => programStudi.id, {
    onDelete: "set null",
  }),
  fileUrl: text("file_url").notNull(),
  orderIndex: int("order_index").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type PmbBrosur = typeof pmbBrosur.$inferSelect;
export type NewPmbBrosur = typeof pmbBrosur.$inferInsert;

// ─────────────────────────────────────────────
// 25. fasilitas
// CRUD fasilitas ruangan beserta foto dan order_index.
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const fasilitas = mysqlTable("fasilitas", {
  id: int("id").primaryKey().autoincrement(),
  namaRuangan: text("nama_ruangan").notNull(),
  fotoUrl: text("foto_url").notNull(),
  orderIndex: int("order_index").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type Fasilitas = typeof fasilitas.$inferSelect;
export type NewFasilitas = typeof fasilitas.$inferInsert;

// ─────────────────────────────────────────────
// 26. pengabdian_media
// Dokumentasi foto/video kegiatan Pengabdian kepada Masyarakat.
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const pengabdianMedia = mysqlTable("pengabdian_media", {
  id: int("id").primaryKey().autoincrement(),
  mediaType: mysqlEnum("media_type", ["foto", "video"]).notNull(),
  fileUrl: text("file_url"),
  videoLink: text("video_link"),
  caption: text("caption").notNull(),
  tanggalKegiatan: date("tanggal_kegiatan"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type PengabdianMedia = typeof pengabdianMedia.$inferSelect;
export type NewPengabdianMedia = typeof pengabdianMedia.$inferInsert;

// ─────────────────────────────────────────────
// 27. jurnal_seminar
// Pengelola Jurnal dan Seminar Ilmiah.
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const jurnalSeminar = mysqlTable("jurnal_seminar", {
  id: int("id").primaryKey().autoincrement(),
  jenis: mysqlEnum("jenis", [
    "axial",
    "melek_it",
    "peniti_bangsa",
    "seminar",
  ]).notNull(),
  nama: text("nama").notNull(),
  tanggalSubmit: date("tanggal_submit").notNull(),
  penanggungJawab: text("penanggung_jawab"),
  linkUrl: text("link_url"),
  deskripsi: text("deskripsi"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type JurnalSeminar = typeof jurnalSeminar.$inferSelect;
export type NewJurnalSeminar = typeof jurnalSeminar.$inferInsert;

// ─────────────────────────────────────────────
// 28. penjaminan_mutu_dokumen
// 6 dokumen standar penjaminan mutu (1 baris per slug, update in-place).
// ─────────────────────────────────────────────
export const penjaminanMutuDokumen = mysqlTable("penjaminan_mutu_dokumen", {
  id: int("id").primaryKey().autoincrement(),
  slug: mysqlEnum("slug", [
    "evaluasi-pembelajaran",
    "spmi",
    "audit-mutu",
    "rtl",
    "rtm",
    "kepuasan-layanan",
  ])
    .notNull()
    .unique(),
  narasi: text("narasi").notNull(),
  fileUrl: text("file_url"),
  keteranganBerkas: text("keterangan_berkas"),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type PenjaminanMutuDokumen = typeof penjaminanMutuDokumen.$inferSelect;
export type NewPenjaminanMutuDokumen = typeof penjaminanMutuDokumen.$inferInsert;

// ─────────────────────────────────────────────
// 29. prominent_alumni
// Data alumni terkemuka Fakultas Teknik UWKS.
// Soft delete dengan deleted_at.
// ─────────────────────────────────────────────
export const prominentAlumni = mysqlTable("prominent_alumni", {
  id: int("id").primaryKey().autoincrement(),
  nama: text("nama").notNull(),
  fotoUrl: text("foto_url"),
  caption: text("caption"),
  tahunLulus: int("tahun_lulus"),
  tempatBekerja: text("tempat_bekerja"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type ProminentAlumni = typeof prominentAlumni.$inferSelect;
export type NewProminentAlumni = typeof prominentAlumni.$inferInsert;

// ─────────────────────────────────────────────
// 30. tracer_study (single-record)
// Menyimpan link pengisian dan tanggal rekap tracer study.
// ─────────────────────────────────────────────
export const tracerStudy = mysqlTable("tracer_study", {
  id: int("id").primaryKey().autoincrement(),
  linkPengisian: text("link_pengisian"),
  dataPerTanggal: date("data_per_tanggal"),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TracerStudy = typeof tracerStudy.$inferSelect;
export type NewTracerStudy = typeof tracerStudy.$inferInsert;

// ─────────────────────────────────────────────
// 31. tracer_study_statistik
// Jumlah alumni pengisi tracer study per program studi.
// ─────────────────────────────────────────────
export const tracerStudyStatistik = mysqlTable("tracer_study_statistik", {
  id: int("id").primaryKey().autoincrement(),
  prodiId: int("prodi_id")
    .notNull()
    .unique()
    .references(() => programStudi.id, { onDelete: "cascade" }),
  jumlahPengisi: int("jumlah_pengisi").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TracerStudyStatistik = typeof tracerStudyStatistik.$inferSelect;
export type NewTracerStudyStatistik = typeof tracerStudyStatistik.$inferInsert;

// ─────────────────────────────────────────────
// 32. tracer_alumni (single-record)
// Menyimpan link pengisian dan tanggal rekap tracer alumni.
// ─────────────────────────────────────────────
export const tracerAlumni = mysqlTable("tracer_alumni", {
  id: int("id").primaryKey().autoincrement(),
  linkPengisian: text("link_pengisian"),
  dataPerTanggal: date("data_per_tanggal"),
  updatedBy: int("updated_by").references(() => users.id, {
    onDelete: "set null",
  }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TracerAlumni = typeof tracerAlumni.$inferSelect;
export type NewTracerAlumni = typeof tracerAlumni.$inferInsert;

// ─────────────────────────────────────────────
// 33. tracer_alumni_statistik
// Jumlah alumni pengisi tracer alumni per program studi.
// ─────────────────────────────────────────────
export const tracerAlumniStatistik = mysqlTable("tracer_alumni_statistik", {
  id: int("id").primaryKey().autoincrement(),
  prodiId: int("prodi_id")
    .notNull()
    .unique()
    .references(() => programStudi.id, { onDelete: "cascade" }),
  jumlahPengisi: int("jumlah_pengisi").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type TracerAlumniStatistik = typeof tracerAlumniStatistik.$inferSelect;
export type NewTracerAlumniStatistik = typeof tracerAlumniStatistik.$inferInsert;

// ─────────────────────────────────────────────
// 34. karir_layanan (single-record)
// Info layanan konsultasi pengembangan karir mahasiswa & alumni.
// ─────────────────────────────────────────────
export const karirLayanan = mysqlTable("karir_layanan", {
  id: int("id").primaryKey().autoincrement(),
  narasi: text("narasi"),
  offlineAktif: boolean("offline_aktif").notNull().default(true),
  lokasi: text("lokasi"),
  jamLayananOffline: varchar("jam_layanan_offline", { length: 255 }),
  onlineAktif: boolean("online_aktif").notNull().default(false),
  kontakPenanggungJawab: varchar("kontak_penanggung_jawab", { length: 255 }),
  updatedBy: int("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type KarirLayanan = typeof karirLayanan.$inferSelect;
export type NewKarirLayanan = typeof karirLayanan.$inferInsert;

// ─────────────────────────────────────────────
// 35. jadwal_karir
// Slot jadwal konsultasi karir online — soft delete.
// ─────────────────────────────────────────────
export const jadwalKarir = mysqlTable("jadwal_karir", {
  id: int("id").primaryKey().autoincrement(),
  tanggal: date("tanggal").notNull(),
  jam: varchar("jam", { length: 50 }).notNull(),
  status: mysqlEnum("status", ["tersedia", "terisi"]).notNull().default("tersedia"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type JadwalKarir = typeof jadwalKarir.$inferSelect;
export type NewJadwalKarir = typeof jadwalKarir.$inferInsert;

// ─────────────────────────────────────────────
// 36. lowongan_pekerjaan
// Informasi lowongan pekerjaan — soft delete.
// Status "dibuka"/"ditutup" dihitung runtime (deadline >= hari ini).
// ─────────────────────────────────────────────
export const lowonganPekerjaan = mysqlTable("lowongan_pekerjaan", {
  id: int("id").primaryKey().autoincrement(),
  judul: varchar("judul", { length: 500 }).notNull(),
  perusahaan: varchar("perusahaan", { length: 255 }),
  deskripsi: text("deskripsi").notNull(),
  linkPengajuan: varchar("link_pengajuan", { length: 500 }).notNull(),
  deadline: date("deadline").notNull(),
  gambarUrl: text("gambar_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  deletedAt: datetime("deleted_at"),
});

export type LowonganPekerjaan = typeof lowonganPekerjaan.$inferSelect;
export type NewLowonganPekerjaan = typeof lowonganPekerjaan.$inferInsert;
