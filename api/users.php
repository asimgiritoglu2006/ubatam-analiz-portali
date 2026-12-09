<?php
/**
 * KULLANICI / YETKİ YÖNETİMİ (yalnızca admin)
 *  GET  → tüm kullanıcıları listeler
 *  POST → bir kullanıcıyı memur yapar veya müşteriye geri çevirir
 * Her yetki değişikliği user_role_logs tablosuna kaydedilir (kim, kimi, ne zaman değiştirdi).
 */
require_once __DIR__ . '/session.php';
header('Content-Type: application/json; charset=utf-8');
$actor = requireUser();
if ($actor['accountRole'] !== 'admin' || $actor['role'] !== 'officer') failRequest(403, 'Kullanıcı yetkilerini yalnızca admin yönetebilir.');
$pdo = getDbConnection();
try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $rows = $pdo->query('SELECT id, name, email, role, created_at FROM portal_users ORDER BY name, id')->fetchAll();
        echo json_encode(['success'=>true, 'data'=>$rows], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') failRequest(405, 'Desteklenmeyen işlem.');
    requireCsrf();
    $input = json_decode(file_get_contents('php://input'),true) ?: [];
    $id = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
    $role = $input['role'] ?? '';
    if (!$id || !in_array($role,['customer','officer'],true)) failRequest(422,'Müşteri veya memur rolü seçiniz.');
    // Admin kendi yetkisini değiştiremez, admin hesabı da bu ekrandan düşürülemez
    if ((int)$actor['id'] === $id) failRequest(403,'Kendi admin yetkinizi değiştiremezsiniz.');
    // FOR UPDATE + transaction: aynı anda iki değişiklik çakışmasın
    $pdo->beginTransaction();
    $stmt = $pdo->prepare('SELECT role FROM portal_users WHERE id = ? FOR UPDATE');
    $stmt->execute([$id]); $old = $stmt->fetchColumn();
    if (!$old || $old === 'admin') {
        $pdo->rollBack(); failRequest($old ? 403 : 404, $old ? 'Admin hesabının yetkisi bu ekrandan değiştirilemez.' : 'Kullanıcı bulunamadı.');
    }
    if ($old !== $role) {
        $pdo->prepare('UPDATE portal_users SET role = ? WHERE id = ?')->execute([$role,$id]);
        $pdo->prepare('INSERT INTO user_role_logs (actor_id,user_id,old_role,new_role) VALUES (?,?,?,?)')->execute([$actor['id'],$id,$old,$role]);
    }
    $pdo->commit();
    echo json_encode(['success'=>true],JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    error_log($e->getMessage()); failRequest(500,'Yetki değişikliği kaydedilemedi.');
}
