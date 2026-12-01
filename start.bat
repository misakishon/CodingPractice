@echo off
setlocal
cd /d "%~dp0"

set PORT=8080
echo =========================================================
echo   Online Console PHP — Full Course Workbench
echo   Pure .html Frontend + Pure PHP ^& SQLite Backend
echo =========================================================
echo.
echo Opening http://127.0.0.1:%PORT%/index.html ...
start "" "http://127.0.0.1:%PORT%/index.html"
php -S 127.0.0.1:%PORT% router.php
