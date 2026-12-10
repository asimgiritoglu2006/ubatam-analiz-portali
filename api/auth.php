<?php
/**
 * GİRİŞ / KAYIT / ÇIKIŞ API'Sİ
 *  GET            → oturumdaki kullanıcıyı ve CSRF anahtarını döndürür
 *  POST login     → e-posta + şifre ile giriş (şifre password_verify ile kontrol edilir)
 *  POST register  → yeni müşteri hesabı (şifre password_hash ile şifrelenerek saklanır)
 *  POST logout    → çıkış
 *  POST role      → admin'in müşteri / memur görünümü arasında geçişi
 *  POST forgot_change → "Şifremi unuttum" ekranı: e-posta + eski şifre + yeni şifre ile şifre değiştirme
 */
require_once __DIR__ . '/session.php';
header('Content-Type: application/json; charset=utf-8');
try {
    $pdo = getDbConnection();
    if (!$pdo) failRequest(503, 'Wamp veritabanına ulaşılamıyor.');
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        echo json_encode(['success' => true, 'user' => currentUser(), 'csrf' => $_SESSION['csrf']], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') failRequest(405, 'Desteklenmeyen işlem.');
    requireCsrf();
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $action = $input['action'] ?? '';
    if ($action === 'logout') {
        $_SESSION = [];
        session_regenerate_id(true);
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    } elseif ($action === 'forgot_change') {
        // "Şifremi unuttum" ekranı: e-posta + eski şifre + yeni şifre ile, giriş yapmadan şifre değiştirme
        $email = strtolower(trim($input['email'] ?? ''));
        $current = (string)($input['currentPassword'] ?? '');
        $new = (string)($input['newPassword'] ?? '');
        // Kaba kuvvet koruması: girişle aynı sınır (15 dakikada 12 hatalı deneme)
        $ip = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'local');
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM auth_attempts WHERE address = ? AND attempted_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE)');
        $stmt->execute([$ip]);
        if ((int)$stmt->fetchColumn() >= 12) failRequest(429, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyiniz.');
        if (strlen($new) < 8 || strlen($new) > 72) failRequest(422, 'Yeni şifre en az 8 karakter olmalıdır.');
        $stmt = $pdo->prepare('SELECT id, password_hash FROM portal_users WHERE email = ?');
        $stmt->execute([$email]);
        $row = $stmt->fetch();
        if (!$row || !password_verify($current, $row['password_hash'])) {
            $pdo->prepare('INSERT INTO auth_attempts (address) VALUES (?)')->execute([$ip]);
            failRequest(401, 'E-posta / kullanıcı adı veya eski şifre hatalı.');
        }
        if ($current === $new) failRequest(422, 'Yeni şifre eski şifreyle aynı olamaz.');
        $pdo->prepare('UPDATE portal_users SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $row['id']]);
        echo json_encode(['success' => true, 'user' => currentUser(), 'csrf' => $_SESSION['csrf'], 'message' => 'Şifreniz değiştirildi. Yeni şifrenizle giriş yapabilirsiniz.'], JSON_UNESCAPED_UNICODE);
        exit;
    } elseif ($action === 'role') {
        $user = requireUser();
        if ($user['accountRole'] !== 'admin') failRequest(403, 'Admin yetkiniz bulunmuyor.');
        $_SESSION['view_role'] = ($input['role'] ?? '') === 'customer' ? 'customer' : 'officer';
    } elseif (in_array($action, ['login', 'register'])) {
        $email = strtolower(trim($input['email'] ?? ''));
        $password = $input['password'] ?? '';
        if (!is_string($password) || strlen($password) > 72 || strlen($email) > 254) failRequest(422, 'Geçersiz giriş bilgileri.');
        // Kaba kuvvet (brute force) koruması: aynı IP 15 dakikada 12'den fazla hatalı deneme yapamaz
        $ip = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'local');
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM auth_attempts WHERE address = ? AND attempted_at > DATE_SUB(NOW(), INTERVAL 15 MINUTE)');
        $stmt->execute([$ip]);
        if ((int)$stmt->fetchColumn() >= 12) failRequest(429, 'Çok fazla deneme yapıldı. 15 dakika sonra tekrar deneyiniz.');
        // Yeni kayıtlar her zaman 'customer' (müşteri) rolüyle açılır; yetkiyi sadece admin verebilir
        if ($action === 'register') {
            $name = trim($input['name'] ?? '');
            if (mb_strlen($name) < 2 || mb_strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) failRequest(422, 'Ad soyad, geçerli e-posta ve en az 8 karakterli şifre gereklidir.');
            $stmt = $pdo->prepare('SELECT id FROM portal_users WHERE email = ?');
            $stmt->execute([$email]);
            if ($stmt->fetch()) failRequest(409, 'Bu e-posta ile bir hesap var. Giriş yapabilirsiniz.');
            $stmt = $pdo->prepare("INSERT INTO portal_users (name,email,password_hash,phone,institution,role) VALUES (?,?,?,?,?,'customer')");
            $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT), mb_substr(trim($input['phone'] ?? ''),0,40), mb_substr(trim($input['institution'] ?? ''),0,200)]);
            $id = $pdo->lastInsertId();
            $role = 'customer';
        } else {
            $stmt = $pdo->prepare('SELECT id, password_hash, role FROM portal_users WHERE email = ?');
            $stmt->execute([$email]);
            $row = $stmt->fetch();
            if (!$row || !password_verify($password, $row['password_hash'])) {
                $pdo->prepare('INSERT INTO auth_attempts (address) VALUES (?)')->execute([$ip]);
                failRequest(401, 'E-posta / kullanıcı adı veya şifre hatalı.');
            }
            $id = $row['id']; $role = $row['role'];
        }
        // Oturum sabitleme (session fixation) saldırısına karşı girişte oturum kimliği yenilenir
        session_regenerate_id(true);
        $_SESSION['user_id'] = $id;
        $_SESSION['view_role'] = $role;
        $_SESSION['last_seen'] = time();
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    } else failRequest(400, 'Geçersiz işlem.');
    echo json_encode(['success' => true, 'user' => currentUser(), 'csrf' => $_SESSION['csrf']], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('UBATAM auth: ' . $e->getMessage());
    failRequest(500, 'İşlem tamamlanamadı. Lütfen tekrar deneyiniz.');
}
