<?php
require_once __DIR__ . '/session.php';
header('Content-Type: application/json; charset=utf-8');
$user = requireUser();
$pdo = getDbConnection();
try {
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
        $data['id'] = 'prf-' . bin2hex(random_bytes(12));
        $data['proformaNo'] = 'PRF-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(5)));
        $data['createdAt'] = date('Y-m-d H:i:s');
        $data['status'] = 'ONAY_BEKLIYOR';
        $data['customerName'] = $user['name']; $data['customerEmail'] = $user['email'];
        unset($data['approvedAt'], $data['approvedBy'], $data['officerNote']);
        $stmt = $pdo->prepare('INSERT INTO portal_proformas (id,user_id,data) VALUES (?,?,?)');
        $stmt->execute([$data['id'], $user['id'], json_encode($data,JSON_UNESCAPED_UNICODE)]);
    } elseif (($input['action'] ?? '') === 'status') {
        requireOfficer();
        if (!in_array($input['status'] ?? '', ['ONAYLANDI','REDDEDILDI'])) failRequest(422,'Geçersiz durum.');
        $stmt = $pdo->prepare('SELECT data FROM portal_proformas WHERE id = ?'); $stmt->execute([$input['id'] ?? '']);
        $raw = $stmt->fetchColumn(); if (!$raw) failRequest(404,'Proforma bulunamadı.');
        $data = json_decode($raw,true); $data['status']=$input['status']; $data['officerNote']=mb_substr($input['note'] ?? '',0,4000);
        $data['approvedAt']=date('Y-m-d H:i:s'); $data['approvedBy']=$user['name'];
        $pdo->prepare('UPDATE portal_proformas SET data = ? WHERE id = ?')->execute([json_encode($data,JSON_UNESCAPED_UNICODE),$data['id']]);
    } else failRequest(400,'Geçersiz işlem.');
    echo json_encode(['success'=>true,'data'=>$data],JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) { error_log($e->getMessage()); failRequest(500,'Proforma kaydedilemedi.'); }
