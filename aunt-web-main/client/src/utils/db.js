// IndexedDB helper for storing products
const DB_NAME = 'AuntStoreDB';
const DB_VERSION = 1;
const STORE_NAME = 'products';

let dbInstance = null;

export const initDB = () => {
  return new Promise((resolve, reject) => {
    // Return existing connection if available
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('category', 'category', { unique: false });
      }
    };
  });
};

export const saveProducts = async (products) => {
  try {
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    // Clear existing products
    await new Promise((resolve, reject) => {
      const clearRequest = store.clear();
      clearRequest.onsuccess = () => resolve();
      clearRequest.onerror = () => reject(clearRequest.error);
    });

    // Add all products
    for (const product of products) {
      await new Promise((resolve, reject) => {
        const addRequest = store.add(product);
        addRequest.onsuccess = () => resolve();
        addRequest.onerror = () => reject(addRequest.error);
      });
    }

    await new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    console.error('Error saving products to IndexedDB:', error);
    throw error;
  }
};

export const loadProducts = async () => {
  try {
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error loading products from IndexedDB:', error);
    // Return empty array if IndexedDB fails
    return [];
  }
};

// Migration: Move products from localStorage to IndexedDB (one-time)
export const migrateFromLocalStorage = async () => {
  try {
    const localProducts = localStorage.getItem('products');
    if (localProducts) {
      const products = JSON.parse(localProducts);
      if (products.length > 0) {
        await saveProducts(products);
        // Optionally clear localStorage after migration
        // localStorage.removeItem('products');
        console.log(`Migrated ${products.length} products from localStorage to IndexedDB`);
      }
    }
  } catch (error) {
    console.error('Error migrating from localStorage:', error);
  }
};
