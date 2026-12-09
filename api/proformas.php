<?php
/**
 * PROFORMA (FİYAT TEKLİFİ) API'Sİ
 *  GET                    → müşteri kendi proformalarını, memur hepsini görür
 *  POST create            → müşteri çoklu deney için teklif ister
 *  POST status            → memur teklifi onaylar / reddeder
 *  POST accept_contract   → müşteri onaylı teklifin P.02-FR-02 Teklif-Sözleşme formunu dijital olarak kabul eder
 */
require_once __DIR__ . '/session.php';
header('Content-Type: application/json; charset=utf-8');
$user = requireUser();
$pdo = getDbConnection();
try {
    // Listeleme: rolüne göre filtrelenir (müşteri başkasının proformasını göremez)
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $pdo->prepare('SELECT data FROM portal_proformas' . ($user['role'] === 'officer' ? '' : ' WHERE user_id = ?') . ' ORDER BY created_at DESC');
        $stmt->execute($user['role'] === 'officer' ? [] : [$user['id']]);
        echo json_encode(['success'=>true, 'data'=>array_map(fn($r)=>json_decode($r['data'],true), $stmt->fetchAll())], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') failRequest(405, 'Desteklenmeyen işlem.');
    requireCsrf();
    $input = json_decode(file_get_contents('php://input'),true) ?: [];
    if (($input['action'] ?? '') === 'create') {
        $data = $input['data'] ?? [];
        if (empty($data['items']) || !is_array($data['items'])) failRequest(422,'En az bir deney ekleyiniz.');
        // Numara ve id sunucuda, tahmin edilemeyen rastgele değerlerle üretilir
        $data['id'] = 'prf-' . bin2hex(random_bytes(12));
        $data['proformaNo'] = 'PRF-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(5)));
        $data['createdAt'] = date('Y-m-d H:i:s');
        $data['status'] = 'ONAY_BEKLIYOR';
        $data['customerName'] = $user['name']; $data['customerEmail'] = $user['email'];
        unset($data['approvedAt'], $data['approvedBy'], $data['officerNote'], $data['sozlesmeKabul'], $data['approvedSignature']);
        // Toplamlar tarayıcıya güvenilmeden kalemlerden yeniden hesaplanır (ödeme bu tutar üzerinden alınır)
        $sub = 0; $disc = 0;
        foreach ($data['items'] as &$it) {
            $q = max(1, (int)($it['quantity'] ?? 1)); $u = max(0, round((float)($it['unitPrice'] ?? 0), 2));
            $r = (float)($it['discountRate'] ?? 0); $maxR = $q >= 10 ? 0.2 : ($q >= 5 ? 0.1 : 0.0); $r = in_array($r, [0.0, 0.1, 0.2], true) ? min($r, $maxR) : 0.0;
            $it['quantity'] = $q; $it['unitPrice'] = $u; $it['discountRate'] = $r;
            $it['discountAmount'] = round($q * $u * $r, 2); $it['netPrice'] = round($q * $u - $it['discountAmount'], 2);
            $sub += $q * $u; $disc += $it['discountAmount'];
        }
        unset($it);
        $data['subtotal'] = round($sub, 2); $data['totalDiscount'] = round($disc, 2);
        $data['taxAmount'] = round(($sub - $disc) * 0.20, 2); $data['grandTotal'] = round($sub - $disc + $data['taxAmount'], 2);
        $stmt = $pdo->prepare('INSERT INTO portal_proformas (id,user_id,data) VALUES (?,?,?)');
        $stmt->execute([$data['id'], $user['id'], json_encode($data,JSON_UNESCAPED_UNICODE)]);
    // Memur onayı: onaylayan kişinin adı ve tarih kaydedilir
    } elseif (($input['action'] ?? '') === 'status') {
        requireOfficer();
        if (!in_array($input['status'] ?? '', ['ONAYLANDI','REDDEDILDI'])) failRequest(422,'Geçersiz durum.');
        $stmt = $pdo->prepare('SELECT data FROM portal_proformas WHERE id = ?'); $stmt->execute([$input['id'] ?? '']);
        $raw = $stmt->fetchColumn(); if (!$raw) failRequest(404,'Proforma bulunamadı.');
        $data = json_decode($raw,true); $data['status']=$input['status']; $data['officerNote']=mb_substr($input['note'] ?? '',0,4000);
        $data['approvedAt']=date('Y-m-d H:i:s'); $data['approvedBy']=$user['name'];
        // Onaylayan memurun imza resmi (yüklediyse) belgeye kopyalanır
        $data['approvedSignature'] = $input['status'] === 'ONAYLANDI' ? userSignature($pdo, (int)$user['id']) : null;
        $pdo->prepare('UPDATE portal_proformas SET data = ? WHERE id = ?')->execute([json_encode($data,JSON_UNESCAPED_UNICODE),$data['id']]);
    } elseif (($input['action'] ?? '') === 'accept_contract') {
        // P.02-FR-02 Teklif-Sözleşme: müşteri memur onaylı teklifi dijital olarak kabul eder
        $signer = mb_substr(trim($input['signerName'] ?? ''), 0, 120);
        $title = mb_substr(trim($input['signerTitle'] ?? ''), 0, 120);
        if (mb_strlen($signer) < 3 || empty($input['accepted'])) failRequest(422,'Sözleşmeyi kabul etmek için ad soyad yazıp onay kutusunu işaretleyiniz.');
        $stmt = $pdo->prepare('SELECT data, user_id FROM portal_proformas WHERE id = ?'); $stmt->execute([$input['id'] ?? '']);
        $row = $stmt->fetch(); if (!$row || (int)$row['user_id'] !== (int)$user['id']) failRequest(404,'Proforma bulunamadı.');
        $data = json_decode($row['data'],true);
        if (($data['status'] ?? '') !== 'ONAYLANDI') failRequest(409,'Sözleşme yalnızca memur onaylı teklifler için kabul edilebilir.');
        if (!empty($data['sozlesmeKabul'])) failRequest(409,'Bu teklif-sözleşme zaten kabul edilmiş.');
        // Sözleşme, müşterinin yüklediği imza resmiyle imzalanır (imza yoksa kabul edilemez)
        $imza = userSignature($pdo, (int)$user['id']);
        if (!$imza) failRequest(409,'Sözleşmeyi kabul etmeden önce imza resminizi yükleyiniz.');
        $data['sozlesmeKabul'] = ['ad' => $signer, 'gorev' => $title, 'tarih' => date('Y-m-d H:i:s'), 'imza' => $imza];
        $pdo->prepare('UPDATE portal_proformas SET data = ? WHERE id = ?')->execute([json_encode($data,JSON_UNESCAPED_UNICODE),$data['id']]);
    } else failRequest(400,'Geçersiz işlem.');
    echo json_encode(['success'=>true,'data'=>$data],JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) { error_log($e->getMessage()); failRequest(500,'Proforma kaydedilemedi.'); }
