# Firebase Admin Setup Guide - Aunt Store

## 📋 Quick Start

### STEP 1: Get Firebase Service Account Key ✅
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Project Settings** (gear icon)
4. Click **Service Accounts**
5. Click **Generate New Private Key**
6. Save the JSON file as `serviceAccountKey.json` in this `/server` directory

⚠️ **SECURITY WARNING**: Never commit `serviceAccountKey.json` to git!

---

### STEP 2: Setup Environment Variables ✅
1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Firebase details:
   ```
   FIREBASE_SERVICE_ACCOUNT=serviceAccountKey.json
   FIREBASE_DATABASE_URL=https://YOUR_PROJECT_ID.firebaseio.com
   ```

---

### STEP 3: Set Admin User (ONE TIME ONLY) 🔥

1. Get your admin user's UID:
   - Go to Firebase Console → **Authentication** → **Users**
   - Copy the UID of your admin user

2. Edit `setAdmin.js` and replace:
   ```javascript
   const uid = "PASTE_ADMIN_UID_HERE";
   ```
   With your actual UID:
   ```javascript
   const uid = "abc123def456...";
   ```

3. Run the script:
   ```bash
   npm run set-admin
   ```

4. You should see:
   ```
   ✅ Admin role assigned successfully to UID: abc123def456...
   ⚠️  User must logout and login again for changes to take effect
   ```

---

### STEP 4: User Must Re-Login ⚠️

**VERY IMPORTANT**: Custom claims apply only AFTER token refresh

Admin user must:
1. Logout from the app
2. Login again
3. Now they'll have admin privileges

---

## 📁 File Structure

```
server/
├── admin.js                 # Firebase Admin SDK initialization
├── setAdmin.js              # One-time script to set admin claim
├── index.js                 # All admin functions (use in other modules)
├── package.json             # Dependencies
├── .env.example             # Environment template
├── .env                     # Your actual credentials (create from .env.example)
└── serviceAccountKey.json   # Firebase service account (DO NOT COMMIT!)
```

---

## 🔒 Security Rules (Firestore)

Add these rules to Firestore Console → **Rules**:

```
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

## 📚 Available Functions

### Admin Claims
```javascript
const { setAdminClaim, removeAdminClaim, getUserClaims } = require('./index.js');

// Set admin
await setAdminClaim('user-uid');

// Remove admin
await removeAdminClaim('user-uid');

// Check claims
await getUserClaims('user-uid');
```

### Database Operations
```javascript
const { saveProduct, getAllProducts, updateProduct, deleteProduct } = require('./index.js');

// Save product
await saveProduct({ id: 1, name: 'Saree', price: 1500 });

// Get all products
await getAllProducts();

// Update product
await updateProduct(1, { price: 1800 });

// Delete product
await deleteProduct(1);
```

### User Management
```javascript
const { createUser, deleteUser, getUser } = require('./index.js');

// Create user
await createUser('user@example.com', 'password123', 'John');

// Get user
await getUser('user-uid');

// Delete user
await deleteUser('user-uid');
```

---

## ⚠️ Important Security Notes

✅ **DO:**
- Keep `serviceAccountKey.json` secret
- Add to `.gitignore`: 
  ```
  serviceAccountKey.json
  .env
  ```
- Use strong passwords
- Rotate service account keys regularly

❌ **DON'T:**
- Commit service account key to git
- Share credentials via email
- Use in frontend code (use backend only)
- Expose API keys in client-side code

---

## 🐛 Troubleshooting

### "Cannot find module 'serviceAccountKey.json'"
- Download service account from Firebase Console
- Place it in `/server` directory
- Update `.env` if using different filename

### "Admin claim not working after login"
- User must logout and login again
- Custom claims apply only after token refresh

### "Permission denied" error
- Check Firestore rules are updated
- Verify user has admin claim (check Firebase Console)
- Check request.auth.token.admin in rules

---

## 🎯 Next Steps

1. ✅ Add `serviceAccountKey.json` to this directory
2. ✅ Create and fill `.env` file
3. ✅ Run `npm run set-admin` to set admin claim
4. ✅ Update Firestore rules
5. ✅ User logs out and logs back in
6. ✅ Test admin features in app

Done! 🎉
