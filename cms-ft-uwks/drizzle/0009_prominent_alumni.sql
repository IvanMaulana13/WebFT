-- Migration: Tabel prominent_alumni

CREATE TABLE IF NOT EXISTS `prominent_alumni` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `nama` TEXT NOT NULL,
  `foto_url` TEXT DEFAULT NULL,
  `tahun_lulus` INT NOT NULL,
  `tempat_bekerja` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
