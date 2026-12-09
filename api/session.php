<?php
/**
 * OTURUM VE YETKİ YARDIMCILARI
 * Tüm API dosyaları bu dosyayı dahil eder. Görevleri:
 *  - PHP oturumunu (session) güvenli çerez ayarlarıyla başlatmak
 *  - Her oturum için bir CSRF anahtarı üretmek (sahte form gönderimlerine karşı)
 *  - Giriş yapan kullanıcıyı ve rolünü (müşteri / memur / admin) bulmak
 */
require_once __DIR__ . '/../db.php';
ini_set('session.use_strict_mode', '1');
// Çerez: JavaScript okuyamaz (httponly), başka sitelerden gönderilmez (SameSite=Lax)
session_name('ubatam_session');
session_set_cookie_params(['httponly' => true, 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off', 'samesite' => 'Lax', 'path' => '/']);
session_start();
header('Cache-Control: no-store');
// CSRF anahtarı: tarayıcı her POST isteğinde bu değeri X-CSRF-Token başlığıyla geri gönderir
if (!isset($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
// Hata durumunda JSON cevap döndürüp isteği sonlandırır
function failRequest($code, $message) {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
// POST isteklerinde CSRF anahtarını doğrular; hash_equals zamanlama saldırılarına karşı güvenlidir
function requireCsrf() {
    if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) failRequest(403, 'Oturum doğrulanamadı. Sayfayı yenileyiniz.');
}
// Oturumdaki kullanıcıyı veritabanından okur. 2 saat işlem yapılmazsa oturum düşer.
// Admin, "müşteri görünümü"ne geçebilir; bu yüzden hesap rolü (accountRole) ile ekrandaki rol (role) ayrı tutulur.
function currentUser() {
    if (empty($_SESSION['user_id'])) return null;
    if (time() - ($_SESSION['last_seen'] ?? 0) > 7200) { unset($_SESSION['user_id']); return null; }
    $pdo = getDbConnection();
    if (!$pdo) failRequest(503, 'Veritabanına ulaşılamıyor.');
    $stmt = $pdo->prepare('SELECT id, name, email, phone, institution, role FROM portal_users WHERE id = ?');
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    if (!$user) return null;
    $_SESSION['last_seen'] = time();
    $user['accountRole'] = $user['role'];
    if (($_SESSION['account_role'] ?? '') !== $user['accountRole']) {
        $_SESSION['view_role'] = $user['accountRole'] === 'customer' ? 'customer' : 'officer';
        $_SESSION['account_role'] = $user['accountRole'];
    }
    $user['role'] = $user['accountRole'] === 'admin' ? (($_SESSION['view_role'] ?? '') === 'customer' ? 'customer' : 'officer') : ($user['accountRole'] === 'officer' ? 'officer' : 'customer');
    return $user;
}
// Giriş yapılmamışsa 401 döner
function requireUser() {
    $user = currentUser();
    if (!$user) failRequest(401, 'Lütfen giriş yapınız.');
    return $user;
}
// Sadece memur / admin rolündeki kullanıcılar geçebilir, diğerlerine 403 döner
function requireOfficer() {
    $user = requireUser();
    if ($user['role'] !== 'officer') failRequest(403, 'Bu işlem yalnızca admin / memur hesabına açıktır.');
    return $user;
}
// Kullanıcının kayıtlı imza resmini döndürür (yoksa null). Belge imzalanırken bu resim belgeye kopyalanır.
function userSignature($pdo, $userId) {
    $stmt = $pdo->prepare('SELECT signature FROM portal_users WHERE id = ?');
    $stmt->execute([$userId]);
    $sig = $stmt->fetchColumn();
    return $sig ?: null;
}
