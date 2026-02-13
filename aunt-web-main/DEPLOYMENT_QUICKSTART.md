# 🚀 DEPLOYMENT QUICKSTART - Aunt Store

## STEP 1: Authenticate with Firebase
Run this command and follow the browser login:

```bash
firebase login
```

Then verify authentication:

```bash
firebase projects:list
```

Expected to see: `shabana-styles` project listed

---

## STEP 2: Deploy Frontend to Firebase Hosting

Your React build is ready in `client/build/`

Run this command from the project root:

```bash
firebase deploy --only hosting
```

Expected output:
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/shabana-styles/overview
Hosting URL: https://shabana-styles.web.app
```

Your app will be live at: **https://shabana-styles.web.app**

---

## STEP 3: Deploy Backend (Optional)

If you want to deploy the backend to Google Cloud Run:

### 3a. Create `server/Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 8080
ENV PORT=8080

CMD ["node", "index.js"]
```

### 3b. Deploy with gcloud:

```bash
gcloud run deploy aunt-store-api \
  --source server \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

---

## STEP 4: Verify Deployment

1. **Frontend**: Open https://shabana-styles.web.app
2. **Test Login**: Click "Admin" → Enter your Firebase credentials
3. **Check Products**: Should see products load in real-time
4. **Admin Functions**: Should be able to add/edit products if admin

---

## 🔐 Important Notes

- ✅ Make sure you're logged in: `firebase login`
- ✅ Service account key is secure (gitignored)
- ✅ Environment variables are configured
- ✅ Realtime Database is live
- ✅ Security rules are deployed

---

## 📍 Your URLs

| Component | URL |
|-----------|-----|
| **Frontend** | https://shabana-styles.web.app |
| **Firebase Console** | https://console.firebase.google.com/project/shabana-styles |
| **Firebase Realtime DB** | https://shabana-styles-default-rtdb.firebaseio.com |

---

## ⚡ What's Next?

1. Run `firebase login` to authenticate
2. Run `firebase deploy --only hosting` to deploy frontend
3. Test the app at https://shabana-styles.web.app
4. Monitor logs: `firebase hosting:channel:list`

Let's go! 🚀
