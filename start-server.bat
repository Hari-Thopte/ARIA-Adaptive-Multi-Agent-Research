@echo off
title ARIA Research Tutor Server
cd /d "%~dp0"

echo ======================================================
echo    Starting ARIA Adaptive Multi-Agent Research Tutor
echo ======================================================
echo.

where node >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Node.js detected. Launching server.js...
    start http://localhost:3000
    node server.js
    goto end
)

where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Python detected. Launching server.py...
    start http://localhost:3000
    python server.py
    goto end
)

echo [INFO] Neither Node nor Python was found on PATH.
echo Launching index.html directly in browser with LocalStorage history mode...
start "" "index.html"

:end
pause
