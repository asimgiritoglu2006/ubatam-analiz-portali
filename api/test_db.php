<?php
/**
 * UBATAM - Uşak Üniversitesi
 * XAMPP Veritabanı Bağlantı Tanı ve Test Ekranı
 */

// VERİTABANI BAĞLANTI TEST SAYFASI (yalnızca memur/admin) — MySQL sürümü ve kayıt sayılarını gösterir
require_once __DIR__ . '/session.php';
requireOfficer();

$pdo = getDbConnection();
$status = 'HATA';
$color = '#e11d48';
$message = 'Veritabanı bağlantısı kurulamadı. XAMPP Control Panel üzerinde MySQL servisinin yeşil yandığından emin olun.';
$details = [];

if ($pdo) {
    try {
        $stmt = $pdo->query("SELECT VERSION() as v");
        $version = $stmt->fetchColumn();
        
        $countStmt = $pdo->query("SELECT COUNT(*) FROM `applications`");
        $appCount = $countStmt->fetchColumn();

        $testsStmt = $pdo->query("SELECT COUNT(*) FROM `lab_tests`");
        $testsCount = $testsStmt->fetchColumn();

        $status = 'BAŞARILI';
        $color = '#10b981';
        $message = 'XAMPP MySQL veritabanı bağlantısı başarıyla kuruldu ve çalışıyor.';
        
        $details = [
            'Veritabanı Adı' => 'ubatam_db',
            'Sunucu' => '127.0.0.1:3306 (XAMPP MySQL)',
            'MySQL / MariaDB Sürümü' => $version,
            'PHP Sürümü' => phpversion(),
            'Kayıtlı Başvuru Sayısı' => $appCount . ' Adet',
            'Tanımlı Test Cihazı' => $testsCount . ' Adet (XRD, SEM, FTIR vb.)',
            'Karakter Seti' => 'utf8mb4_unicode_ci'
        ];
    } catch (Exception $e) {
        $message = 'Hata: ' . $e->getMessage();
    }
}
?>
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>UBATAM - XAMPP Veritabanı Testi</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Plus Jakarta Sans', sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 30px; display: flex; align-items: center; justify-content: center; min-height: 100vh; box-sizing: border-box; }
    .card { background: #1e293b; border-radius: 20px; border: 1px solid #334155; max-width: 600px; width: 100%; padding: 32px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 8px; font-weight: 800; font-size: 12px; letter-spacing: 0.5px; }
    .code { font-family: 'JetBrains Mono', monospace; }
    .item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #334155; font-size: 13px; }
    .item:last-child { border-bottom: none; }
    .btn { display: inline-block; padding: 10px 18px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 13px; transition: 0.2s; }
  </style>
</head>
<body>
  <div class="card">
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
      <div style="width: 48px; height: 48px; border-radius: 14px; background: rgba(0, 90, 96, 0.4); border: 1px solid #00828a; display: flex; align-items: center; justify-content: center; font-size: 24px;">
        🔬
      </div>
      <div>
        <h2 style="margin: 0; font-size: 20px; font-weight: 800;">UBATAM Veritabanı Tanı Testi</h2>
        <p style="margin: 2px 0 0; font-size: 12px; color: #94a3b8;">Uşak Üniversitesi UBATAM • XAMPP MySQL Entegrasyonu</p>
      </div>
    </div>

    <div style="background: <?php echo $pdo ? 'rgba(16, 185, 129, 0.1)' : 'rgba(225, 29, 72, 0.1)'; ?>; border: 1px solid <?php echo $color; ?>; padding: 16px; border-radius: 14px; margin-bottom: 24px;">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
        <span style="font-size: 12px; font-weight: 700; color: #cbd5e1;">Bağlantı Durumu:</span>
        <span class="badge" style="background: <?php echo $color; ?>; color: #fff;">
          <?php echo $status; ?>
        </span>
      </div>
      <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #f1f5f9;">
        <?php echo $message; ?>
      </p>
    </div>

    <?php if ($pdo && !empty($details)): ?>
      <div style="background: #0f172a; border-radius: 12px; padding: 14px 18px; border: 1px solid #334155; margin-bottom: 24px;">
        <h4 style="margin: 0 0 10px; font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 1px;">Sunucu ve Tablo Bilgileri</h4>
        <?php foreach ($details as $k => $v): ?>
          <div class="item">
            <span style="color: #94a3b8;"><?php echo htmlspecialchars($k); ?>:</span>
            <span class="code" style="color: #38bdf8; font-weight: 700;"><?php echo htmlspecialchars($v); ?></span>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    <div style="display: flex; gap: 10px; justify-content: flex-end;">
      <a href="../index.php" class="btn" style="background: #005a60; color: #fff;">
        ← UBATAM Portalı'na Dön
      </a>
      <a href="test_db.php" class="btn" style="background: #334155; color: #e2e8f0;">
        Yenile ↻
      </a>
    </div>
  </div>
</body>
</html>
