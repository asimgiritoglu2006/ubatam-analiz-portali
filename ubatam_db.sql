-- ==============================================================================
-- UBATAM - UŞAK ÜNİVERSİTESİ
-- Deney ve Analiz Yönetim Sistemi Veritabanı Şeması
-- XAMPP (MySQL / MariaDB) ve phpMyAdmin İçin Hazırlanmıştır
-- ==============================================================================

-- 1. Veritabanını Oluştur (Eğer yoksa)
CREATE DATABASE IF NOT EXISTS `ubatam_db` 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE `ubatam_db`;

-- ------------------------------------------------------------------------------
-- 2. Tablo: `lab_tests` (Akredite Laboratuvar Cihaz ve Analiz Tanımları)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `lab_tests` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `device` VARCHAR(255) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `duration` INT NOT NULL DEFAULT 3,
  `unit` VARCHAR(100) NOT NULL DEFAULT 'Numune Başına',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. Tablo: `applications` (Analiz Başvuruları - INSERT İşlemleri Buraya Kaydedilir)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `applications` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `application_no` VARCHAR(50) NOT NULL UNIQUE,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  -- Analiz ve Cihaz Bilgileri
  `test_id` VARCHAR(50) NOT NULL,
  `test_name` VARCHAR(255) NOT NULL,
  `device` VARCHAR(255) NOT NULL,
  
  -- Numune Özellikleri
  `sample_count` INT NOT NULL DEFAULT 1,
  `sample_state` VARCHAR(50) NOT NULL DEFAULT 'KATI',
  `sample_storage` VARCHAR(50) NOT NULL DEFAULT 'ODA',
  `sample_hazard` VARCHAR(50) NOT NULL DEFAULT 'TEHLIKESIZ',
  `sample_return` TINYINT(1) NOT NULL DEFAULT 0,
  
  -- Kişisel ve Kurumsal Bilgiler (Teslimat için varsayılan boştur)
  `customer_name` VARCHAR(255) NOT NULL,
  `customer_tc` VARCHAR(20) DEFAULT NULL,
  `customer_org` VARCHAR(255) NOT NULL DEFAULT 'Uşak Üniversitesi',
  `customer_email` VARCHAR(255) NOT NULL,
  `customer_phone` VARCHAR(50) NOT NULL,
  `billing_type` VARCHAR(50) NOT NULL DEFAULT 'BIREYSEL',
  `billing_address` TEXT DEFAULT NULL,
  
  -- Maliyet ve Fiyatlandırma
  `discount_type` VARCHAR(50) NOT NULL DEFAULT 'USAK_UNI',
  `discount_rate` DECIMAL(5, 2) NOT NULL DEFAULT 0.40,
  `gross_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `net_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `vat_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  
  -- Süreç ve Onay Durumu
  -- 'ONAY_BEKLIYOR', 'ANALIZDE', 'TAMAMLANDI', 'REDDEDILDI', 'SARTLI_ONAY'
  `status` VARCHAR(50) NOT NULL DEFAULT 'ONAY_BEKLIYOR',
  `status_text` VARCHAR(255) NOT NULL DEFAULT 'Memur Onayı Bekliyor',
  `barcode_no` VARCHAR(100) DEFAULT NULL,
  `officer_note` TEXT DEFAULT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX `idx_status` (`status`),
  INDEX `idx_app_no` (`application_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. Tablo: `officer_logs` (Memur İşlem ve Onay Günlüğü)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `officer_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `application_id` VARCHAR(50) NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `officer_name` VARCHAR(150) NOT NULL DEFAULT 'UBATAM Yetkili Memuru',
  `note` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_app_id` (`application_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 5. Başlangıç Verileri: Laboratuvar Testleri (lab_tests)
-- ------------------------------------------------------------------------------
INSERT INTO `lab_tests` (`id`, `code`, `name`, `device`, `price`, `duration`, `unit`) VALUES
('t1', 'XRD', 'X-Işını Kırınımı (XRD)', 'Rigaku SmartLab', 1250.00, 3, 'Numune Başına'),
('t2', 'SEM', 'Taramalı Elektron Mikroskobu (SEM-EDX)', 'JEOL JSM-IT500', 2800.00, 4, 'Numune Başına'),
('t3', 'FTIR', 'Fourier Dönüşümlü Kızılötesi (FTIR)', 'PerkinElmer Spectrum Two', 950.00, 2, 'Numune Başına'),
('t4', 'GC-MS', 'Gaz Kromatografisi Kütle Spektrometresi', 'Agilent 7890B/5977A', 3200.00, 5, 'Numune Başına'),
('t5', 'ICP-OES', 'İndüktif Eşleşmiş Plazma Spektrometresi', 'PerkinElmer Avio 500', 2100.00, 4, 'Numune Başına'),
('t6', 'MEK-CEKME', 'Mekanik Çekme & Basma Test Cihazı', 'Instron 5982 (100 kN)', 1450.00, 3, 'Numune Başına')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `price`=VALUES(`price`);

-- ==============================================================================
-- BİLGİLENDİRME:
-- Proje teslimat şartı gereği `applications` tablosu varsayılan olarak boştur.
-- Sunum esnasında arayüzdeki "🎓 Sunum Modu: Örnek Veri Yükle" butonuna 
-- basarak veya aşağıdaki örnek INSERT komutlarını çalıştırarak test edebilirsiniz.
-- ==============================================================================

-- Örnek Sunum Verisi (İsteğe bağlı test için açılabilir):
-- INSERT INTO `applications` (`id`, `application_no`, `created_at`, `test_id`, `test_name`, `device`, `sample_count`, `sample_state`, `customer_name`, `customer_org`, `customer_email`, `customer_phone`, `discount_type`, `discount_rate`, `gross_price`, `net_price`, `vat_price`, `total_price`, `status`, `status_text`) 
-- VALUES 
-- ('app-sample-1', 'UBATAM-2026-081', NOW(), 't1', 'X-Işını Kırınımı (XRD)', 'Rigaku SmartLab', 2, 'KATI', 'Doç. Dr. Ahmet Yılmaz', 'Uşak Üniversitesi', 'ahmet.yilmaz@usak.edu.tr', '0532 111 22 33', 'USAK_UNI', 0.40, 2500.00, 1500.00, 300.00, 1800.00, 'TAMAMLANDI', 'Rapor Hazır (Tamamlandı)'),
-- ('app-sample-2', 'UBATAM-2026-082', NOW(), 't2', 'Taramalı Elektron Mikroskobu (SEM-EDX)', 'JEOL JSM-IT500', 1, 'TOZ', 'Araştırmacı Zeynep Kaya', 'Uşak Üniversitesi', 'zeynep.kaya@usak.edu.tr', '0544 333 44 55', 'USAK_UNI', 0.40, 2800.00, 1680.00, 336.00, 2016.00, 'ANALIZDE', 'Cihazda Analiz Ediliyor');
