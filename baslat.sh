#!/bin/bash

echo "======================================================================"
echo "         UBATAM - UŞAK ÜNİVERSİTESİ PORTALI"
echo "         Laboratuvar ve Analiz Yönetim Sistemi"
echo "======================================================================"
echo ""

if ! command -v node &> /dev/null
then
    echo "[HATA] Bilgisayarınızda Node.js kurulu görünmüyor!"
    echo "Lütfen https://nodejs.org adresinden Node.js kurun."
    echo "Veya klasördeki PROJE_SUNUMU.html dosyasını tarayıcınızda açarak sunum yapabilirsiniz."
    exit 1
fi

if [ ! -d "node_modules" ]; then
    echo "[BİLGİ] Bağımlılıklar yükleniyor (npm install)..."
    npm install --legacy-peer-deps
fi

echo "[BİLGİ] UBATAM Başlatılıyor (http://localhost:3000)..."

# --open: sunucu hazır olunca tarayıcı otomatik açılır
npm run dev -- --open
