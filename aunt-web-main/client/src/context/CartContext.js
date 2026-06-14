import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'shabana_cart_items';

const CartContext = createContext(null);

function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getProductImage(product) {
  if (product.image) return product.image;
  if (Array.isArray(product.images) && product.images.length > 0) return product.images[0];
  if (product.images && typeof product.images === 'object') {
    const firstKey = Object.keys(product.images)[0];
    if (firstKey && product.images[firstKey]?.length > 0) return product.images[firstKey][0];
  }
  return '';
}

function getProductPrice(product) {
  return product.discountedPrice ?? product.price ?? 0;
}

function findCartItemIndex(items, productId, selectedSize) {
  return items.findIndex(
    (item) => String(item.id) === String(productId) && item.size === selectedSize
  );
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => loadCartFromStorage());

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = useCallback((product, selectedSize) => {
    if (!product) return;

    const size = selectedSize || 'Free Size';
    const cartItem = {
      id: product.id,
      name: product.name,
      price: getProductPrice(product),
      image: getProductImage(product),
      size,
      quantity: 1,
    };

    setCartItems((prev) => {
      const existingIndex = findCartItemIndex(prev, product.id, size);
      if (existingIndex >= 0) {
        return prev.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, cartItem];
    });
  }, []);

  const removeFromCart = useCallback((productId, selectedSize) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(String(item.id) === String(productId) && item.size === selectedSize)
      )
    );
  }, []);

  const increaseQuantity = useCallback((productId, selectedSize) => {
    setCartItems((prev) =>
      prev.map((item) =>
        String(item.id) === String(productId) && item.size === selectedSize
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }, []);

  const decreaseQuantity = useCallback((productId, selectedSize) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          String(item.id) === String(productId) && item.size === selectedSize
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const getCartTotal = useCallback(() => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cartItems]);

  const getCartCount = useCallback(() => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  }, [cartItems]);

  const cartCount = useMemo(
    () => cartItems.reduce((count, item) => count + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
    [cartItems]
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      cartTotal,
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      getCartTotal,
      getCartCount,
    }),
    [
      cartItems,
      cartCount,
      cartTotal,
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
      getCartTotal,
      getCartCount,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

export default CartContext;
