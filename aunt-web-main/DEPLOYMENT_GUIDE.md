# 🚀 Deployment Guide - Aunt Store (Shabana Styles)

## Overview
This guide covers deploying the Aunt Store application to Firebase Hosting (frontend) and Google Cloud Run (backend).

---

## Prerequisites

### Required Tools
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Install Google Cloud SDK
# Download from: https://cloud.google.com/sdk/docs/install
```

### Credentials Needed
- ✅ Firebase Project ID: `shabana-styles`
- ✅ Google Cloud Project ID: `shabana-styles`
- ✅ Service Account Key: `server/serviceAccountKey.json`
- ✅ Firebase Database URL: `https://shabana-styles-default-rtdb.firebaseio.com`

---

## 🌐 Part 1: Deploy Frontend (Firebase Hosting)

### Step 1: Login to Firebase
```bash
firebase login
```
This opens a browser to authenticate with your Firebase account.

### Step 2: Initialize Firebase Hosting (If not done)
```bash
cd c:\Users\samee\Downloads\aunt-web-main\aunt-web-main
firebase init hosting
```

When prompted:
- **Which Firebase project?** → Select `shabana-styles`
- **What's your public directory?** → Enter: `client/build`
- **Configure as single-page app?** → Answer: `y` (Yes)
- **Overwrite index.html?** → Answer: `n` (No)

### Step 3: Deploy Frontend
```bash
firebase deploy --only hosting
```

Expected output:
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/shabana-styles/overview
Hosting URL: https://shabana-styles.web.app
```

### Your Frontend URL
📍 **https://shabana-styles.web.app**

---

## 🔧 Part 2: Deploy Backend (Google Cloud Run)

### Step 1: Setup Google Cloud CLI
```bash
# Install Google Cloud SDK
# Download: https://cloud.google.com/sdk/docs/install

# Then in PowerShell/Terminal:
gcloud init
gcloud auth login
gcloud config set project shabana-styles
```

### Step 2: Create Dockerfile for Backend
Create `server/Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose port (Cloud Run uses 8080 by default)
EXPOSE 8080

# Set environment variable for port
ENV PORT=8080

# Start the application
CMD ["node", "index.js"]
```

### Step 3: Deploy to Cloud Run
```bash
cd server

# Build and deploy in one command
gcloud run deploy aunt-store-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars FIREBASE_DATABASE_URL=https://shabana-styles-default-rtdb.firebaseio.com
```

When prompted:
- **Allow unauthenticated invocations?** → `y` (Yes)

### Step 4: Verify Backend Deployment
```bash
# Get the service URL
gcloud run services list
```

Your backend URL will be something like:
📍 **https://aunt-store-api-xxxxx.a.run.app**

---

## 🔗 Part 3: Update Frontend to Use Deployed Backend

If your frontend needs to call backend APIs, update:
- `client/src/config/firebaseDB.js` or your API client to use the Cloud Run URL

### Example (if needed):
```javascript
const BACKEND_URL = "https://aunt-store-api-xxxxx.a.run.app";

export const callBackendAPI = async (endpoint) => {
  const response = await fetch(`${BACKEND_URL}/${endpoint}`);
  return response.json();
};
```

---

## 📋 Part 4: Database Rules Deployment

### Deploy Realtime Database Rules
```bash
firebase deploy --only database
```

This deploys the rules from `server/realtime-db-rules.json` to your Firebase Realtime Database.

---

## 🧪 Part 5: Test Your Deployment

### Test Frontend
1. Open: **https://shabana-styles.web.app**
2. Test login with your Firebase credentials
3. Verify admin functions work
4. Check that products load correctly

### Test Backend (if applicable)
```bash
curl https://your-backend-url.com/health
```

### Check Logs
```bash
# Frontend logs
firebase functions:log

# Backend logs (Cloud Run)
gcloud run services describe aunt-store-api --region us-central1
gcloud logging read "resource.type=cloud_run_revision" --limit 50 --format json
```

---

## 🔐 Security Checklist

- ✅ Service account key is `.gitignore`d (not committed)
- ✅ Environment variables are set in Cloud Run config
- ✅ Firebase security rules are deployed
- ✅ Backend doesn't expose admin SDK in public code
- ✅ CORS is configured properly (if needed)

---

## 🚨 Troubleshooting

### "Firebase CLI not found"
```bash
npm install -g firebase-tools
```

### "Permission denied" on deployment
```bash
firebase logout
firebase login
```

### "Cloud Run build failed"
Check that `server/Dockerfile` exists and `server/package.json` is valid:
```bash
cd server
npm install
npm start  # Test locally first
```

### "Frontend shows blank page"
1. Check browser console for errors
2. Verify Firebase config is correct
3. Clear cache: `Ctrl+Shift+Delete` → Clear all time

### "Backend gives 404 errors"
1. Verify Cloud Run service is running: `gcloud run services list`
2. Check logs: `gcloud logging read "resource.type=cloud_run_revision"`
3. Ensure endpoints match between frontend and backend

---

## 📊 Monitoring & Logs

### View Firebase Hosting Logs
```bash
firebase hosting:channel:list
firebase hosting:disable
```

### View Cloud Run Logs
```bash
gcloud run services describe aunt-store-api --region us-central1
gcloud logging read "resource.type=cloud_run_revision" --limit 100
```

### View Firebase Database Logs
Go to: **Firebase Console → Realtime Database → Rules → Debug**

---

## 🔄 Redeployment Process

After making changes:

### Frontend
```bash
cd client
npm run build
firebase deploy --only hosting
```

### Backend
```bash
cd server
gcloud run deploy aunt-store-api --source .
```

### Both
```bash
firebase deploy
```

---

## 📱 Accessing Your App

| Component | URL |
|-----------|-----|
| **Frontend** | https://shabana-styles.web.app |
| **Backend API** | https://aunt-store-api-xxxxx.a.run.app |
| **Firebase Console** | https://console.firebase.google.com/project/shabana-styles |
| **Cloud Console** | https://console.cloud.google.com/run |

---

## 🎯 Next Steps

1. Deploy frontend: `firebase deploy --only hosting`
2. Deploy backend: `gcloud run deploy aunt-store-api --source server`
3. Test all features at: **https://shabana-styles.web.app**
4. Monitor logs and fix any issues
5. Enable CI/CD for automatic deployments (optional)

---

## 💡 Pro Tips

- Use `firebase emulators:start` to test locally before deploying
- Set up GitHub Actions for automatic deployments on push
- Monitor costs in Google Cloud Console
- Set up alerts for errors in Firebase/Cloud Run
- Regular database backups via `firebase database:profile`

---

## 🆘 Still Need Help?

- Firebase Docs: https://firebase.google.com/docs/hosting
- Cloud Run Docs: https://cloud.google.com/run/docs
- Firebase Support: https://firebase.google.com/support

Good luck! 🚀
