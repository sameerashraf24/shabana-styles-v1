import { get, onValue, ref, set, update } from 'firebase/database';
import { database } from '../config/firebase';

const ORDERS_PATH = 'orders';
const ORDER_META_PATH = 'orderMeta';

export const PAYMENT_STATUS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
};

export const ORDER_STATUS = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
};

export async function generateOrderId() {
  const year = new Date().getFullYear();
  const counterRef = ref(database, `${ORDER_META_PATH}/counter`);

  const snapshot = await get(counterRef);
  const nextNum = (snapshot.exists() ? Number(snapshot.val()) : 0) + 1;
  await set(counterRef, nextNum);

  return `SS-${year}-${String(nextNum).padStart(4, '0')}`;
}

export async function createOrder(orderData) {
  try {
    const orderId = await generateOrderId();
    const orderRef = ref(database, `${ORDERS_PATH}/${orderId}`);

    const order = {
      orderId,
      ...orderData,
      paymentStatus: orderData.paymentStatus || PAYMENT_STATUS.PENDING,
      orderStatus: orderData.orderStatus || ORDER_STATUS.PENDING,
      createdAt: new Date().toISOString(),
    };

    await set(orderRef, order);
    return order;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

export async function getOrderById(orderId) {
  try {
    const orderRef = ref(database, `${ORDERS_PATH}/${orderId}`);
    const snapshot = await get(orderRef);

    if (snapshot.exists()) {
      return snapshot.val();
    }
    return null;
  } catch (error) {
    console.error('Error fetching order:', error);
    return null;
  }
}

export async function getOrdersByUser(uid) {
  try {
    const ordersRef = ref(database, ORDERS_PATH);
    const snapshot = await get(ordersRef);
    if (!snapshot.exists()) return [];
    const ordersObj = snapshot.val();
    const orders = Object.values(ordersObj)
      .filter((o) => o.userId === uid)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return orders;
  } catch (error) {
    console.error('Error fetching orders for user:', error);
    return [];
  }
}

export async function updateOrderStatus(orderId, orderStatus) {
  try {
    const orderRef = ref(database, `${ORDERS_PATH}/${orderId}`);
    await update(orderRef, { orderStatus });
    return true;
  } catch (error) {
    console.error('Error updating order status:', error);
    return false;
  }
}

export async function updatePaymentStatus(orderId, paymentStatus) {
  try {
    const orderRef = ref(database, `${ORDERS_PATH}/${orderId}`);
    await update(orderRef, { paymentStatus });
    return true;
  } catch (error) {
    console.error('Error updating payment status:', error);
    return false;
  }
}

export async function updatePaymentDetails(orderId, paymentData = {}) {
  try {
    const orderRef = ref(database, `${ORDERS_PATH}/${orderId}`);
    const payload = {
      paymentStatus: paymentData.paymentStatus || PAYMENT_STATUS.PENDING,
      razorpay_payment_id: paymentData.razorpay_payment_id || null,
      razorpay_order_id: paymentData.razorpay_order_id || null,
      razorpay_signature: paymentData.razorpay_signature || null,
    };
    await update(orderRef, payload);
    return true;
  } catch (error) {
    console.error('Error updating payment details:', error);
    return false;
  }
}

export function subscribeToOrders(callback) {
  try {
    const ordersRef = ref(database, ORDERS_PATH);

    const unsubscribe = onValue(
      ordersRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const ordersObj = snapshot.val();
          const orders = Object.values(ordersObj).sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          callback(orders);
        } else {
          callback([]);
        }
      },
      (error) => {
        console.error('Error subscribing to orders:', error);
        callback([]);
      }
    );

    return unsubscribe;
  } catch (error) {
    console.error('Error in subscribeToOrders:', error);
    return () => {};
  }
}
