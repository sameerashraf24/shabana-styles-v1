const admin = require("./admin");
require("dotenv").config();

/**
 * FIREBASE ADMIN SDK - Backend Functions
 * 
 * This file contains all admin operations for Aunt Store
 * ✅ Setting admin claims
 * ✅ Managing products
 * ✅ Managing users
 * ✅ Managing orders
 */

// ============================================
// 🔐 ADMIN CLAIM MANAGEMENT
// ============================================

/**
 * Set a user as admin (Run only once)
 */
async function setAdminClaim(uid) {
  try {
    await admin.auth().setCustomUserClaims(uid, { admin: true });
    console.log(`✅ Admin claim set for UID: ${uid}`);
    return true;
  } catch (error) {
    console.error("❌ Error setting admin claim:", error);
    return false;
  }
}

/**
 * Remove admin claim from a user
 */
async function removeAdminClaim(uid) {
  try {
    await admin.auth().setCustomUserClaims(uid, { admin: false });
    console.log(`✅ Admin claim removed for UID: ${uid}`);
    return true;
  } catch (error) {
    console.error("❌ Error removing admin claim:", error);
    return false;
  }
}

/**
 * Get custom claims for a user
 */
async function getUserClaims(uid) {
  try {
    const user = await admin.auth().getUser(uid);
    console.log(`📋 Custom Claims for ${uid}:`, user.customClaims);
    return user.customClaims;
  } catch (error) {
    console.error("❌ Error getting user claims:", error);
    return null;
  }
}

// ============================================
// 📦 DATABASE OPERATIONS
// ============================================

/**
 * Save a product to Realtime Database
 */
async function saveProduct(productData) {
  try {
    const db = admin.database();
    const productId = productData.id || Date.now();
    await db.ref(`products/${productId}`).set(productData);
    console.log(`✅ Product saved: ${productId}`);
    return productId;
  } catch (error) {
    console.error("❌ Error saving product:", error);
    return null;
  }
}

/**
 * Get all products from Realtime Database
 */
async function getAllProducts() {
  try {
    const db = admin.database();
    const snapshot = await db.ref("products").get();
    if (snapshot.exists()) {
      return snapshot.val();
    }
    return {};
  } catch (error) {
    console.error("❌ Error getting products:", error);
    return {};
  }
}

/**
 * Update a product
 */
async function updateProduct(productId, updates) {
  try {
    const db = admin.database();
    await db.ref(`products/${productId}`).update(updates);
    console.log(`✅ Product updated: ${productId}`);
    return true;
  } catch (error) {
    console.error("❌ Error updating product:", error);
    return false;
  }
}

/**
 * Delete a product
 */
async function deleteProduct(productId) {
  try {
    const db = admin.database();
    await db.ref(`products/${productId}`).remove();
    console.log(`✅ Product deleted: ${productId}`);
    return true;
  } catch (error) {
    console.error("❌ Error deleting product:", error);
    return false;
  }
}

// ============================================
// 👥 USER MANAGEMENT
// ============================================

/**
 * Create a new user with email/password
 */
async function createUser(email, password, displayName) {
  try {
    const user = await admin.auth().createUser({
      email,
      password,
      displayName,
    });
    console.log(`✅ User created: ${user.uid}`);
    return user;
  } catch (error) {
    console.error("❌ Error creating user:", error);
    return null;
  }
}

/**
 * Delete a user
 */
async function deleteUser(uid) {
  try {
    await admin.auth().deleteUser(uid);
    console.log(`✅ User deleted: ${uid}`);
    return true;
  } catch (error) {
    console.error("❌ Error deleting user:", error);
    return false;
  }
}

/**
 * Get user by UID
 */
async function getUser(uid) {
  try {
    const user = await admin.auth().getUser(uid);
    return user;
  } catch (error) {
    console.error("❌ Error getting user:", error);
    return null;
  }
}

// ============================================
// 📊 EXPORTS (Use in other modules)
// ============================================

module.exports = {
  admin,
  
  // Admin claims
  setAdminClaim,
  removeAdminClaim,
  getUserClaims,
  
  // Database operations
  saveProduct,
  getAllProducts,
  updateProduct,
  deleteProduct,
  
  // User management
  createUser,
  deleteUser,
  getUser,
};

// ============================================
// 🧪 TEST / EXAMPLE USAGE
// ============================================

// Uncomment below to test functions
/*
(async () => {
  console.log("🔥 Firebase Admin SDK Initialized");
  
  // Example: Set admin for a user
  // await setAdminClaim("USER_UID_HERE");
  
  // Example: Get all products
  // const products = await getAllProducts();
  // console.log("Products:", products);
})();
*/
