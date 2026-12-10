<?php
/**
 * UBATAM - Uşak Üniversitesi
 * XAMPP MySQL Analiz Başvuruları API Uç Noktası (RESTful API)
 */

header('Content-Type: application/json; charset=utf-8');

header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/session.php';
// Bu dosyadaki tüm işlemler için giriş zorunludur
$user = requireUser();

$pdo = getDbConnection();

if (!$pdo) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'MySQL veritabanı bağlantısı kurulamadı. Lütfen XAMPP MySQL servisinin çalıştığından emin olun.',
        'database_status' => 'DISCONNECTED'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST') requireCsrf();

// İstek gövdesini (JSON) çözümle
$rawInput = file_get_contents('php://input');
$inputData = json_decode($rawInput, true);
if (!is_array($inputData)) {
    $inputData = $_POST;
}

$action = isset($_GET['action']) ? $_GET['action'] : (isset($inputData['action']) ? $inputData['action'] : '');

if (in_array($action, ['seed_demo', 'clear'])) failRequest(410, 'Demo işlemleri kaldırıldı.');
// Yetki kontrolü: durum güncelleme, silme, istatistik ve numune kabul yalnızca memur/admin içindir
if (in_array($action, ['update_status', 'delete', 'stats', 'intake'])) requireOfficer();
if ($method === 'POST' && !in_array($action, ['create', 'update_status', 'delete', 'intake'])) failRequest(400, 'Geçersiz işlem.');

