# ************************************************************
# Sequel Ace SQL dump
# Version 20100
#
# https://sequel-ace.com/
# https://github.com/Sequel-Ace/Sequel-Ace
#
# Host: 127.0.0.1 (MySQL 5.7.39)
# Database: db_pengaduan_mahasiswa
# Generation Time: 2026-12-25 11:51:44 +0000
# ************************************************************


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
SET NAMES utf8mb4;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE='NO_AUTO_VALUE_ON_ZERO', SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


# Dump of table pengaduan
# ------------------------------------------------------------

DROP TABLE IF EXISTS `pengaduan`;

CREATE TABLE `pengaduan` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nama` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nim` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kategori` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `judul` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `isi` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Menunggu',
  `tanggapan` text COLLATE utf8mb4_unicode_ci,
  `dibuat_pada` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diperbarui_pada` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_nim` (`nim`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

LOCK TABLES `pengaduan` WRITE;
/*!40000 ALTER TABLE `pengaduan` DISABLE KEYS */;

INSERT INTO `pengaduan` (`id`, `nama`, `nim`, `kategori`, `judul`, `isi`, `status`, `tanggapan`, `dibuat_pada`, `diperbarui_pada`)
VALUES
	(1,'Andi Saputra','20260001','Fasilitas','AC ruang kelas rusak','AC tidak dingin saat perkuliahan.','Selesai','Selesai dan tervalidasi','2026-11-16 17:04:03','2026-11-16 17:08:34'),
	(3,'Nasario','20262101','Etika','Hate Speach','ujaran yang tidak manusiawi.','Diproses','tervalidasi','2026-11-16 17:10:56','2026-11-16 17:12:48'),
	(4,'Surayya','24103003','Fasilitas','Koridor licin','ada cairan tumpah.','Diproses','Sedang dalam penanganan','2026-11-17 13:39:37','2026-11-17 13:42:09'),
	(5,'Tirta sari','D0021312','Etika','Hate Speach','rasis','Menunggu',NULL,'2026-12-06 06:43:35','2026-12-06 06:43:35'),
	(6,'Kis','9021213','Etika','Koridor','Koridor kotor, licin','Menunggu',NULL,'2026-12-08 13:36:18','2026-12-08 13:36:18'),
	(7,'Mahasiswa Uji','20260099','Fasilitas','Pengujian dari Android','Menguji penyimpanan laporan melalui REST API.','Menunggu',NULL,'2026-12-15 21:33:34','2026-12-15 21:33:34');

/*!40000 ALTER TABLE `pengaduan` ENABLE KEYS */;
UNLOCK TABLES;



/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
