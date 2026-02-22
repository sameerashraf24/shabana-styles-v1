const admin = require("firebase-admin");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

// Initialize Firebase Admin SDK
let serviceAccount;

if (process.env.FIREBASE_KEY) {
  try {
    // Parse the JSON string from environment variable (use this on Render / production)
    serviceAccount = JSON.parse(process.env.FIREBASE_KEY);
    if (serviceAccount && serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
    }
    console.log("✅ Firebase Admin initialized via FIREBASE_KEY (env)");
  } catch (error) {
    console.error("❌ Error parsing FIREBASE_KEY environment variable:", error);
  }
} else {
  // Fallback to local file for development (never use require() so missing file doesn't throw)
  const serviceAccountPath = path.join(__dirname, "serviceAccountKey.json");
  if (fs.existsSync(serviceAccountPath)) {
    try {
      const raw = fs.readFileSync(serviceAccountPath, "utf8");
      serviceAccount = JSON.parse(raw);
      console.log("✅ Firebase Admin initialized via local serviceAccountKey.json");
    } catch (error) {
      console.error("❌ Error reading/parsing serviceAccountKey.json:", error);
    }
  } else {
    console.warn("⚠️ No Firebase credentials: set FIREBASE_KEY (production) or add server/serviceAccountKey.json (local).");
  }
}

if (serviceAccount) {
  const databaseURL = process.env.FIREBASE_DATABASE_URL;
  if (!databaseURL) {
    console.warn("⚠️ FIREBASE_DATABASE_URL not set; Realtime Database may fail.");
  }
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: databaseURL || undefined,
  });
} else if (process.env.RENDER || process.env.NODE_ENV === "production") {
  console.error("❌ Deploy failed: No Firebase credentials. On Render, set Environment Variables:");
  console.error("   FIREBASE_KEY = <full JSON of your service account key>");
  console.error("   FIREBASE_DATABASE_URL = https://YOUR_PROJECT.firebaseio.com");
  process.exit(1);
}

module.exports = admin;