// ------------------------------------------------------------------------------
// 1. GET İSTEKLERİ: Başvuruları Listeleme, İstatistik veya Bağlantı Testi
// ------------------------------------------------------------------------------
if ($method === 'GET') {
    
    // Test Aksiyonu: Veritabanı durumunu kontrol et
    if ($action === 'test_db') {
        try {
            $stmt = $pdo->prepare("SELECT COUNT(*) FROM applications" . ($user['role'] === 'officer' ? '' : ' WHERE user_id = ?'));
            $stmt->execute($user['role'] === 'officer' ? [] : [$user['id']]);
            $appCount = (int)$stmt->fetchColumn();
            
            $testsStmt = $pdo->query("SELECT COUNT(*) FROM `lab_tests`");
            $testsCount = (int)$testsStmt->fetchColumn();

            echo json_encode([
                'success' => true,
                'status' => 'CONNECTED',
                'database' => 'ubatam_db',
                'server' => 'XAMPP MySQL / MariaDB (localhost:3306)',
                'application_count' => $appCount,
                'lab_tests_count' => $testsCount,
                'message' => 'XAMPP MySQL veritabanı bağlantısı başarıyla sağlandı.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (Exception $e) {
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            exit;
        }
    }

    // İstatistik Özeti
    if ($action === 'stats') {
        try {
            $total = (int)$pdo->query("SELECT COUNT(*) FROM `applications`")->fetchColumn();
            $pending = (int)$pdo->query("SELECT COUNT(*) FROM `applications` WHERE status = 'ONAY_BEKLIYOR'")->fetchColumn();
            $inLab = (int)$pdo->query("SELECT COUNT(*) FROM `applications` WHERE status = 'ANALIZDE'")->fetchColumn();
            $completed = (int)$pdo->query("SELECT COUNT(*) FROM `applications` WHERE status = 'TAMAMLANDI'")->fetchColumn();

            echo json_encode([
                'success' => true,
                'stats' => [
                    'total' => $total,
                    'pending' => $pending,
                    'in_lab' => $inLab,
                    'completed' => $completed
                ]
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (Exception $e) {
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            exit;
        }
    }

    // Başvuru Listeleme (Filtre ve Arama Destekli)
    try {
        $sql = "SELECT * FROM `applications` WHERE 1=1";
        $params = [];
        if ($user['role'] !== 'officer') { $sql .= ' AND user_id = :owner'; $params[':owner'] = $user['id']; }

        if (!empty($_GET['status']) && $_GET['status'] !== 'TUMU') {
            $sql .= " AND `status` = :status";
            $params[':status'] = $_GET['status'];
        }

        if (!empty($_GET['search'])) {
            $sql .= " AND (`application_no` LIKE :search OR `customer_name` LIKE :search2 OR `test_name` LIKE :search3 OR `device` LIKE :search4)";
            foreach ([':search', ':search2', ':search3', ':search4'] as $key) $params[$key] = '%' . $_GET['search'] . '%';
        }

        $sql .= " ORDER BY `created_at` DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        // JS camelCase formatına eşle
        $formatted = array_map(function($r) {
            return [
                'id' => $r['id'],
                'applicationNo' => $r['application_no'],
                'createdAt' => date('Y-m-d H:i:s', strtotime($r['created_at'])),
                'category' => $r['category'],
                'formData' => json_decode($r['form_data'] ?? '{}', true),
                'testId' => $r['test_id'],
                'testName' => $r['test_name'],
                'device' => $r['device'],
                'sampleCount' => (int)$r['sample_count'],
                'sampleState' => $r['sample_state'],
                'sampleStorage' => $r['sample_storage'],
                'sampleHazard' => $r['sample_hazard'],
                'customerName' => $r['customer_name'],
                'customerTc' => $r['customer_tc'],
                'customerOrg' => $r['customer_org'],
                'customerEmail' => $r['customer_email'],
                'customerPhone' => $r['customer_phone'],
                'billingType' => $r['billing_type'],
                'billingAddress' => $r['billing_address'],
                'discountType' => $r['discount_type'],
                'discountRate' => (float)$r['discount_rate'],
                'grossPrice' => (float)$r['gross_price'],
                'netPrice' => (float)$r['net_price'],
                'vatPrice' => (float)$r['vat_price'],
                'totalPrice' => (float)$r['total_price'],
                'status' => $r['status'],
                'statusText' => $r['status_text'],
                'officerNote' => $r['officer_note']
            ];
        }, $rows);

        echo json_encode([
            'success' => true,
            'source' => 'MYSQL_DATABASE',
            'count' => count($formatted),
            'data' => $formatted
        ], JSON_UNESCAPED_UNICODE);
        exit;
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        exit;
    }
}

// ------------------------------------------------------------------------------
// 2. POST İSTEKLERİ: INSERT (Yeni Kayıt), UPDATE (Onay/Red), DELETE veya DEMO
// ------------------------------------------------------------------------------
if ($method === 'POST') {

    // A) Sunum Modu: Örnek Veri Yükleme (Seed)
    if ($action === 'seed_demo') {
        try {
            $pdo->exec("TRUNCATE TABLE `applications`");

            $stmt = $pdo->prepare("INSERT INTO `applications` (
                `id`, `application_no`, `created_at`, `test_id`, `test_name`, `device`,
                `sample_count`, `sample_state`, `customer_name`, `customer_org`,
                `customer_email`, `customer_phone`, `discount_type`, `discount_rate`,
                `gross_price`, `net_price`, `vat_price`, `total_price`, `status`, `status_text`
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

            $now = date('Y-m-d H:i:s');
            
            // 1. Örnek: XRD - Tamamlandı
            $stmt->execute([
                'app-sample-1', 'UBATAM-2026-081', $now, 't1', 'X-Işını Kırınımı (XRD)', 'Rigaku SmartLab',
                2, 'KATI', 'Doç. Dr. Ahmet Yılmaz', 'Uşak Üniversitesi',
                'ahmet.yilmaz@usak.edu.tr', '0532 111 22 33', 'USAK_UNI', 0.40,
                2500.00, 1500.00, 300.00, 1800.00, 'TAMAMLANDI', 'Rapor Hazır (Tamamlandı)'
            ]);

            // 2. Örnek: SEM - Analizde
            $stmt->execute([
                'app-sample-2', 'UBATAM-2026-082', $now, 't2', 'Taramalı Elektron Mikroskobu (SEM-EDX)', 'JEOL JSM-IT500',
                1, 'TOZ', 'Araştırmacı Zeynep Kaya', 'Uşak Üniversitesi',
                'zeynep.kaya@usak.edu.tr', '0544 333 44 55', 'USAK_UNI', 0.40,
                2800.00, 1680.00, 336.00, 2016.00, 'ANALIZDE', 'Cihazda Analiz Ediliyor'
            ]);

            // 3. Örnek: GC-MS - Onay Bekliyor
            $stmt->execute([
                'app-sample-3', 'UBATAM-2026-083', $now, 't4', 'Gaz Kromatografisi Kütle Spektrometresi', 'Agilent 7890B/5977A',
                3, 'SIVI', 'Uşak Seramik Ar-Ge A.Ş.', 'Sanayi Firması',
                'arge@usakseramik.com.tr', '0276 255 10 20', 'OZEL', 0.00,
                9600.00, 9600.00, 1920.00, 11520.00, 'ONAY_BEKLIYOR', 'Memur Onayı Bekliyor'
            ]);

            echo json_encode([
                'success' => true,
                'message' => 'Örnek sunum verileri MySQL veritabanına başarıyla yüklendi.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            exit;
        }
    }

    // B) Teslimat Şartı: Tüm Verileri Temizle (Truncate)
    if ($action === 'clear') {
        try {
            $pdo->exec("TRUNCATE TABLE `applications`");
            $pdo->exec("TRUNCATE TABLE `officer_logs`");

            echo json_encode([
                'success' => true,
                'message' => 'Veritabanı temizlendi. Sistem teslimat için hazır boş hale getirildi.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            exit;
        }
    }

    // C) Memur Durum Güncellemesi (Onayla / Reddet / Şartlı Kabul)
    if ($action === 'update_status') {
        $id = $inputData['id'] ?? '';
        $newStatus = $inputData['status'] ?? 'ONAY_BEKLIYOR';
        $statusText = $inputData['statusText'] ?? '';
        $officerNote = $inputData['note'] ?? '';

        if (empty($id)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Başvuru ID gereklidir.']);
            exit;
        }

        if ($newStatus === 'KABUL_EDILDI') {
            $chk = $pdo->prepare('SELECT form_data FROM applications WHERE id = ?'); $chk->execute([$id]);
            $fd = json_decode($chk->fetchColumn() ?: '[]', true) ?: [];
            if (($fd['numuneKabul']['durum'] ?? '') !== 'KABUL') failRequest(409, 'Önce Analiz Talep Formu üzerinden numune kabulü yapılmalıdır.');
        }
        try {
            $stmt = $pdo->prepare("UPDATE `applications` SET `status` = :status, `status_text` = :status_text, `officer_note` = :note WHERE `id` = :id");
            $stmt->execute([
                ':status' => $newStatus,
                ':status_text' => $statusText,
                ':note' => $officerNote,
                ':id' => $id
            ]);

            // Günlüğü kaydet
            $logStmt = $pdo->prepare("INSERT INTO `officer_logs` (`application_id`, `action`, `note`) VALUES (?, ?, ?)");
            $logStmt->execute([$id, $newStatus, $officerNote]);

            echo json_encode([
                'success' => true,
                'message' => 'Başvuru durumu MySQL üzerinde güncellendi.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            exit;
        }
    }

    // C2) P.02-FR.01 Numune Kabul / Red (yalnızca memur)
    if ($action === 'intake') {
        $id = $inputData['id'] ?? '';
        $decision = $inputData['decision'] ?? '';
        $reason = mb_substr(trim($inputData['reason'] ?? ''), 0, 1000);
        $approved = is_array($inputData['approvedParams'] ?? null) ? array_values(array_filter($inputData['approvedParams'], 'is_string')) : [];
        if (!$id || !in_array($decision, ['KABUL', 'RED'], true)) failRequest(422, 'Kabul veya red seçiniz.');
        if ($decision === 'RED' && $reason === '') failRequest(422, 'Red edilme açıklaması zorunludur.');
        $stmt = $pdo->prepare('SELECT form_data FROM applications WHERE id = ?');
        $stmt->execute([$id]);
        $raw = $stmt->fetchColumn();
        if ($raw === false) failRequest(404, 'Başvuru bulunamadı.');
        $form = json_decode($raw ?: '[]', true) ?: [];
        // Numune kabul personelinin imza resmi (yüklediyse) forma kopyalanır
        $form['numuneKabul'] = ['durum' => $decision, 'aciklama' => $reason, 'onayliParametreler' => $approved, 'personel' => $user['name'], 'tarih' => date('Y-m-d H:i'), 'imza' => userSignature($pdo, (int)$user['id'])];
        $pdo->prepare('UPDATE applications SET form_data = ? WHERE id = ?')->execute([json_encode($form, JSON_UNESCAPED_UNICODE), $id]);
        $pdo->prepare('INSERT INTO officer_logs (application_id, action, officer_name, note) VALUES (?, ?, ?, ?)')->execute([$id, 'NUMUNE_' . $decision, $user['name'], $reason]);
        echo json_encode(['success' => true, 'numuneKabul' => $form['numuneKabul']], JSON_UNESCAPED_UNICODE);
        exit;
    }

    // D) Başvuru Silme
    if ($action === 'delete') {
        $id = $inputData['id'] ?? ($_GET['id'] ?? '');
        if (empty($id)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Silinecek ID belirtilmedi.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("DELETE FROM `applications` WHERE `id` = :id");
            $stmt->execute([':id' => $id]);

            echo json_encode([
                'success' => true,
                'message' => 'Başvuru MySQL veritabanından silindi.'
            ], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
            exit;
        }
    }

    // E) YENİ ANALİZ BAŞVURUSU (INSERT İŞLEMİ)
    // Bu kısım kullanıcının formdan gönderdiği veriyi doğrudan MySQL'e INSERT eder.
    try {
        $id = 'app-' . bin2hex(random_bytes(12));
        $appNo = 'UBATAM-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(5)));
        $createdAt = date('Y-m-d H:i:s');

        $testId = $inputData['testId'] ?? 't1';
        $testName = $inputData['testName'] ?? 'X-Işını Kırınımı (XRD)';
        $device = $inputData['device'] ?? 'Rigaku SmartLab';
        
        $sampleCount = (int)($inputData['sampleCount'] ?? 1);
        $sampleState = $inputData['sampleState'] ?? 'KATI';
        $sampleStorage = $inputData['sampleStorage'] ?? 'ODA';
        $sampleHazard = $inputData['sampleHazard'] ?? 'TEHLIKESIZ';
        
        $customerName = $user['role'] === 'officer' ? trim($inputData['customerName'] ?? '') : $user['name'];
        $customerTc = trim($inputData['customerTc'] ?? '');
        $customerOrg = trim($inputData['customerOrg'] ?? 'Uşak Üniversitesi');
        $customerEmail = $user['role'] === 'officer' ? trim($inputData['customerEmail'] ?? '') : $user['email'];
        $customerPhone = trim($inputData['customerPhone'] ?? '');
        if (empty($customerPhone)) {
            $customerPhone = '0532 000 00 00';
        }
        $billingType = $inputData['billingType'] ?? 'BIREYSEL';
        $billingAddress = trim($inputData['billingAddress'] ?? 'Uşak Üniversitesi Kampüsü');

        $discountType = $inputData['discountType'] ?? 'USAK_UNI';
        $discountRate = (float)($inputData['discountRate'] ?? 0.40);
        $grossPrice = (float)($inputData['grossPrice'] ?? 0);
        $netPrice = (float)($inputData['netPrice'] ?? 0);
        $vatPrice = (float)($inputData['vatPrice'] ?? 0);
        $totalPrice = (float)($inputData['totalPrice'] ?? 0);

        if (empty($customerName) || empty($customerEmail)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'error' => 'Ad Soyad ve E-posta alanları zorunludur.']);
            exit;
        }

        $sql = "INSERT INTO `applications` (
            `id`, `application_no`, `created_at`, `test_id`, `test_name`, `device`, `category`, `form_data`, `user_id`,
            `sample_count`, `sample_state`, `sample_storage`, `sample_hazard`,
            `customer_name`, `customer_tc`, `customer_org`, `customer_email`, `customer_phone`,
            `billing_type`, `billing_address`, `discount_type`, `discount_rate`,
            `gross_price`, `net_price`, `vat_price`, `total_price`, `status`, `status_text`
        ) VALUES (
            :id, :app_no, :created_at, :test_id, :test_name, :device, :category, :form_data, :user_id,
            :sample_count, :sample_state, :sample_storage, :sample_hazard,
            :customer_name, :customer_tc, :customer_org, :customer_email, :customer_phone,
            :billing_type, :billing_address, :discount_type, :discount_rate,
            :gross_price, :net_price, :vat_price, :total_price, 'ONAY_BEKLIYOR', 'Memur Onayı Bekliyor'
        )";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ':id' => $id,
            ':app_no' => $appNo,
            ':created_at' => $createdAt,
            ':test_id' => $testId,
            ':test_name' => $testName,
            ':device' => $device,
            ':user_id' => $user['id'],
            ':category' => $inputData['category'] ?? '',
            ':form_data' => json_encode(array_merge(
                array_diff_key(is_array($inputData['formData'] ?? null) ? $inputData['formData'] : [], ['numuneKabul' => 1, 'musteriImza' => 1]),
                ['musteriImza' => null] // müşteriler imza resmi yüklemez; başvuru portal üzerinden elektronik onaylıdır
            ), JSON_UNESCAPED_UNICODE),
            ':sample_count' => $sampleCount,
            ':sample_state' => $sampleState,
            ':sample_storage' => $sampleStorage,
            ':sample_hazard' => $sampleHazard,
            ':customer_name' => $customerName,
            ':customer_tc' => $customerTc,
            ':customer_org' => $customerOrg,
            ':customer_email' => $customerEmail,
            ':customer_phone' => $customerPhone,
            ':billing_type' => $billingType,
            ':billing_address' => $billingAddress,
            ':discount_type' => $discountType,
            ':discount_rate' => $discountRate,
            ':gross_price' => $grossPrice,
            ':net_price' => $netPrice,
            ':vat_price' => $vatPrice,
            ':total_price' => $totalPrice
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Analiz başvurusu MySQL veritabanına başarıyla INSERT edildi.',
            'id' => $id,
            'applicationNo' => $appNo
        ], JSON_UNESCAPED_UNICODE);
        exit;
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Veritabanı kayıt hatası: ' . $e->getMessage()]);
        exit;
    }
}
