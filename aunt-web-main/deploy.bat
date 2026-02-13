@echo off
REM 🚀 Aunt Store Deployment Script for Windows

setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║         🚀 AUNT STORE - DEPLOYMENT WIZARD 🚀              ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Firebase CLI is installed
firebase --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Firebase CLI not found!
    echo Installing Firebase CLI globally...
    call npm install -g firebase-tools
    if errorlevel 1 (
        echo ❌ Failed to install Firebase CLI
        pause
        exit /b 1
    )
    echo ✅ Firebase CLI installed successfully
)

echo ✅ Firebase CLI version:
firebase --version
echo.

REM Step 1: Check authentication
echo ========================================
echo STEP 1: Firebase Authentication
echo ========================================
echo.

firebase projects:list >nul 2>&1
if errorlevel 1 (
    echo ⚠️  You're not logged in to Firebase
    echo Opening browser for authentication...
    call firebase login
)

echo ✅ Authentication verified
echo.

REM Step 2: Build frontend
echo ========================================
echo STEP 2: Building React Frontend
echo ========================================
echo.

cd client
if errorlevel 1 (
    echo ❌ Failed to navigate to client folder
    pause
    exit /b 1
)

echo Running: npm run build...
call npm run build
if errorlevel 1 (
    echo ❌ Build failed
    cd ..
    pause
    exit /b 1
)

echo ✅ Frontend build complete
echo.

cd ..

REM Step 3: Deploy to Firebase Hosting
echo ========================================
echo STEP 3: Deploying to Firebase Hosting
echo ========================================
echo.

echo Deploying frontend to: https://shabana-styles.web.app
call firebase deploy --only hosting

if errorlevel 1 (
    echo ❌ Hosting deployment failed
    pause
    exit /b 1
)

echo ✅ Frontend deployed successfully!
echo.

REM Step 4: Summary
echo ========================================
echo ✅ DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Your app is live at:
echo 📍 https://shabana-styles.web.app
echo.
echo Firebase Console:
echo 📍 https://console.firebase.google.com/project/shabana-styles
echo.
echo Realtime Database:
echo 📍 https://shabana-styles-default-rtdb.firebaseio.com
echo.
echo Next steps:
echo 1. Open https://shabana-styles.web.app in your browser
echo 2. Click "Admin" and login with your Firebase credentials
echo 3. Test adding/editing products
echo.
pause
