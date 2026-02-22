@echo off
echo ---------------------------------------------------
echo 🤖 SHABANA STYLES AI CHATBOT STARTUP
echo ---------------------------------------------------
echo.
echo 📁 Navigation to server folder...
cd aunt-web-main\server 2>nul || cd server

echo 🧹 Cleaning up port 5001...
powershell -Command "Stop-Process -Id (Get-NetTCPConnection -LocalPort 5001 -ErrorAction SilentlyContinue).OwningProcess -Force -ErrorAction SilentlyContinue"

echo 🚀 Starting the AI server...
echo.
node chatbot.mjs
echo.
if %errorlevel% neq 0 (
    echo ❌ FAILED TO START! 
    echo Please make sure you have installed node dependencies.
    echo Run 'npm install express cors @google/generative-ai' in the server folder.
)
pause
