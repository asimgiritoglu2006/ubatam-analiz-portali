<?php
/**
 * Online ödeme (İyzico Checkout Form)
 *  GET              → ödemeleri listeler (müşteri: kendi ödemeleri, memur/admin: tümü)
 *  POST action=init → ödeme başlatır, İyzico ödeme sayfası adresini döndürür
 * Tutar her zaman veritabanından hesaplanır; tarayıcıdan gelen tutara güvenilmez.
 */
require_once __DIR__ . '/session.php';
require_once __DIR__ . '/iyzico.php';
header('Content-Type: application/json; charset=utf-8');
$user = requireUser();
$pdo = getDbConnection();
if (!$pdo) failRequest(503, 'Veritabanına ulaşılamıyor.');

function paymentRow(array $r): array {
    return [
        'id' => $r['id'], 'refNo' => 'ODM-' . strtoupper(substr($r['id'], 4, 10)),
        'targetType' => $r['target_type'], 'targetId' => $r['target_id'], 'targetNo' => $r['target_no'],
        'amount' => (float)$r['amount'], 'payerName' => $r['payer_name'], 'cardLast4' => $r['card_last4'],
        'status' => $r['status'], 'errorMessage' => $r['error_message'],
        'paidAt' => $r['paid_at'] ? substr($r['paid_at'], 0, 16) : null, 'createdAt' => $r['created_at'],
        'iyzicoPaymentId' => $r['iyzico_payment_id'],
    ];
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $isOfficer = $user['role'] === 'officer';
        $stmt = $pdo->prepare('SELECT * FROM portal_payments' . ($isOfficer ? '' : ' WHERE user_id = ?') . ' ORDER BY created_at DESC');
        $stmt->execute($isOfficer ? [] : [$user['id']]);
        echo json_encode(['success' => true, 'configured' => iyzicoConfig() !== null, 'data' => array_map('paymentRow', $stmt->fetchAll())], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') failRequest(405, 'Desteklenmeyen işlem.');
    requireCsrf();
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    if (($input['action'] ?? '') !== 'init') failRequest(400, 'Geçersiz işlem.');

    $cfg = iyzicoConfig();
    if (!$cfg) failRequest(503, 'Online ödeme henüz yapılandırılmadı (İyzico API anahtarları girilmemiş).');

    $type = $input['targetType'] ?? '';
    $targetId = (string)($input['targetId'] ?? '');
    $identity = '11111111111';
    $address = 'Uşak Üniversitesi 1 Eylül Kampüsü';
    if ($type === 'PROFORMA') {
        $stmt = $pdo->prepare('SELECT data FROM portal_proformas WHERE id = ? AND user_id = ?');
        $stmt->execute([$targetId, $user['id']]);
        $raw = $stmt->fetchColumn(); if ($raw === false) failRequest(404, 'Proforma bulunamadı.');
        $p = json_decode($raw, true);
        if (($p['status'] ?? '') !== 'ONAYLANDI') failRequest(409, 'Yalnızca memur onaylı proformalar ödenebilir.');
        if (empty($p['sozlesmeKabul'])) failRequest(409, 'Ödemeden önce Teklif-Sözleşme formunu kabul etmelisiniz.');
        $amount = round((float)$p['grandTotal'], 2); $targetNo = $p['proformaNo']; $itemName = 'Proforma ' . $p['proformaNo'];
    } elseif ($type === 'ANALIZ') {
        $stmt = $pdo->prepare('SELECT application_no, total_price, form_data FROM applications WHERE id = ? AND user_id = ?');
        $stmt->execute([$targetId, $user['id']]);
        $a = $stmt->fetch(); if (!$a) failRequest(404, 'Analiz başvurusu bulunamadı.');
        $form = json_decode($a['form_data'] ?: '[]', true) ?: [];
        if (!empty($form['proformaId'])) failRequest(409, 'Bu analiz proforma üzerinden ödenir.');
        if (($form['numuneKabul']['durum'] ?? '') === 'RED') failRequest(409, 'Numunesi reddedilen analiz için ödeme alınmaz.');
        if (($form['numuneKabul']['durum'] ?? '') !== 'KABUL') failRequest(409, 'Analiz ödemesi numune kabulünden sonra yapılabilir.');
        $tc = preg_replace('/\D/', '', $form['talepFormu']['fatura']['tcKimlik'] ?? '');
        if (strlen($tc) === 11) $identity = $tc;
        if (!empty($form['talepFormu']['fatura']['adres'])) $address = mb_substr($form['talepFormu']['fatura']['adres'], 0, 250);
        $amount = round((float)$a['total_price'], 2); $targetNo = $a['application_no']; $itemName = 'Analiz ' . $a['application_no'];
    } else failRequest(422, 'Ödeme türü geçersiz.');
    if ($amount <= 0) failRequest(422, 'Ödenecek tutar bulunamadı.');

    // Aynı kalem iki kez ödenemez
    $paid = $pdo->prepare("SELECT COUNT(*) FROM portal_payments WHERE target_type = ? AND target_id = ? AND status = 'ODENDI'");
    $paid->execute([$type, $targetId]);
    if ((int)$paid->fetchColumn() > 0) failRequest(409, 'Bu kalem zaten ödenmiş.');

    // İyzico'ya gönderilecek ödeme isteği: alıcı, adres ve sepet bilgileri (tutar veritabanından)
    // İyzico gerçek bir e-posta ister; geçersiz ya da test uzantılı (.example, .test vb.) adreslerde laboratuvar adresi kullanılır
    $buyerEmail = $user['email'];
    if (!filter_var($buyerEmail, FILTER_VALIDATE_EMAIL) || preg_match('/\.(example|test|invalid|localhost|local)$/i', $buyerEmail)) $buyerEmail = 'ubatam.kalite@usak.edu.tr';
    $payId = 'pay-' . bin2hex(random_bytes(10));
    $parts = preg_split('/\s+/', trim($user['name'])); $surname = count($parts) > 1 ? array_pop($parts) : '-'; $name = implode(' ', $parts) ?: $user['name'];
    $price = iyzicoPrice($amount);
    $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    $addr = ['contactName' => $user['name'], 'city' => 'Uşak', 'country' => 'Turkey', 'address' => $address, 'zipCode' => '64200'];
    $req = [
        'locale' => 'tr', 'conversationId' => $payId,
        'price' => $price, 'paidPrice' => $price, 'currency' => 'TRY',
        'basketId' => $payId, 'paymentGroup' => 'PRODUCT',
        'callbackUrl' => iyzicoAppUrl($cfg) . '/api/iyzico_callback.php',
        'enabledInstallments' => [1, 2, 3, 6, 9],
        'buyer' => [
            'id' => (string)$user['id'], 'name' => $name, 'surname' => $surname, 'email' => $buyerEmail,
            'identityNumber' => $identity, 'registrationAddress' => $address, 'ip' => $ip, 'city' => 'Uşak', 'country' => 'Turkey', 'zipCode' => '64200',
        ] + ($user['phone'] ? ['gsmNumber' => $user['phone']] : []),
        'shippingAddress' => $addr, 'billingAddress' => $addr,
        'basketItems' => [['id' => $targetNo, 'name' => $itemName, 'category1' => 'Laboratuvar Analiz Hizmeti', 'itemType' => 'VIRTUAL', 'price' => $price]],
    ];
    // İyzico ödeme sayfası (Checkout Form) başlatılır; dönen adrese müşteri yönlendirilir
    $res = iyzicoRequest($cfg, '/payment/iyzipos/checkoutform/initialize/auth/ecom', $req);
    if (($res['status'] ?? '') !== 'success' || empty($res['token'])) {
        failRequest(502, 'İyzico ödeme başlatılamadı: ' . ($res['errorMessage'] ?? 'bilinmeyen hata'));
    }
    // Ödeme 'BEKLIYOR' durumunda kaydedilir; sonuç iyzico_callback.php'de güncellenir
    $pdo->prepare('INSERT INTO portal_payments (id, user_id, target_type, target_id, target_no, amount, payer_name, iyzico_token) VALUES (?,?,?,?,?,?,?,?)')
        ->execute([$payId, $user['id'], $type, $targetId, $targetNo, $amount, $user['name'], $res['token']]);
    echo json_encode(['success' => true, 'paymentPageUrl' => $res['paymentPageUrl'] ?? null, 'paymentId' => $payId], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('UBATAM payments: ' . $e->getMessage());
    failRequest(500, 'Ödeme işlemi başlatılamadı.');
}
