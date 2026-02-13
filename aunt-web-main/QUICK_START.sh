#!/bin/bash
# Firebase Admin Setup - Quick Reference

echo "🔥 Firebase Admin Setup Steps"
echo "=============================="
echo ""

echo "STEP 1: Frontend - Update Firebase Config"
echo "File: client/src/config/firebase.js"
echo "- Get credentials from Firebase Console > Project Settings"
echo "- Fill in apiKey, projectId, databaseURL, etc."
echo ""

echo "STEP 2: Firebase Console - Enable Authentication"
echo "- Go to Authentication > Sign-in method"
echo "- Enable Email/Password"
echo "- Create admin user account"
echo ""

echo "STEP 3: Backend - Setup"
echo "Run these commands:"
echo "  cd server"
echo "  npm install"
echo ""

echo "STEP 4: Download Service Account"
echo "- Firebase Console > Project Settings > Service Accounts"
echo "- Generate New Private Key"
echo "- Save as: server/serviceAccountKey.json"
echo ""

echo "STEP 5: Setup Environment"
echo "  cp server/.env.example server/.env"
echo "- Fill in FIREBASE_DATABASE_URL"
echo ""

echo "STEP 6: Set Admin Claim (ONE TIME ONLY)"
echo "  cd server"
echo "  npm run set-admin"
echo ""

echo "STEP 7: Admin Must Re-Login"
echo "⚠️  VERY IMPORTANT"
echo "- Admin user logs out of app"
echo "- Admin user logs back in"
echo "- Custom claims will now be active"
echo ""

echo "STEP 8: Test Login"
echo "  cd client"
echo "  npm start"
echo "- Click Admin in Navbar"
echo "- Enter Firebase email/password"
echo "- Should login successfully"
echo ""

echo "✅ Done!"
