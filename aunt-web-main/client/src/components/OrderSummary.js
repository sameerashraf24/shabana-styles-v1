import { useMemo } from 'react';

function OrderSummary({ cartItems, subtotal, shipping = 0, showItems = true }) {
  const total = useMemo(() => subtotal + shipping, [subtotal, shipping]);

  return (
    <aside className="checkout-summary">
      <h2>Order Summary</h2>

      {showItems && (
        <div className="checkout-summary-items">
          {cartItems.map((item) => (
            <div key={`${item.id}-${item.size}`} className="checkout-summary-item">
              <img
                src={item.image}
                alt={item.name}
                className="checkout-summary-image"
                loading="lazy"
              />
              <div className="checkout-summary-item-info">
                <span className="checkout-summary-name">{item.name}</span>
                <span className="checkout-summary-meta">
                  Size: {item.size} · Qty: {item.quantity}
                </span>
                <span className="checkout-summary-price">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="summary-divider" />

      <div className="summary-row">
        <span>Subtotal</span>
        <span>₹{subtotal.toLocaleString('en-IN')}</span>
      </div>
      <div className="summary-row">
        <span>Shipping</span>
        <span className="shipping-free">{shipping === 0 ? 'Free' : `₹${shipping.toLocaleString('en-IN')}`}</span>
      </div>
      <div className="summary-divider" />
      <div className="summary-row summary-total">
        <span>Total</span>
        <span>₹{total.toLocaleString('en-IN')}</span>
      </div>
    </aside>
  );
}

export default OrderSummary;
