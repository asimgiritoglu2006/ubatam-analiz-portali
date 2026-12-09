<?php
/**
 * P.04-FR.01 Müşteri Memnuniyeti Ölçme ve Değerlendirme Formu
 * Müşteri anketi doldurur; memur/admin tüm anketleri görür ve DF (düzeltici faaliyet) bölümünü doldurur.
 */
require_once __DIR__ . '/session.php';
header('Content-Type: application/json; charset=utf-8');
$user = requireUser();
$pdo = getDbConnection();
if (!$pdo) failRequest(503, 'Veritabanına ulaşılamıyor.');

const SURVEY_QUESTION_COUNT = 15;
const SURVEY_SCORES = ['COK_IYI', 'IYI', 'ORTA', 'KOTU', 'COK_KOTU'];

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $isOfficer = $user['role'] === 'officer';
        $stmt = $pdo->prepare('SELECT s.id, s.data, s.created_at, u.name, u.email FROM portal_surveys s JOIN portal_users u ON u.id = s.user_id'
            . ($isOfficer ? '' : ' WHERE s.user_id = ?') . ' ORDER BY s.created_at DESC');
        $stmt->execute($isOfficer ? [] : [$user['id']]);
        $rows = array_map(function ($r) {
            $d = json_decode($r['data'], true) ?: [];
            $d['id'] = (int)$r['id']; $d['createdAt'] = $r['created_at'];
            $d['customerName'] = $d['customerName'] ?? $r['name']; $d['email'] = $d['email'] ?? $r['email'];
            return $d;
        }, $stmt->fetchAll());
        echo json_encode(['success' => true, 'data' => $rows], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') failRequest(405, 'Desteklenmeyen işlem.');
    requireCsrf();
    $input = json_decode(file_get_contents('php://input'), true) ?: [];
    $action = $input['action'] ?? '';

    // Müşteri anketi gönderir: 15 sorunun hepsi cevaplanmış ve her cevap geçerli bir puan olmalı
    if ($action === 'create') {
        $answers = $input['answers'] ?? null;
        if (!is_array($answers) || count($answers) !== SURVEY_QUESTION_COUNT) failRequest(422, 'Lütfen tüm soruları cevaplayınız.');
        foreach ($answers as $a) if (!in_array($a, SURVEY_SCORES, true)) failRequest(422, 'Lütfen tüm soruları cevaplayınız.');
        // Metin alanları belirli uzunlukta kesilir (aşırı uzun veri kaydedilmesin)
        $clip = fn($k, $n) => mb_substr(trim((string)($input[$k] ?? '')), 0, $n);
        $data = [
            'customerName' => $clip('customerName', 160) ?: $user['name'],
            'address' => $clip('address', 300), 'phone' => $clip('phone', 40), 'fax' => $clip('fax', 40),
            'email' => $clip('email', 254) ?: $user['email'],
            'relatedNo' => $clip('relatedNo', 60),
            'answers' => array_values($answers),
            'comments' => $clip('comments', 3000),
            'lab' => null,
        ];
        $pdo->prepare('INSERT INTO portal_surveys (user_id, data) VALUES (?, ?)')->execute([$user['id'], json_encode($data, JSON_UNESCAPED_UNICODE)]);
        echo json_encode(['success' => true, 'id' => (int)$pdo->lastInsertId()], JSON_UNESCAPED_UNICODE);
        exit;
    }

    if ($action === 'lab') {
        // "Bu bölüm laboratuvar tarafından doldurulacaktır": DF açıldı mı, DF No, Kalite Yöneticisi
        requireOfficer();
        $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
        $stmt = $pdo->prepare('SELECT data FROM portal_surveys WHERE id = ?'); $stmt->execute([$id]);
        $raw = $stmt->fetchColumn(); if ($raw === false) failRequest(404, 'Anket bulunamadı.');
        $dfOpened = !empty($input['dfOpened']);
        $dfNo = mb_substr(trim((string)($input['dfNo'] ?? '')), 0, 40);
        if ($dfOpened && $dfNo === '') failRequest(422, 'DF açıldıysa DF numarasını giriniz.');
        $data = json_decode($raw, true) ?: [];
        $data['lab'] = ['dfOpened' => $dfOpened, 'dfNo' => $dfOpened ? $dfNo : '', 'qualityManager' => $user['name'], 'date' => date('Y-m-d')];
        $pdo->prepare('UPDATE portal_surveys SET data = ? WHERE id = ?')->execute([json_encode($data, JSON_UNESCAPED_UNICODE), $id]);
        echo json_encode(['success' => true, 'lab' => $data['lab']], JSON_UNESCAPED_UNICODE);
        exit;
    }
    failRequest(400, 'Geçersiz işlem.');
} catch (Throwable $e) {
    error_log('UBATAM surveys: ' . $e->getMessage());
    failRequest(500, 'Anket kaydedilemedi.');
}
