@echo off
chcp 65001 > nul
title UBATAM - Usak Universitesi Portali
color 0b

rem Bat dosyasi nereden acilirsa acilsin, once kendi klasorune gec
cd /d "%~dp0"

echo ======================================================================
echo          UBATAM - USAK UNIVERSITESI PORTALI
echo          Laboratuvar ve Analiz Yonetim Sistemi
echo ======================================================================
echo.

where node >nul 2>nul
if errorlevel 1 goto NONODE

rem Paketler zaten kuruluysa dogrudan baslat
if exist "node_modules\.bin\vite.cmd" goto RUN

echo [BILGI] Ilk calistirma: paketler yukleniyor, lutfen bekleyin...
call npm install --legacy-peer-deps
if errorlevel 1 goto INSTALLFAIL

:RUN
echo.
echo [BILGI] UBATAM baslatiliyor...
echo [BILGI] Sunucu hazir olunca tarayici otomatik acilacak: http://localhost:3000
echo [BILGI] Veritabanina kayit icin WAMP acik olmali. WAMP kapaliysa kayitlar tarayicida kalir.
echo [BILGI] Kapatmak icin CTRL+C yapin veya pencereyi kapatin.
echo.
call npm run dev -- --open
echo.
echo [BILGI] Sunucu durdu.
pause
exit /b 0

:NONODE
echo [HATA] Bilgisayarinizda Node.js kurulu gorunmuyor.
echo Lutfen once https://nodejs.org adresinden Node.js indirip kurun.
echo.
pause
exit /b 1

:INSTALLFAIL
echo.
echo [HATA] npm install basarisiz oldu. Yukaridaki hata mesajina bakin.
echo.
pause
exit /b 1
