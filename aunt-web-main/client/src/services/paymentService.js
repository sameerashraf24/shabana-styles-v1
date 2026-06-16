// Lightweight Razorpay integration helper (client-side)

async function loadRazorpayScript() {
  if (window.Razorpay) return true;
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Failed to load Razorpay SDK'));
    document.body.appendChild(script);
  });
}

const BACKEND_URL =
  process.env.REACT_APP_API_BASE_URL || 'https://shabana-styles-ai.onrender.com';

export async function initiatePayment(order, prefill = {}) {
  if (!order || !order.orderId) throw new Error('Invalid order for payment');

  // 1) Create Razorpay order on backend
  const createResp = await fetch(`${BACKEND_URL}/api/payments/create-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderId: order.orderId }),
  });

  const createJson = await createResp.json();
  if (!createResp.ok) {
    return { success: false, message: createJson.error || 'Unable to create payment' };
  }

  const { razorpayOrder, key } = createJson;
  if (!razorpayOrder || !key) {
    return { success: false, message: 'Invalid payment initialization response' };
  }

  // 2) Ensure Razorpay SDK loaded
  try {
    await loadRazorpayScript();
  } catch (err) {
    return { success: false, message: 'Unable to load Razorpay script' };
  }

  // 3) Open Razorpay checkout
  return new Promise((resolve) => {
    const options = {
      key: key,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: 'Shabana Styles',
      description: `Order ${order.orderId}`,
      order_id: razorpayOrder.id,
      handler: async function (response) {
        try {
          const verifyResp = await fetch(`${BACKEND_URL}/api/payments/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId: order.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });

          const verifyJson = await verifyResp.json();
          if (verifyResp.ok && verifyJson.success) {
            resolve({ success: true, data: verifyJson });
          } else {
            resolve({ success: false, message: verifyJson.error || 'Verification failed' });
          }
        } catch (err) {
          resolve({ success: false, message: 'Verification request failed' });
        }
      },
      prefill: {
        name: prefill.name || '',
        email: prefill.email || '',
        contact: prefill.contact || '',
      },
      theme: { color: '#7b4397' },
    };

    const rzp = new window.Razorpay(options);

    rzp.on('payment.failed', function (response) {
      const message = (response && response.error && response.error.description) || 'Payment failed';
      resolve({ success: false, message });
    });

    rzp.open();
  });
}
