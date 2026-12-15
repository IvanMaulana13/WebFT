-- Migration: Create lowongan_pekerjaan table
CREATE TABLE IF NOT EXISTS `lowongan_pekerjaan` (
  `id` int NOT NULL AUTO_INCREMENT,
  `judul` varchar(500) NOT NULL,
  `perusahaan` varchar(255) NULL,
  `deskripsi` text NOT NULL,
  `link_pengajuan` varchar(500) NOT NULL,
  `deadline` date NOT NULL,
  `gambar_url` text NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime NULL,
  PRIMARY KEY (`id`)
);
