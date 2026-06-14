import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';
import '../styles/Cart.css';

function Cart({ isAdmin = false }) {
  const {
    cartItems,
    cartTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  const subtotal = useMemo(() => cartTotal, [cartTotal]);
  const shipping = 0;
  const total = useMemo(() => subtotal + shipping, [subtotal, shipping]);

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar isAdmin={isAdmin} />
        <div className="cart-page animate-fade-in">
          <div className="cart-empty">
            <div className="cart-empty-icon">🛍️</div>
            <h2>Your cart is empty</h2>
            <p>Discover our curated collection of premium fashion.</p>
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
      <div className="cart-page animate-fade-in">
        <header className="cart-header">
          <h1>Shopping Bag</h1>
          <span className="cart-item-count">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''}</span>
        </header>

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <article
                key={`${item.id}-${item.size}`}
                className="cart-item"
              >
                <Link to={`/product/${item.id}`} className="cart-item-image-link">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-image"
                    loading="lazy"
                  />
                </Link>

                <div className="cart-item-details">
                  <Link to={`/product/${item.id}`} className="cart-item-name">
                    {item.name}
                  </Link>
                  <span className="cart-item-size">Size: {item.size}</span>
                  <span className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</span>
                </div>

                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => decreaseQuantity(item.id, item.size)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => increaseQuantity(item.id, item.size)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <span className="cart-item-line-total">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    className="cart-remove-btn"
                    onClick={() => removeFromCart(item.id, item.size)}
                    aria-label={`Remove ${item.name}`}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="shipping-free">Free</span>
            </div>
            <div className="summary-divider" />
            <div className="summary-row summary-total">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <Link to="/checkout" className="btn-checkout">
              Proceed to Checkout
            </Link>
            <Link to="/" className="btn-continue-link">
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}

export default Cart;
