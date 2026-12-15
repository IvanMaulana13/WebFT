-- Migration: Tabel pengabdian_media dan jurnal_seminar

CREATE TABLE IF NOT EXISTS `pengabdian_media` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `media_type` ENUM('foto', 'video') NOT NULL,
  `file_url` TEXT DEFAULT NULL,
  `video_link` TEXT DEFAULT NULL,
  `caption` TEXT NOT NULL,
  `tanggal_kegiatan` DATE DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `jurnal_seminar` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `jenis` ENUM('axial', 'melek_it', 'peniti_bangsa', 'seminar') NOT NULL,
  `nama` TEXT NOT NULL,
  `tanggal_submit` DATE NOT NULL,
  `penanggung_jawab` TEXT DEFAULT NULL,
  `link_url` TEXT DEFAULT NULL,
  `deskripsi` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
