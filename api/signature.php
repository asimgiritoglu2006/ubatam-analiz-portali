<?php
/**
 * İMZA RESMİ API'Sİ
 *  GET          → giriş yapan kullanıcının kayıtlı imza resmini döndürür
 *  POST upload  → imza resmini (PNG / JPG) kaydeder
 *  POST delete  → imza resmini siler
 * İmza resmini yalnızca ADMIN yükleyebilir; müşteri ve memur hesaplarında imza yükleme yoktur.
 * Admin bir belgeyi imzaladığında bu resim o belgeye kopyalanır;
 * böylece imza sonradan değişse bile eski belgeler aynı kalır.
 */
require_once __DIR__ . '/session.php';
header('Content-Type: application/json; charset=utf-8');
$user = requireUser();
$pdo = getDbConnection();
if (!$pdo) failRequest(503, 'Veritabanına ulaşılamıyor.');

const MAX_SIGNATURE_BYTES = 400 * 1024; // en fazla 400 KB

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        echo json_encode(['success' => true, 'signature' => userSignature($pdo, (int)$user['id'])], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') failRequest(405, 'Desteklenmeyen işlem.');
    requireCsrf();
    // Sadece admin imza yükleyebilir / silebilir
    if (($user['accountRole'] ?? '') !== 'admin') failRequest(403, 'İmza yükleme yalnızca admin hesabına açıktır.');
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $action = $input['action'] ?? '';

    if ($action === 'delete') {
        $pdo->prepare('UPDATE portal_users SET signature = NULL WHERE id = ?')->execute([$user['id']]);
        echo json_encode(['success' => true, 'signature' => null]);
        exit;
    }
    if ($action !== 'upload') failRequest(400, 'Geçersiz işlem.');

    // Sadece PNG / JPEG kabul edilir; içerik gerçekten resim mi diye sunucuda kontrol edilir
    if (!preg_match('#^data:image/(png|jpeg);base64,([A-Za-z0-9+/=]+)$#', (string)($input['image'] ?? ''), $m)) {
        failRequest(422, 'Lütfen PNG veya JPG biçiminde bir imza resmi yükleyiniz.');
    }
    $bytes = base64_decode($m[2], true);
    if ($bytes === false || strlen($bytes) > MAX_SIGNATURE_BYTES) failRequest(422, 'İmza resmi en fazla 400 KB olabilir.');
    $info = @getimagesizefromstring($bytes);
    if (!$info || !in_array($info['mime'], ['image/png', 'image/jpeg'], true)) failRequest(422, 'Dosya geçerli bir resim değil.');
    if ($info[0] > 3000 || $info[1] > 3000) failRequest(422, 'Resim boyutu çok büyük (en fazla 3000x3000 piksel).');

    $dataUrl = 'data:' . $info['mime'] . ';base64,' . base64_encode($bytes);
    $pdo->prepare('UPDATE portal_users SET signature = ? WHERE id = ?')->execute([$dataUrl, $user['id']]);
    echo json_encode(['success' => true, 'signature' => $dataUrl], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('UBATAM signature: ' . $e->getMessage());
    failRequest(500, 'İmza kaydedilemedi.');
}
