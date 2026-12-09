<?php
/**
 * İyzico ayarları — ÖRNEK DOSYA
 *
 * 1) Bu dosyayı aynı klasöre "iyzico_config.php" adıyla kopyalayın.
 * 2) https://sandbox-merchant.iyzipay.com adresinden ücretsiz test (sandbox) hesabı açın.
 *    Ayarlar → Firma Ayarları → API Anahtarları bölümündeki değerleri aşağıya yazın.
 * 3) Canlıya geçerken base_url'i https://api.iyzipay.com yapın ve canlı anahtarları girin.
 *
 * iyzico_config.php .gitignore içindedir; gerçek anahtarlar GitHub'a gönderilmez.
 */
return [
    'api_key'    => 'sandbox-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'secret_key' => 'sandbox-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
    'base_url'   => 'https://sandbox-api.iyzipay.com',
    // Boş bırakılırsa sitenin adresi otomatik bulunur (örn. http://localhost/ubatam)
    'app_url'    => '',
];
