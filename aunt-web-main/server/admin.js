const admin = require("firebase-admin");
const path = require("path");
require("dotenv").config();

// Initialize Firebase Admin SDK
// Method 1: Using service account JSON file
const serviceAccount = require(path.join(
  __dirname,
  process.env.FIREBASE_SERVICE_ACCOUNT || "serviceAccountKey.json"
));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL,
});

module.exports = admin;
