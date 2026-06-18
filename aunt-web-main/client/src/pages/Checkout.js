import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import OrderSummary from '../components/OrderSummary';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { placeOrder, SHIPPING_COST } from '../services/orderService';
import { initiatePayment } from '../services/paymentService';
import '../styles/Cart.css';
import '../styles/Checkout.css';
import {
    buildCustomerPayload,
    hasValidationErrors,
    INITIAL_CHECKOUT_FORM,
    validateCheckoutForm,
} from '../utils/checkoutValidation';

function Checkout({ isAdmin = false }) {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { currentUser, sendVerificationEmail } = useAuth();

  // Treat Google provider users as verified or use Firebase emailVerified
  const isVerified = Boolean(
    currentUser?.emailVerified ||
    currentUser?.providerData?.some((provider) => provider.providerId === 'google.com')
  );

  const [form, setForm] = useState(INITIAL_CHECKOUT_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const subtotal = useMemo(() => cartTotal, [cartTotal]);
  const shipping = SHIPPING_COST;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // Prevent unverified users from placing orders
    if (currentUser && !isVerified) {
      setSubmitError('Please verify your email before placing orders.');
      return;
    }

    const validationErrors = validateCheckoutForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const customer = buildCustomerPayload(form);
      const order = await placeOrder({
        customer,
        cartItems,
        subtotal,
        user: currentUser,
      });

      // Initiate Razorpay flow (server will verify and update Firebase)
      const paymentResult = await initiatePayment(order, {
        name: customer.customerName || customer.fullName || '',
        email: customer.email || '',
        contact: customer.phone || '',
      });

      if (paymentResult.success) {
        // Payment verified by backend -> clear cart and navigate success
        clearCart();
        navigate('/order-success', {
          replace: true,
          state: {
            orderId: order.orderId,
            customerName: order.customerName,
            total: order.total,
          },
        });
      } else {
        // Payment failed or cancelled - keep cart intact
        console.warn('Payment failed or cancelled:', paymentResult.message);
        setSubmitError(paymentResult.message || 'Payment failed. Please try again.');
      }
    } catch (err) {
      console.error('Order placement failed:', err);
      setSubmitError('Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar isAdmin={isAdmin} />
        <div className="checkout-page animate-fade-in">
          <div className="checkout-empty">
            <div className="checkout-empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add items to your bag before checking out.</p>
            <Link to="/" className="btn-continue-shopping">
              Continue Shopping
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} />
      <div className="checkout-page animate-fade-in">
        <header className="checkout-header">
          <h1>Checkout</h1>
          <Link to="/cart" className="checkout-back-link">← Back to Cart</Link>
        </header>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handlePlaceOrder} noValidate>
            <h2>Customer Information</h2>

            <div className="form-group">
              <label htmlFor="fullName">Full Name *</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                value={form.fullName}
                onChange={handleChange}
                className={errors.fullName ? 'input-error' : ''}
                placeholder="Enter your full name"
                autoComplete="name"
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">Mobile Number *</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  className={errors.phone ? 'input-error' : ''}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  maxLength={10}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className={errors.email ? 'input-error' : ''}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="addressLine1">Address Line 1 *</label>
              <input
                id="addressLine1"
                name="addressLine1"
                type="text"
                value={form.addressLine1}
                onChange={handleChange}
                className={errors.addressLine1 ? 'input-error' : ''}
                placeholder="House no., building, street"
                autoComplete="address-line1"
              />
              {errors.addressLine1 && <span className="field-error">{errors.addressLine1}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="addressLine2">Address Line 2 <span className="optional">(optional)</span></label>
              <input
                id="addressLine2"
                name="addressLine2"
                type="text"
                value={form.addressLine2}
                onChange={handleChange}
                placeholder="Landmark, area"
                autoComplete="address-line2"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City *</label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={form.city}
                  onChange={handleChange}
                  className={errors.city ? 'input-error' : ''}
                  placeholder="City"
                  autoComplete="address-level2"
                />
                {errors.city && <span className="field-error">{errors.city}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="state">State *</label>
                <input
                  id="state"
                  name="state"
                  type="text"
                  value={form.state}
                  onChange={handleChange}
                  className={errors.state ? 'input-error' : ''}
                  placeholder="State"
                  autoComplete="address-level1"
                />
                {errors.state && <span className="field-error">{errors.state}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="pincode">Pincode *</label>
              <input
                id="pincode"
                name="pincode"
                type="text"
                value={form.pincode}
                onChange={handleChange}
                className={errors.pincode ? 'input-error' : ''}
                placeholder="6-digit pincode"
                autoComplete="postal-code"
                maxLength={6}
              />
              {errors.pincode && <span className="field-error">{errors.pincode}</span>}
            </div>

            {submitError && <div className="checkout-submit-error">{submitError}</div>}

            {currentUser && !isVerified && (
              <div className="verification-warning" style={{ marginBottom: '1rem' }}>
                <p>Please verify your email before placing orders.</p>
                <button type="button" className="link-button" onClick={async () => {
                  try {
                    await sendVerificationEmail();
                    setSubmitError('Verification email sent.');
                  } catch (err) {
                    setSubmitError('Unable to send verification email.');
                  }
                }}>Resend Verification Email</button>
              </div>
            )}

            <button
              type="submit"
              className="btn-place-order"
              disabled={submitting || (currentUser && !isVerified)}
            >
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>

            <p className="checkout-payment-note">
              Payment will be collected on delivery. Online payment via Razorpay coming soon.
            </p>
          </form>

          <OrderSummary
            cartItems={cartItems}
            subtotal={subtotal}
            shipping={shipping}
          />
        </div>
      </div>
    </>
  );
}

export default Checkout;
