<?php
/**
 * UBATAM - Uşak Üniversitesi
 * XAMPP Apache + PHP + MySQL Ana Giriş Sayfası (Entry Point)
 * 
 * Bu dosya XAMPP üzerinden (http://localhost/ubatam/) açıldığında 
 * tam özellikli React arayüzünü (Sol Menü Kategori Seçimleri, Üst Bar,
 * Canlı Veritabanı Durumu, Yeni Analiz Formu, Proforma ve Rapor Modalları)
 * ve MySQL veritabanını (ubatam_db) sunar.
 */

// Hata raporlama
error_reporting(E_ALL);
ini_set('display_errors', 0);

// Veritabanı dosyasını bağla ve tabloları otomatik oluştur
require_once __DIR__ . '/db.php';
try {
    $pdo = getDbConnection();
} catch (Exception $e) {
    // Veritabanı hatası olsa dahi React arayüzü offline/yerel modda açılabilmelidir
}

// 1. Öncelik: dist/index.html (Derlenmiş Üretim Sürümü)
$distIndex = __DIR__ . '/dist/index.html';
if (file_exists($distIndex)) {
    $html = file_get_contents($distIndex);
    echo $html;
    exit;
}

// 2. Yedek: Assets dizini kontrolü
$assetsDir = __DIR__ . '/assets';
if (is_dir($assetsDir)) {
    $jsFiles = glob($assetsDir . '/*.js');
    $cssFiles = glob($assetsDir . '/*.css');
    
    if (!empty($jsFiles) && !empty($cssFiles)) {
        $jsFile = './assets/' . basename($jsFiles[0]);
        $cssFile = './assets/' . basename($cssFiles[0]);
        
        ?>
        <!doctype html>
        <html lang="tr">
          <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>UBATAM - Uşak Üniversitesi Analiz Portalı</title>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
            <script type="module" crossorigin src="<?php echo $jsFile; ?>"></script>
            <link rel="stylesheet" crossorigin href="<?php echo $cssFile; ?>">
          </head>
          <body class="bg-slate-100 text-slate-800 antialiased min-h-screen">
            <div id="root"></div>
          </body>
        </html>
        <?php
        exit;
    }
}

// 3. Fallback: Bilgilendirme
echo "UBATAM Web Uygulaması Derleniyor... Lütfen proje klasöründeki derle.bat dosyasına çift tıklayın (veya npm run build çalıştırın).";
