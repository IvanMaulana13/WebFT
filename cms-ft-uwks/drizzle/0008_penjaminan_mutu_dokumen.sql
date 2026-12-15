-- Migration: Tabel penjaminan_mutu_dokumen + seed 6 baris awal

CREATE TABLE IF NOT EXISTS `penjaminan_mutu_dokumen` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `slug` ENUM('evaluasi-pembelajaran', 'spmi', 'audit-mutu', 'rtl', 'rtm', 'kepuasan-layanan') NOT NULL,
  `narasi` TEXT NOT NULL,
  `file_url` TEXT DEFAULT NULL,
  `keterangan_berkas` TEXT DEFAULT NULL,
  `updated_by` INT DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `penjaminan_mutu_dokumen_slug_unique` (`slug`),
  CONSTRAINT `fk_penjaminan_mutu_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `penjaminan_mutu_dokumen` (`slug`, `narasi`, `file_url`, `keterangan_berkas`)
VALUES
  ('evaluasi-pembelajaran', 'Evaluasi Pembelajaran merupakan proses penilaian terhadap pelaksanaan kegiatan belajar mengajar di Fakultas Teknik, mencakup kesesuaian proses perkuliahan, capaian pembelajaran, dan kualitas layanan pengajaran. Hasil evaluasi menjadi dasar perbaikan mutu pembelajaran secara berkelanjutan.', NULL, NULL),
  ('spmi', 'Sistem Penjaminan Mutu Internal (SPMI) adalah rangkaian kegiatan sistematis yang dijalankan secara mandiri oleh perguruan tinggi untuk mengendalikan dan meningkatkan mutu penyelenggaraan pendidikan secara berencana dan berkelanjutan. Dokumen SPMI menjadi acuan pelaksanaan penjaminan mutu di Fakultas Teknik.', NULL, NULL),
  ('audit-mutu', 'Audit Mutu Internal (AMI) adalah pemeriksaan sistematis dan independen untuk memastikan pelaksanaan kegiatan di Fakultas Teknik sesuai dengan standar mutu yang telah ditetapkan. Hasil audit digunakan sebagai bahan perbaikan dan peningkatan mutu.', NULL, NULL),
  ('rtl', 'Rencana Tindak Lanjut (RTL) memuat langkah-langkah perbaikan atas temuan hasil audit dan evaluasi mutu, lengkap dengan penanggung jawab dan target waktu penyelesaiannya.', NULL, NULL),
  ('rtm', 'Rapat Tinjauan Manajemen (RTM) adalah forum pimpinan untuk meninjau pelaksanaan sistem penjaminan mutu, hasil audit, dan tindak lanjutnya, serta menetapkan keputusan untuk peningkatan mutu fakultas.', NULL, NULL),
  ('kepuasan-layanan', 'Survei kepuasan layanan mengukur tingkat kepuasan mahasiswa, dosen, tenaga kependidikan, dan pemangku kepentingan terhadap layanan Fakultas Teknik. Hasilnya menjadi bahan perbaikan kualitas layanan secara berkelanjutan.', NULL, NULL)
ON DUPLICATE KEY UPDATE `slug` = VALUES(`slug`);
