@echo off
chcp 65001 > nul
echo ========================================
echo    単語テストPWAアプリ - ローカルサーバー
echo ========================================
echo.
echo サーバーを起動中...
echo.
echo アクセス方法:
echo   PC: http://localhost:8080
echo   スマホ: http://[PCのIPアドレス]:8080
echo.
echo サーバーを停止するには Ctrl+C を押してください
echo.
echo ========================================
echo.

cd /d "%~dp0"
python -m http.server 8080
