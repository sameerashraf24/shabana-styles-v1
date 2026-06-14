import { Link, useLocation, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import '../styles/Order.css';
import '../styles/Cart.css';

function OrderSuccess({ isAdmin = false }) {
  const location = useLocation();
  const { orderId, customerName, total } = location.state || {};

  if (!orderId) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <Navbar isAdmin={isAdmin} />
      <div className="order-page animate-fade-in">
        <div className="order-success-card">
          <div className="success-checkmark">
            <div className="success-check-icon">✓</div>
          </div>
          <h1>Order Placed Successfully</h1>
          <p className="success-subtitle">Thank you for shopping with Shabana Styles</p>

          <div className="success-details">
            <div className="success-detail-row">
              <span className="success-label">Order ID</span>
              <span className="success-value order-id">{orderId}</span>
            </div>
            <div className="success-detail-row">
              <span className="success-label">Customer</span>
              <span className="success-value">{customerName}</span>
            </div>
            <div className="success-detail-row">
              <span className="success-label">Total Amount</span>
              <span className="success-value success-total">₹{total?.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="success-actions">
            <Link to="/" className="btn-continue-shopping">
              Continue Shopping
            </Link>
            <Link to={`/order/${orderId}`} className="btn-view-order">
              View Order Details
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default OrderSuccess;
