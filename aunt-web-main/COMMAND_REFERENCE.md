# 🔧 Command Reference - Firebase Admin Setup

## Frontend Setup Commands

```bash
# Navigate to client folder
cd client

# Install Firebase package
npm install firebase

# Start React development server
npm start

# Build for production
npm build
```

## Backend Setup Commands

```bash
# Navigate to server folder
cd server

# Install dependencies
npm install firebase-admin dotenv

# Set admin claim (ONE TIME ONLY)
npm run set-admin

# Verify admin.js works
node admin.js
```

## Configuration Files

### Frontend - Update Firebase Config
```bash
# Edit this file and add your Firebase credentials
client/src/config/firebase.js
```

### Backend - Create Environment File
```bash
# Copy template to actual .env
cp server/.env.example server/.env

# Edit and fill in your values
server/.env
```

### Backend - Service Account Key
```bash
# Place your downloaded Firebase service account key here
server/serviceAccountKey.json
```

## Git Commands (Important!)

```bash
# Initialize git (if not already done)
git init

# Add .gitignore to protect secrets
git add .gitignore

# Never commit these files:
# - server/serviceAccountKey.json
# - server/.env
# - node_modules/

# Check what will be committed
git status

# Commit safely
git add .
git commit -m "Add Firebase admin setup"

# Push to repository
git push origin main
```

## Package.json Scripts

### Client (client/package.json)
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  }
}
```

### Server (server/package.json)
```json
{
  "scripts": {
    "start": "node index.js",
    "set-admin": "node setAdmin.js"
  }
}
```

## Firebase CLI Commands (Optional)

If using Firebase CLI:

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase project
firebase init

# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Realtime Database rules
firebase deploy --only database

# View logs
firebase functions:log
```

## Debugging Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# List installed packages
npm list

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Clear npm cache
npm cache clean --force

# Check if port 3000 is in use
netstat -ano | findstr :3000  # Windows
lsof -i :3000                  # Mac/Linux
```

## Database Commands

### Firebase Admin SDK in Node

```javascript
// In server/index.js or any backend file

const { admin } = require('./index.js');

// Test connection
admin.database().ref('.info/connected').on('value', (snap) => {
  if (snap.val() === true) {
    console.log('✅ Connected to Firebase');
  } else {
    console.log('❌ Not connected to Firebase');
  }
});

// Get all products
const products = await admin
  .database()
  .ref('products')
  .get();

console.log(products.val());

// Listen to changes
admin.database().ref('products').on('value', (snapshot) => {
  console.log('Products updated:', snapshot.val());
});
```

## Testing Commands

```bash
# Run unit tests (frontend)
cd client
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test LoginTest

# Test backend functions
cd server
node -e "
  const { checkAdminStatus } = require('./index.js');
  checkAdminStatus('USER_UID').then(console.log);
"
```

## Environment Variable Commands

```bash
# Check environment variables are loaded
cd server
node -e "console.log(process.env.FIREBASE_DATABASE_URL)"

# Set environment variable (Windows CMD)
set FIREBASE_SERVICE_ACCOUNT=serviceAccountKey.json
set FIREBASE_DATABASE_URL=https://your-project.firebaseio.com

# Set environment variable (Linux/Mac)
export FIREBASE_SERVICE_ACCOUNT=serviceAccountKey.json
export FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

## Useful Development Commands

```bash
# Watch for changes and auto-run
nodemon server/index.js  # If nodemon installed

# Run multiple terminals
# Terminal 1:
cd client && npm start

# Terminal 2:
cd server && npm run set-admin

# Check file structure
tree -L 2 -I node_modules

# Create directory
mkdir server

# Create file
touch server/admin.js

# Copy file
cp .env.example .env

# Remove file
rm -f server/serviceAccountKey.json

# List files
ls -la server/
```

## Production Deployment

```bash
# Build React app for production
cd client
npm run build

# This creates 'build' folder with optimized files
# Deploy this folder to hosting

# For backend, use Firebase Functions:
firebase deploy --only functions
```

## Troubleshooting Commands

```bash
# Check if npm packages are installed
ls node_modules/

# Reinstall all packages
rm -rf node_modules package-lock.json
npm install

# Clear cache and reinstall
npm cache clean --force
npm install

# Check for outdated packages
npm outdated

# Update packages
npm update

# Check specific package version
npm list firebase
npm list firebase-admin
```

## Admin User Management Commands

```bash
# Backend: Create new admin user
node -e "
  const { createUser, setAdminClaim } = require('./index.js');
  
  createUser('newadmin@email.com', 'password123', 'New Admin')
    .then(user => {
      console.log('User created:', user.uid);
      return setAdminClaim(user.uid);
    })
    .then(() => console.log('Admin claim set'));
"

# Backend: Remove admin from user
node -e "
  const { removeAdminClaim } = require('./index.js');
  removeAdminClaim('USER_UID_HERE');
"

# Backend: Check user claims
node -e "
  const { getUserClaims } = require('./index.js');
  getUserClaims('USER_UID_HERE').then(console.log);
"
```

## File Organization Commands

```bash
# Create project structure
mkdir server
mkdir server/utils
mkdir client/src/config
mkdir client/src/utils

# Move files
mv admin.js server/
mv setAdmin.js server/

# Copy files
cp .env.example .env
cp firebase.js client/src/config/

# Verify structure
ls -R
```

## Quick Start Sequence

```bash
# 1. Setup frontend
cd client
npm install firebase

# 2. Setup backend
cd ../server
npm install firebase-admin dotenv

# 3. Download service account
# (Manual from Firebase Console)

# 4. Create .env
cp .env.example .env
# Edit .env file with your values

# 5. Set admin claim
npm run set-admin

# 6. Start development
# Terminal 1:
cd client && npm start

# Terminal 2:
cd server && npm start

# 7. Test login
# Go to http://localhost:3000
# Click Admin
# Enter your Firebase credentials
```

## Help Commands

```bash
# Firebase Admin SDK documentation
npm info firebase-admin

# React documentation
npm info react

# Check package dependencies
npm list --depth=0

# Search for package
npm search firebase

# Get help on npm command
npm help install
npm help start
```

---

## 📋 Command Cheat Sheet

| Task | Command |
|------|---------|
| Install packages | `npm install [package-name]` |
| Start frontend | `npm start` (in client) |
| Start backend | `npm start` (in server) |
| Set admin | `npm run set-admin` (in server) |
| Build app | `npm run build` (in client) |
| Test | `npm test` (in client) |
| Check vulnerabilities | `npm audit` |
| Fix vulnerabilities | `npm audit fix` |
| View logs | `npm list` |
| Update packages | `npm update` |

---

Keep this reference handy while setting up Firebase! 🚀
