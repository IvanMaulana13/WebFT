-- Migration: Create tracer_alumni and tracer_alumni_statistik tables
CREATE TABLE IF NOT EXISTS `tracer_alumni` (
  `id` int NOT NULL AUTO_INCREMENT,
  `link_pengisian` text NULL,
  `data_per_tanggal` date NULL,
  `updated_by` int NULL,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_tracer_alumni_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS `tracer_alumni_statistik` (
  `id` int NOT NULL AUTO_INCREMENT,
  `prodi_id` int NOT NULL,
  `jumlah_pengisi` int NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tracer_alumni_statistik_prodi_id` (`prodi_id`),
  CONSTRAINT `chk_tracer_alumni_jumlah_non_negative` CHECK (`jumlah_pengisi` >= 0),
  CONSTRAINT `fk_tracer_alumni_statistik_prodi` FOREIGN KEY (`prodi_id`) REFERENCES `program_studi` (`id`) ON DELETE CASCADE
);

-- Seed 1 empty row in tracer_alumni if empty
INSERT INTO `tracer_alumni` (`link_pengisian`, `data_per_tanggal`, `updated_by`)
SELECT NULL, NULL, NULL
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tracer_alumni`);

-- Seed 1 row (jumlah_pengisi = 0) for each existing program_studi
INSERT IGNORE INTO `tracer_alumni_statistik` (`prodi_id`, `jumlah_pengisi`)
SELECT `id`, 0 FROM `program_studi`;
