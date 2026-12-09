<?php
/**
 * İyzico Checkout Form (Ortak Ödeme Sayfası) istemcisi — harici kütüphane gerektirmez.
 * Kart bilgileri UBATAM sunucusuna hiç gelmez; müşteri kartını İyzico'nun güvenli sayfasına girer.
 * Kimlik doğrulama: IYZWSv2 (HMAC-SHA256)
 */

// API anahtarlarını iyzico_config.php dosyasından okur; dosya yoksa veya örnek değerler duruyorsa null döner
function iyzicoConfig(): ?array {
    $file = __DIR__ . '/iyzico_config.php';
    if (!is_file($file)) return null;
    $cfg = require $file;
    if (!is_array($cfg) || empty($cfg['api_key']) || empty($cfg['secret_key']) || str_contains($cfg['api_key'], 'XXXX')) return null;
    $cfg['base_url'] = rtrim($cfg['base_url'] ?? 'https://sandbox-api.iyzipay.com', '/');
    return $cfg;
}

// İyzico'ya imzalı POST isteği atar.
// İmza = HMAC-SHA256( rastgeleAnahtar + adres + istekGövdesi , gizliAnahtar )
function iyzicoRequest(array $cfg, string $uriPath, array $body): array {
    $json = json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $random = bin2hex(random_bytes(8)) . (string)hrtime(true);
    $signature = bin2hex(hash_hmac('sha256', $random . $uriPath . $json, $cfg['secret_key'], true));
    $auth = 'IYZWSv2 ' . base64_encode('apiKey:' . $cfg['api_key'] . '&randomKey:' . $random . '&signature:' . $signature);
    $ch = curl_init($cfg['base_url'] . $uriPath);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $json,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Accept: application/json', 'Authorization: ' . $auth, 'x-iyzi-rnd: ' . $random],
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    // Wamp/Windows'ta PHP'nin CA paketi yoksa Windows sertifika deposunu kullan (doğrulama kapatılmaz)
    if (defined('CURLSSLOPT_NATIVE_CA')) curl_setopt($ch, CURLOPT_SSL_OPTIONS, CURLSSLOPT_NATIVE_CA);
    $res = curl_exec($ch);
    $err = curl_error($ch);
    if ($res === false) return ['status' => 'failure', 'errorMessage' => 'İyzico sunucusuna bağlanılamadı: ' . $err];
    $data = json_decode($res, true);
    return is_array($data) ? $data : ['status' => 'failure', 'errorMessage' => 'İyzico yanıtı okunamadı.'];
}

// İyzico tutarları "1250.00" biçiminde metin olarak ister
function iyzicoPrice(float $amount): string {
    return number_format($amount, 2, '.', '');
}

/** Sitenin kök adresi (örn. http://192.168.1.109/ubatam) — callback adresi için */
function iyzicoAppUrl(array $cfg): string {
    if (!empty($cfg['app_url'])) return rtrim($cfg['app_url'], '/');
    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    $host = $_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? 'localhost';
    $dir = rtrim(str_replace('\\', '/', dirname(dirname($_SERVER['SCRIPT_NAME'] ?? '/ubatam/api/x.php'))), '/');
    return ($https ? 'https' : 'http') . '://' . $host . $dir;
}
