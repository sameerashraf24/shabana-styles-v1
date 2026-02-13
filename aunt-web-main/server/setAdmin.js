const admin = require("./admin");

/**
 * Set Admin Claim - Run this ONCE to make a user an admin
 * 
 * INSTRUCTIONS:
 * 1. Replace "PASTE_ADMIN_UID_HERE" with the actual user UID
 * 2. Get the UID from Firebase Console > Authentication > Users
 * 3. Run: node setAdmin.js
 * 4. After setting, user must logout and login again for claims to apply
 */

// ⚠️ REPLACE THIS WITH ACTUAL ADMIN UID ⚠️
const uid = "VIESZkMChiNxCCC5aLymGWPPhFm2";

if (uid === "PASTE_ADMIN_UID_HERE") {
  console.error(
    "❌ ERROR: Please replace 'PASTE_ADMIN_UID_HERE' with the actual admin user UID"
  );
  console.error("📍 Get UID from: Firebase Console > Authentication > Users");
  process.exit(1);
}

admin
  .auth()
  .setCustomUserClaims(uid, { admin: true })
  .then(() => {
    console.log(`✅ Admin role assigned successfully to UID: ${uid}`);
    console.log("⚠️  User must logout and login again for changes to take effect");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error setting admin role:", error);
    process.exit(1);
  });
