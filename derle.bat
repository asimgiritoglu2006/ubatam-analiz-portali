@echo off
chcp 65001 > nul
title UBATAM - Derleme - WAMP icin
color 0b

rem Bat dosyasi nereden acilirsa acilsin, once kendi klasorune gec
cd /d "%~dp0"

echo ======================================================================
echo          UBATAM - SITEYI DERLE - WAMP ve XAMPP icin
echo ======================================================================
echo.
echo Bu islem, localhost/ubatam adresinden acilan surumu guncel kodla yeniler.
echo.

where node >nul 2>nul
if errorlevel 1 goto NONODE

if exist "node_modules\.bin\vite.cmd" goto BUILD

echo [BILGI] Paketler yukleniyor, lutfen bekleyin...
call npm install --legacy-peer-deps
if errorlevel 1 goto FAIL

:BUILD
echo.
echo [BILGI] Site derleniyor, lutfen bekleyin...
call npm run build
if errorlevel 1 goto FAIL

echo.
echo [TAMAM] Derleme bitti.
echo WAMP calisirken su adresi acin: http://localhost/ubatam/
echo Sayfa eski gorunuyorsa tarayicida CTRL+F5 yapin.
echo.
pause
exit /b 0

:NONODE
echo [HATA] Bilgisayarinizda Node.js kurulu gorunmuyor.
echo Lutfen once https://nodejs.org adresinden Node.js indirip kurun.
echo.
pause
exit /b 1

:FAIL
echo.
echo [HATA] Islem basarisiz oldu. Yukaridaki hata mesajina bakin.
echo.
pause
exit /b 1
