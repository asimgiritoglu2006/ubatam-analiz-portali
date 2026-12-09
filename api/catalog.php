<?php
/**
 * KATEGORİ / DENEY KATALOĞU
 *  GET  → admin'in sonradan eklediği kategori ve deneyleri döndürür (herkes okuyabilir)
 *  POST → kategori/deney ekler, günceller veya siler (yalnızca memur/admin)
 * Varsayılan 4 kategori (Tekstil, Kimyasal, Su/Atıksu, Deri) src/data/mockData.ts içindedir.
 */
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/session.php';
try {
    $pdo = getDbConnection();
    if (!$pdo) throw new Exception('Wamp veritabanına bağlanılamadı.');
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $result = ['categories' => [], 'tests' => []];
        foreach ($pdo->query('SELECT kind, data FROM portal_catalog ORDER BY id')->fetchAll() as $row) {
            $result[$row['kind']][] = json_decode($row['data'], true);
        }
        echo json_encode(['success' => true, 'data' => $result], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }
    requireOfficer();
    requireCsrf();
    $input = json_decode(file_get_contents('php://input'), true);
    $kind = $input['kind'] ?? '';
    $id = $input['id'] ?? '';
    if (!in_array($kind, ['categories', 'tests']) || !$id) throw new Exception('Geçersiz katalog kaydı.');
    if (($input['action'] ?? '') === 'delete') {
        $stmt = $pdo->prepare('DELETE FROM portal_catalog WHERE id = ? AND kind = ?');
        $stmt->execute([$kind . ':' . $id, $kind]);
    } else {
        $data = $input['data'] ?? [];
        if (($data['id'] ?? '') !== $id || !is_array($data)) throw new Exception('Geçersiz veri.');
        // Aynı id varsa günceller, yoksa ekler (UPSERT)
        $stmt = $pdo->prepare('INSERT INTO portal_catalog (id,kind,data) VALUES (?,?,?) ON DUPLICATE KEY UPDATE data = VALUES(data)');
        $stmt->execute([$kind . ':' . $id, $kind, json_encode($data, JSON_UNESCAPED_UNICODE)]);
    }
    echo json_encode(['success' => true]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}
