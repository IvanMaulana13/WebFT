-- Migration: PMB Module (pmb_info, pmb_brosur, program_studi.logo_url)

-- 1. Tabel pmb_info (single-record)
CREATE TABLE IF NOT EXISTS `pmb_info` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `link_pendaftaran` TEXT NOT NULL,
  `updated_by` INT DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_pmb_info_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed 1 baris awal pmb_info
INSERT INTO `pmb_info` (`id`, `link_pendaftaran`, `updated_by`)
VALUES (1, 'https://daftar.uwks.ac.id', NULL)
ON DUPLICATE KEY UPDATE `id` = 1;

-- 2. Tabel pmb_brosur
CREATE TABLE IF NOT EXISTS `pmb_brosur` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `judul` TEXT NOT NULL,
  `prodi_id` INT DEFAULT NULL,
  `file_url` TEXT NOT NULL,
  `order_index` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` DATETIME DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pmb_brosur_prodi_id_idx` (`prodi_id`),
  CONSTRAINT `fk_pmb_brosur_prodi` FOREIGN KEY (`prodi_id`) REFERENCES `program_studi` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tambah kolom logo_url (nullable) ke program_studi
ALTER TABLE `program_studi`
  ADD COLUMN `logo_url` VARCHAR(500) DEFAULT NULL AFTER `kode`;
