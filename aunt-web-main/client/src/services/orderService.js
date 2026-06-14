import { createOrder, ORDER_STATUS, PAYMENT_STATUS } from '../utils/orderDB';

const SHIPPING_COST = 0;

/**
 * Order placement service — structured for future Razorpay integration.
 *
 * Current flow:  validate → create order (paymentStatus: Pending) → return order
 * Future flow:    validate → create order → initiate Razorpay → on success update paymentStatus
 */
export async function placeOrder({ customer, cartItems, subtotal, user }) {
  if (!cartItems || cartItems.length === 0) {
    throw new Error('Cart is empty');
  }

  const shipping = SHIPPING_COST;
  const total = subtotal + shipping;

  const products = cartItems.map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    image: item.image,
    size: item.size,
    quantity: item.quantity,
  }));

  const order = await createOrder({
    ...customer,
    userId: user?.uid || null,
    products,
    subtotal,
    shipping,
    total,
    paymentStatus: PAYMENT_STATUS.PENDING,
    orderStatus: ORDER_STATUS.PENDING,
  });

  return order;
}

/**
 * Future Razorpay hook — call after successful payment verification.
 * Not wired yet; kept as a clean extension point.
 */
export async function confirmPayment(orderId, updatePaymentStatus) {
  return updatePaymentStatus(orderId, PAYMENT_STATUS.PAID);
}

export { SHIPPING_COST };

