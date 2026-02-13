# 🎉 Firebase Admin Setup - Complete Guide

## ✅ What's Been Done

Your Aunt Store app now has:
- ✅ Firebase Realtime Database integration
- ✅ Firebase Authentication
- ✅ Admin custom claims system
- ✅ Backend admin SDK
- ✅ Frontend authentication helpers

---

## 📋 SETUP CHECKLIST

### 1️⃣ Frontend: Update Firebase Config
**File**: `client/src/config/firebase.js`

Get your Firebase credentials from [Firebase Console](https://console.firebase.google.com):
1. Go to Project Settings (gear icon)
2. Copy the config values
3. Paste them into `firebase.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
};
```

---

### 2️⃣ Firebase Console: Enable Authentication
1. Go to **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. Create admin user account

---

### 3️⃣ Backend: Setup Admin SDK
**Folder**: `server/`

#### 3a. Download Service Account
1. Firebase Console → **Project Settings** → **Service Accounts**
2. Click **Generate New Private Key**
3. Save as `server/serviceAccountKey.json`

#### 3b. Create .env file
```bash
cp server/.env.example server/.env
```

Fill in:
```
FIREBASE_SERVICE_ACCOUNT=serviceAccountKey.json
FIREBASE_DATABASE_URL=https://YOUR_PROJECT_ID.firebaseio.com
```

#### 3c. Set Admin Claim (ONE TIME)
1. Get admin user's UID from Firebase Console → **Authentication** → **Users**
2. Edit `server/setAdmin.js`:
   ```javascript
   const uid = "YOUR_ADMIN_UID_HERE";
   ```
3. Run:
   ```bash
   cd server
   npm run set-admin
   ```

Expected output:
```
✅ Admin role assigned successfully to UID: abc123...
⚠️  User must logout and login again for changes to take effect
```

---

### 4️⃣ Frontend: Update Firestore Security Rules

**Important**: If using Firestore (instead of Realtime Database), add these rules:

Go to **Firestore** → **Rules** and paste:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.token.admin == true;
    }

    match /users/{userId} {
      allow read, write: if request.auth != null
                          && request.auth.uid == userId;
    }

    match /orders/{orderId} {
      allow create: if request.auth != null;
      allow read: if request.auth != null
                   && request.auth.uid == resource.data.userId;
      allow update, delete: if false;
    }

    match /admin/{docId} {
      allow read, write: if request.auth != null
                          && request.auth.token.admin == true;
    }
  }
}
```

---

### 5️⃣ Frontend: Test Login
1. Start your React app:
   ```bash
   cd client
   npm start
   ```

2. Click **Admin** in Navbar
3. Enter your Firebase admin email and password
4. If you see error "You don't have admin privileges":
   - Make sure you ran `npm run set-admin` in server folder
   - User must logout and login again after admin claim is set

---

## 📁 Project Structure

```
aunt-web-main/
├── client/                      # React Frontend
│   ├── src/
│   │   ├── config/
│   │   │   └── firebase.js      # ✅ Firebase config (UPDATE THIS)
│   │   ├── pages/
│   │   │   └── Login.js         # ✅ Updated with Firebase auth
│   │   ├── utils/
│   │   │   ├── firebaseDB.js    # Firebase Realtime DB functions
│   │   │   └── authHelper.js    # Auth helper functions
│   │   └── components/
│   │       └── Navbar.js        # Update to use authHelper
│   └── package.json
│
└── server/                      # Backend Admin SDK
    ├── admin.js                 # Firebase Admin initialization
    ├── setAdmin.js              # ✅ Set admin claim (ONE TIME)
    ├── index.js                 # Admin functions
    ├── .env                     # ✅ Your Firebase credentials
    ├── .env.example             # Template
    ├── .gitignore               # Protect secrets
    ├── serviceAccountKey.json   # ✅ Download from Firebase (SECRET)
    ├── package.json
    └── SETUP_GUIDE.md
```

---

## 🔑 Available Functions

### Frontend - Auth Helper (`authHelper.js`)
```javascript
import { 
  checkAdminStatus,
  getUserClaims,
  logout,
  getCurrentUser,
  onAuthStateChange 
} from '../utils/authHelper';

// Check if current user is admin
const isAdmin = await checkAdminStatus();

// Get user custom claims
const claims = await getUserClaims();

// Logout
await logout();

// Get current user
const user = getCurrentUser();

// Listen to auth changes
onAuthStateChange((user) => {
  if (user) {
    console.log('User logged in:', user.email);
  } else {
    console.log('User logged out');
  }
});
```

### Frontend - Firebase DB (`firebaseDB.js`)
```javascript
import { 
  saveProductsToFirebase,
  loadProductsFromFirebase,
  addProductToFirebase,
  updateProductInFirebase,
  deleteProductFromFirebase,
  subscribeToProducts 
} from '../utils/firebaseDB';

// Load products
const products = await loadProductsFromFirebase();

// Add product
await addProductToFirebase({ id: 1, name: 'Saree', price: 1500 });

// Update product
await updateProductInFirebase(1, { price: 1800 });

// Delete product
await deleteProductFromFirebase(1);

// Real-time updates
const unsubscribe = subscribeToProducts((products) => {
  console.log('Products updated:', products);
});
```

### Backend - Admin Functions (`server/index.js`)
```javascript
const { 
  setAdminClaim,
  removeAdminClaim,
  getUserClaims,
  saveProduct,
  getAllProducts,
  updateProduct,
  deleteProduct
} = require('./index.js');

// Set admin
await setAdminClaim('user-uid');

// Get all products
const products = await getAllProducts();

// Save product
await saveProduct({ id: 1, name: 'Saree', price: 1500 });
```

---

## 🔐 Security

✅ **What's Secured:**
- Admin can write products (custom claims)
- Users can only read products
- Users can only manage their own orders
- Service account key is gitignored
- Environment variables are gitignored

❌ **What NOT to do:**
- Never commit `serviceAccountKey.json`
- Never commit `.env`
- Never expose Firebase admin SDK in frontend
- Never hardcode credentials

---

## ⚠️ Important Notes

### 1. Token Refresh
Custom claims apply ONLY AFTER logout/login. If admin sees "no privileges":
1. Logout from app
2. Close browser
3. Login again
4. Custom claims should now be active

### 2. Service Account Key
- Download from Firebase Console only
- Keep it SECRET
- Never commit to git
- Rotate periodically

### 3. Email Verification (Optional)
In `server/setAdmin.js`, after creating user:
```javascript
await admin.auth().updateUser(uid, {
  emailVerified: true
});
```

---

## 🚀 Next Steps

1. ✅ Update Firebase config in `client/src/config/firebase.js`
2. ✅ Download service account key
3. ✅ Create `server/.env`
4. ✅ Run `npm run set-admin` in server folder
5. ✅ Admin user logs out and logs back in
6. ✅ Test login - should work!
7. ✅ Update Navbar to use new auth system
8. ✅ Update Admin.js to use Firebase DB functions

---

## 📞 Troubleshooting

### "Firebase config is not initialized"
→ Check `client/src/config/firebase.js` has correct credentials

### "User doesn't have admin privileges"
→ Make sure `npm run set-admin` was executed in server folder

### "Cannot find module 'serviceAccountKey.json'"
→ Download service account from Firebase Console and place in `server/`

### "Permission denied" in Firestore
→ Update Firestore rules (Step 4 above)

---

## 🎯 Your Admin Dashboard

Once setup is complete:
- Admins can add/edit/delete products
- Regular users can browse and order
- Products sync in real-time
- All secured with Firebase custom claims

Enjoy! 🎉
