-- Migration: Create karir_layanan and jadwal_karir tables
CREATE TABLE IF NOT EXISTS `karir_layanan` (
  `id` int NOT NULL AUTO_INCREMENT,
  `narasi` text NULL,
  `offline_aktif` boolean NOT NULL DEFAULT true,
  `lokasi` text NULL,
  `jam_layanan_offline` varchar(255) NULL,
  `online_aktif` boolean NOT NULL DEFAULT false,
  `kontak_penanggung_jawab` varchar(255) NULL,
  `updated_by` int NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_karir_layanan_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS `jadwal_karir` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tanggal` date NOT NULL,
  `jam` varchar(50) NOT NULL,
  `status` enum('tersedia','terisi') NOT NULL DEFAULT 'tersedia',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime NULL,
  PRIMARY KEY (`id`)
);

-- Seed 1 default row in karir_layanan with offline room location
INSERT INTO `karir_layanan` (`id`, `narasi`, `offline_aktif`, `lokasi`, `jam_layanan_offline`, `online_aktif`, `kontak_penanggung_jawab`)
SELECT 1, NULL, true, 'Ruangan Pengembangan Karir, Alumni dan Sertifikasi Profesi Gedung G Lantai 2', NULL, false, NULL
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `karir_layanan` WHERE `id` = 1);
