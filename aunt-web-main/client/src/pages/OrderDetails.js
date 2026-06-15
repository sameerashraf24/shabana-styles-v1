import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../styles/Order.css';
import { getOrderById } from '../utils/orderDB';

function OrderDetails({ isAdmin = false }) {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);

    getOrderById(orderId).then((data) => {
      if (data) {
        setOrder(data);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
      setLoading(false);
    });
  }, [orderId]);

  const { currentUser } = useAuth();

  useEffect(() => {
    if (!order) return;
    const adminToken = localStorage.getItem('adminToken');
    const isOwner = currentUser && order.userId && currentUser.uid === order.userId;
    if (!isOwner && !adminToken) {
      setNotFound(true);
    }
  }, [order, currentUser]);

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    return new Date(isoString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <>
        <Navbar isAdmin={isAdmin} />
        <div className="order-page animate-fade-in">
          <div className="order-details-container">
            <div className="skeleton" style={{ width: '200px', height: '32px', marginBottom: '2rem' }} />
            <div className="order-details-grid">
              <div className="order-card skeleton" style={{ height: '280px', opacity: 1 }} />
              <div className="order-card skeleton" style={{ height: '280px', opacity: 1 }} />
            </div>
            <div className="order-card skeleton" style={{ height: '200px', marginTop: '1.5rem', opacity: 1 }} />
          </div>
        </div>
      </>
    );
  }

  if (notFound) {
    return (
      <>
        <Navbar isAdmin={isAdmin} />
        <div className="order-page animate-fade-in">
          <div className="order-not-found">
            <h2>Order Not Found</h2>
            <p>We couldn't find an order with ID <strong>{orderId}</strong>.</p>
            <Link to="/" className="btn-continue-shopping">Continue Shopping</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} />
      <div className="order-page animate-fade-in">
        <div className="order-details-container">
          <header className="order-details-header">
            <div>
              <h1>Order Details</h1>
              <span className="order-id-badge">{order.orderId}</span>
            </div>
            <Link to="/" className="checkout-back-link">← Continue Shopping</Link>
          </header>

          <div className="order-status-bar">
            <div className="status-chip">
              <span className="status-label">Payment</span>
              <span className={`status-value status-${order.paymentStatus?.toLowerCase()}`}>
                {order.paymentStatus}
              </span>
            </div>
            <div className="status-chip">
              <span className="status-label">Order Status</span>
              <span className={`status-value status-${order.orderStatus?.toLowerCase()}`}>
                {order.orderStatus}
              </span>
            </div>
            <div className="status-chip">
              <span className="status-label">Placed On</span>
              <span className="status-value">{formatDate(order.createdAt)}</span>
            </div>
          </div>

          <div className="order-details-grid">
            <section className="order-card">
              <h2>Customer Information</h2>
              <div className="order-info-list">
                <div className="order-info-row">
                  <span>Name</span>
                  <span>{order.customerName}</span>
                </div>
                <div className="order-info-row">
                  <span>Phone</span>
                  <span>{order.phone}</span>
                </div>
                <div className="order-info-row">
                  <span>Email</span>
                  <span>{order.email}</span>
                </div>
                <div className="order-info-row">
                  <span>Address</span>
                  <span>{order.address}</span>
                </div>
                <div className="order-info-row">
                  <span>City</span>
                  <span>{order.city}</span>
                </div>
                <div className="order-info-row">
                  <span>State</span>
                  <span>{order.state}</span>
                </div>
                <div className="order-info-row">
                  <span>Pincode</span>
                  <span>{order.pincode}</span>
                </div>
              </div>
            </section>

            { (order.razorpay_payment_id || order.razorpay_order_id) && (
              <section className="order-card">
                <h2>Payment Details</h2>
                <div className="order-info-list">
                  <div className="order-info-row">
                    <span>Payment Status</span>
                    <span>{order.paymentStatus}</span>
                  </div>
                  {order.razorpay_payment_id && (
                    <div className="order-info-row">
                      <span>Razorpay Payment ID</span>
                      <span>{order.razorpay_payment_id}</span>
                    </div>
                  )}
                  {order.razorpay_order_id && (
                    <div className="order-info-row">
                      <span>Razorpay Order ID</span>
                      <span>{order.razorpay_order_id}</span>
                    </div>
                  )}
                </div>
              </section>
            )}

            <section className="order-card">
              <h2>Order Summary</h2>
              <div className="order-info-list">
                <div className="order-info-row">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal?.toLocaleString('en-IN')}</span>
                </div>
                <div className="order-info-row">
                  <span>Shipping</span>
                  <span className="shipping-free">
                    {order.shipping === 0 ? 'Free' : `₹${order.shipping?.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="order-info-row order-total-row">
                  <span>Total</span>
                  <span>₹{order.total?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </section>
          </div>

          <section className="order-card order-products-card">
            <h2>Products Purchased</h2>
            <div className="order-products-list">
              {order.products?.map((item, index) => (
                <article key={`${item.id}-${item.size}-${index}`} className="order-product-item">
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <div className="order-product-info">
                    <span className="order-product-name">{item.name}</span>
                    <span className="order-product-meta">Size: {item.size} · Qty: {item.quantity}</span>
                  </div>
                  <span className="order-product-price">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

export default OrderDetails;
