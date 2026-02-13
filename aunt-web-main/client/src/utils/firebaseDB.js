import { get, onValue, ref, remove, set, update } from 'firebase/database';
import { database } from '../config/firebase';

const PRODUCTS_PATH = 'products';

/**
 * Save products to Firebase Realtime Database
 */
export const saveProductsToFirebase = async (products) => {
  try {
    const productsRef = ref(database, PRODUCTS_PATH);
    
    // Convert array to object with id as key
    const productsObj = {};
    products.forEach(product => {
      // Ensure price is numeric (round to 2 decimals)
      const normalized = { ...product };
      if (normalized.price !== undefined) {
        const num = Number(normalized.price) || 0;
        normalized.price = Number(num.toFixed(2));
      }
      productsObj[product.id] = normalized;
    });
    
    await set(productsRef, productsObj);
    console.log('Products saved to Firebase successfully');
    return true;
  } catch (error) {
    console.error('Error saving products to Firebase:', error);
    return false;
  }
};

/**
 * Load products from Firebase Realtime Database
 */
export const loadProductsFromFirebase = async () => {
  try {
    const productsRef = ref(database, PRODUCTS_PATH);
    const snapshot = await get(productsRef);
    
    if (snapshot.exists()) {
      const productsObj = snapshot.val();
      // Convert object back to array
      return Object.values(productsObj);
    }
    return [];
  } catch (error) {
    console.error('Error loading products from Firebase:', error);
    return [];
  }
};

/**
 * Add a single product to Firebase
 */
export const addProductToFirebase = async (product) => {
  try {
    const productRef = ref(database, `${PRODUCTS_PATH}/${product.id}`);
    const normalized = { ...product };
    if (normalized.price !== undefined) {
      const num = Number(normalized.price) || 0;
      normalized.price = Number(num.toFixed(2));
    }
    await set(productRef, normalized);
    console.log('Product added to Firebase');
    return true;
  } catch (error) {
    console.error('Error adding product to Firebase:', error);
    return false;
  }
};

/**
 * Update a single product in Firebase
 */
export const updateProductInFirebase = async (productId, updates) => {
  try {
    const productRef = ref(database, `${PRODUCTS_PATH}/${productId}`);
    const normalized = { ...updates };
    if (normalized.price !== undefined) {
      const num = Number(normalized.price) || 0;
      normalized.price = Number(num.toFixed(2));
    }
    await update(productRef, normalized);
    console.log('Product updated in Firebase');
    return true;
  } catch (error) {
    console.error('Error updating product in Firebase:', error);
    return false;
  }
};

/**
 * Delete a single product from Firebase
 */
export const deleteProductFromFirebase = async (productId) => {
  try {
    const productRef = ref(database, `${PRODUCTS_PATH}/${productId}`);
    await remove(productRef);
    console.log('Product deleted from Firebase');
    return true;
  } catch (error) {
    console.error('Error deleting product from Firebase:', error);
    return false;
  }
};

/**
 * Subscribe to real-time products updates
 * Callback will be called whenever products change in Firebase
 */
export const subscribeToProducts = (callback) => {
  try {
    const productsRef = ref(database, PRODUCTS_PATH);
    
    const unsubscribe = onValue(productsRef, (snapshot) => {
      if (snapshot.exists()) {
        const productsObj = snapshot.val();
        const products = Object.values(productsObj);
        callback(products);
      } else {
        callback([]);
      }
    }, (error) => {
      console.error('Error subscribing to products:', error);
      callback([]);
    });
    
    return unsubscribe; // Return function to unsubscribe
  } catch (error) {
    console.error('Error in subscribeToProducts:', error);
    return () => {}; // Return empty unsubscribe function
  }
};

/**
 * Load products by category from Firebase
 */
export const loadProductsByCategory = async (category) => {
  try {
    const products = await loadProductsFromFirebase();
    return products.filter(product => product.category === category);
  } catch (error) {
    console.error('Error loading products by category:', error);
    return [];
  }
};
