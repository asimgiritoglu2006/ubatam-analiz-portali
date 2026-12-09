@echo off
rem ======================================================================
rem  UBATAM SUNUM BASLATICI
rem  1) WampServer kapaliysa acar
rem  2) Site cevap verene kadar bekler (en fazla ~60 sn)
rem  3) Siteyi tarayicida, kodlari Visual Studio Code'da acar
rem ======================================================================
chcp 65001 > nul
title UBATAM Sunum Baslatici
cd /d "%~dp0"

tasklist /FI "IMAGENAME eq wampmanager.exe" | find /I "wampmanager.exe" > nul
if errorlevel 1 (
  echo [BILGI] WampServer baslatiliyor...
  start "" "C:\wamp64\wampmanager.exe"
) else (
  echo [BILGI] WampServer zaten acik.
)

echo [BILGI] Site hazir olana kadar bekleniyor...
powershell -NoProfile -Command "for($i=0;$i -lt 30;$i++){try{$r=Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 'http://localhost/ubatam/api/auth.php';if($r.StatusCode -eq 200){exit 0}}catch{};Start-Sleep 2};exit 1"
if errorlevel 1 (
  echo [UYARI] Site 60 saniyede acilmadi. Wamp simgesinin yesil oldugunu kontrol edin.
) else (
  echo [TAMAM] Site calisiyor.
)

start "" "http://localhost/ubatam/"
if exist "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" (
  start "" "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" "%~dp0."
) else (
  start "" code "%~dp0."
)
ping -n 4 127.0.0.1 > nul
