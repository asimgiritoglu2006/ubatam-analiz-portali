<?php
/**
 * İyzico ödeme sonucu dönüş adresi (callbackUrl).
 * İyzico, müşterinin tarayıcısını buraya token ile POST eder. Sonuç İyzico'dan tekrar sorgulanır,
 * tutar ve sepet numarası veritabanındaki kayıtla karşılaştırılır, sonra müşteri siteye yönlendirilir.
 */
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/iyzico.php';

function backToSite(string $status, string $ref = ''): void {
    header('Location: ../?odeme=' . urlencode($status) . ($ref ? '&ref=' . urlencode($ref) : ''), true, 303);
    exit;
}

$token = $_POST['token'] ?? '';
$cfg = iyzicoConfig();
$pdo = getDbConnection();
if (!$token || !$cfg || !$pdo) backToSite('hata');

$stmt = $pdo->prepare('SELECT * FROM portal_payments WHERE iyzico_token = ?');
$stmt->execute([$token]);
$pay = $stmt->fetch();
if (!$pay) backToSite('hata');
if ($pay['status'] === 'ODENDI') backToSite('basarili', $pay['target_no']);

$res = iyzicoRequest($cfg, '/payment/iyzipos/checkoutform/auth/ecom/detail', ['locale' => 'tr', 'conversationId' => $pay['id'], 'token' => $token]);
// Ödeme ancak şu koşulların hepsi sağlanırsa başarılı sayılır:
// İyzico 'success' dedi + ödeme durumu SUCCESS + sepet numarası bizim kayıtla aynı + ödenen tutar bizim tutarla aynı
$ok = ($res['status'] ?? '') === 'success'
    && ($res['paymentStatus'] ?? '') === 'SUCCESS'
    && ($res['basketId'] ?? '') === $pay['id']
    && abs((float)($res['paidPrice'] ?? 0) - (float)$pay['amount']) < 0.01;

if ($ok) {
    $pdo->prepare("UPDATE portal_payments SET status = 'ODENDI', paid_at = NOW(), card_last4 = ?, iyzico_payment_id = ?, error_message = NULL WHERE id = ?")
        ->execute([substr(preg_replace('/\D/', '', (string)($res['lastFourDigits'] ?? '')), -4), (string)($res['paymentId'] ?? ''), $pay['id']]);
    backToSite('basarili', $pay['target_no']);
}
$pdo->prepare("UPDATE portal_payments SET status = 'HATA', error_message = ? WHERE id = ?")
    ->execute([mb_substr($res['errorMessage'] ?? 'Ödeme tamamlanmadı.', 0, 500), $pay['id']]);
backToSite('basarisiz', $pay['target_no']);
