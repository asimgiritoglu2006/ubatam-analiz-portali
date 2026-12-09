<?php
/**
 * UBATAM - Uşak Üniversitesi
 * XAMPP MySQL Veritabanı Bağlantı ve Otomatik Kurulum Dosyası
 */

// Hata raporlama
error_reporting(E_ALL);
date_default_timezone_set('Europe/Istanbul');
ini_set('display_errors', 0);

// XAMPP Varsayılan Veritabanı Ayarları
$DB_HOST = '127.0.0.1';     // veya 'localhost'
$DB_PORT = '3306';          // Varsayılan MySQL portu
$DB_NAME = 'ubatam_db';     // Veritabanı adı
$DB_USER = 'root';          // XAMPP varsayılan kullanıcı adı
$DB_PASS = '';              // XAMPP varsayılan şifresi (boş)

// Veritabanı bağlantısını döndürür. Bağlantı bir kez açılır ve tekrar kullanılır (static).
// Veritabanı yoksa otomatik oluşturulur; tablolar ensureApplicationSchema() ile hazırlanır.
function getDbConnection() {
    global $DB_HOST, $DB_PORT, $DB_NAME, $DB_USER, $DB_PASS;
    
    static $pdo = null;
    if ($pdo !== null) {
        ensureApplicationSchema($pdo);
        return $pdo;
    }

    try {
        // Önce doğrudan hedef veritabanına bağlanmayı dene
        $dsn = "mysql:host={$DB_HOST};port={$DB_PORT};dbname={$DB_NAME};charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        
        $pdo = new PDO($dsn, $DB_USER, $DB_PASS, $options);
        ensureApplicationSchema($pdo);
        return $pdo;
    } catch (PDOException $e) {
        // Eğer veritabanı henüz oluşturulmamışsa (1049 Unknown database), otomatik oluştur!
        try {
            $rootDsn = "mysql:host={$DB_HOST};port={$DB_PORT};charset=utf8mb4";
            $rootPdo = new PDO($rootDsn, $DB_USER, $DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
            
            // Veritabanını oluştur
            $rootPdo->exec("CREATE DATABASE IF NOT EXISTS `{$DB_NAME}` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
            $rootPdo->exec("USE `{$DB_NAME}`;");
            
            // Tabloları oluştur
            initDatabaseTables($rootPdo);
            
            // Şimdi yeni oluşan veritabanına bağlan
            $pdo = new PDO("mysql:host={$DB_HOST};port={$DB_PORT};dbname={$DB_NAME};charset=utf8mb4", $DB_USER, $DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
            ensureApplicationSchema($pdo);
        return $pdo;
        } catch (PDOException $ex) {
            // Bağlantı tamamen başarısız olursa null döndür veya hatayı fırlat
            return null;
        }
    }
}

/**
 * Tabloları ve varsayılan test verilerini otomatik oluşturan fonksiyon
 */
function initDatabaseTables($pdoInstance) {
    // 1. lab_tests tablosu
    $pdoInstance->exec("CREATE TABLE IF NOT EXISTS `lab_tests` (
        `id` VARCHAR(50) NOT NULL PRIMARY KEY,
        `code` VARCHAR(50) NOT NULL,
        `name` VARCHAR(255) NOT NULL,
        `device` VARCHAR(255) NOT NULL,
        `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `duration` INT NOT NULL DEFAULT 3,
        `unit` VARCHAR(100) NOT NULL DEFAULT 'Numune Başına',
        `is_active` TINYINT(1) NOT NULL DEFAULT 1,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    // 2. applications tablosu (Başvuruların kaydedildiği ana tablo)
    $pdoInstance->exec("CREATE TABLE IF NOT EXISTS `applications` (
        `id` VARCHAR(50) NOT NULL PRIMARY KEY,
        `application_no` VARCHAR(50) NOT NULL UNIQUE,
        `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `test_id` VARCHAR(50) NOT NULL,
        `test_name` VARCHAR(255) NOT NULL,
        `device` VARCHAR(255) NOT NULL,
        `sample_count` INT NOT NULL DEFAULT 1,
        `sample_state` VARCHAR(50) NOT NULL DEFAULT 'KATI',
        `sample_storage` VARCHAR(50) NOT NULL DEFAULT 'ODA',
        `sample_hazard` VARCHAR(50) NOT NULL DEFAULT 'TEHLIKESIZ',
        `sample_return` TINYINT(1) NOT NULL DEFAULT 0,
        `customer_name` VARCHAR(255) NOT NULL,
        `customer_tc` VARCHAR(20) DEFAULT NULL,
        `customer_org` VARCHAR(255) NOT NULL DEFAULT 'Uşak Üniversitesi',
        `customer_email` VARCHAR(255) NOT NULL,
        `customer_phone` VARCHAR(50) NOT NULL,
        `billing_type` VARCHAR(50) NOT NULL DEFAULT 'BIREYSEL',
        `billing_address` TEXT DEFAULT NULL,
        `discount_type` VARCHAR(50) NOT NULL DEFAULT 'USAK_UNI',
        `discount_rate` DECIMAL(5, 2) NOT NULL DEFAULT 0.40,
        `gross_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `net_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `vat_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `total_price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        `status` VARCHAR(50) NOT NULL DEFAULT 'ONAY_BEKLIYOR',
        `status_text` VARCHAR(255) NOT NULL DEFAULT 'Memur Onayı Bekliyor',
        `barcode_no` VARCHAR(100) DEFAULT NULL,
        `officer_note` TEXT DEFAULT NULL,
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX `idx_status` (`status`),
        INDEX `idx_app_no` (`application_no`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    // 3. officer_logs tablosu
    $pdoInstance->exec("CREATE TABLE IF NOT EXISTS `officer_logs` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `application_id` VARCHAR(50) NOT NULL,
        `action` VARCHAR(50) NOT NULL,
        `officer_name` VARCHAR(150) NOT NULL DEFAULT 'UBATAM Yetkili Memuru',
        `note` TEXT DEFAULT NULL,
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    // 4. Varsayılan test cihazlarını ekle
    $checkTests = $pdoInstance->query("SELECT COUNT(*) FROM `lab_tests`")->fetchColumn();
    if ($checkTests == 0) {
        $pdoInstance->exec("INSERT INTO `lab_tests` (`id`, `code`, `name`, `device`, `price`, `duration`, `unit`) VALUES
            ('t1', 'XRD', 'X-Işını Kırınımı (XRD)', 'Rigaku SmartLab', 1250.00, 3, 'Numune Başına'),
            ('t2', 'SEM', 'Taramalı Elektron Mikroskobu (SEM-EDX)', 'JEOL JSM-IT500', 2800.00, 4, 'Numune Başına'),
            ('t3', 'FTIR', 'Fourier Dönüşümlü Kızılötesi (FTIR)', 'PerkinElmer Spectrum Two', 950.00, 2, 'Numune Başına'),
            ('t4', 'GC-MS', 'Gaz Kromatografisi Kütle Spektrometresi', 'Agilent 7890B/5977A', 3200.00, 5, 'Numune Başına'),
            ('t5', 'ICP-OES', 'İndüktif Eşleşmiş Plazma Spektrometresi', 'PerkinElmer Avio 500', 2100.00, 4, 'Numune Başına'),
            ('t6', 'MEK-CEKME', 'Mekanik Çekme & Basma Test Cihazı', 'Instron 5982 (100 kN)', 1450.00, 3, 'Numune Başına');");
    }
}

function ensureApplicationSchema($pdo) {
    static $ready = false;
    if ($ready) return;
    initDatabaseTables($pdo);
    $columns = $pdo->query("SHOW COLUMNS FROM applications")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('category', $columns)) $pdo->exec("ALTER TABLE applications ADD category VARCHAR(100) NOT NULL DEFAULT ''");
    if (!in_array('form_data', $columns)) $pdo->exec("ALTER TABLE applications ADD form_data LONGTEXT NULL");
    $pdo->exec("CREATE TABLE IF NOT EXISTS portal_catalog (id VARCHAR(100) PRIMARY KEY, kind VARCHAR(20) NOT NULL, data LONGTEXT NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    if (!in_array('user_id', $columns)) $pdo->exec("ALTER TABLE applications ADD user_id BIGINT UNSIGNED NULL, ADD INDEX idx_user_id (user_id)");
    $pdo->exec("CREATE TABLE IF NOT EXISTS portal_users (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(254) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL, phone VARCHAR(40) NOT NULL DEFAULT '', institution VARCHAR(200) NOT NULL DEFAULT '', role VARCHAR(20) NOT NULL DEFAULT 'customer', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS auth_attempts (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, address CHAR(64) NOT NULL, attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_attempt (address, attempted_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $admin = $pdo->query("SELECT id FROM portal_users WHERE email = 'admin'")->fetchColumn();
    if (!$admin) {
        $stmt = $pdo->prepare("INSERT IGNORE INTO portal_users (name,email,password_hash,role) VALUES ('UBATAM Admin','admin',?,'admin')");
        $stmt->execute([password_hash('admin', PASSWORD_DEFAULT)]);
    }
    $pdo->exec("CREATE TABLE IF NOT EXISTS portal_proformas (id VARCHAR(50) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, data LONGTEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_owner (user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $pdo->exec("UPDATE portal_users SET role = 'admin' WHERE email = 'admin' AND role = 'officer'");
    $pdo->exec("CREATE TABLE IF NOT EXISTS user_role_logs (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, actor_id BIGINT UNSIGNED NOT NULL, user_id BIGINT UNSIGNED NOT NULL, old_role VARCHAR(20) NOT NULL, new_role VARCHAR(20) NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    // P.04-FR.01 Müşteri memnuniyeti anketleri
    $pdo->exec("CREATE TABLE IF NOT EXISTS portal_surveys (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, data LONGTEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX idx_survey_owner (user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    // İyzico online ödemeleri (kart bilgisi saklanmaz, yalnızca son 4 hane)
    $pdo->exec("CREATE TABLE IF NOT EXISTS portal_payments (id VARCHAR(40) PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, target_type VARCHAR(20) NOT NULL, target_id VARCHAR(60) NOT NULL, target_no VARCHAR(60) NOT NULL, amount DECIMAL(12,2) NOT NULL, payer_name VARCHAR(120) NOT NULL DEFAULT '', card_last4 VARCHAR(4) NOT NULL DEFAULT '', iyzico_token VARCHAR(200) NULL, iyzico_payment_id VARCHAR(60) NULL, status VARCHAR(20) NOT NULL DEFAULT 'BEKLIYOR', error_message VARCHAR(500) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, paid_at DATETIME NULL, INDEX idx_pay_owner (user_id), UNIQUE KEY uq_pay_token (iyzico_token)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    // Kullanıcının yüklediği imza resmi (data:image/png;base64,... biçiminde)
    $userCols = $pdo->query("SHOW COLUMNS FROM portal_users")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('signature', $userCols)) $pdo->exec("ALTER TABLE portal_users ADD signature MEDIUMTEXT NULL");
    $ready = true;
}
