-- Migration: Add caption to prominent_alumni and make tahun_lulus & tempat_bekerja nullable
ALTER TABLE `prominent_alumni`
  ADD COLUMN `caption` text NULL AFTER `foto_url`,
  MODIFY COLUMN `tahun_lulus` int NULL,
  MODIFY COLUMN `tempat_bekerja` text NULL;
