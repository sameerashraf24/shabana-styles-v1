import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../styles/Order.css';
import { getOrdersByUser } from '../utils/orderDB';

function MyOrders() {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    setLoading(true);
    getOrdersByUser(currentUser.uid).then((list) => {
      setOrders(list);
      setLoading(false);
    }).catch((err) => {
      console.error('Error loading user orders', err);
      setLoading(false);
    });
  }, [currentUser]);

  return (
    <>
      <Navbar />
      <div className="order-page animate-fade-in">
        <div className="order-details-container">
          <header className="order-details-header">
            <h1>My Orders</h1>
          </header>

          {loading ? (
            <div>Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="order-not-found">
              <h3>No orders yet</h3>
              <p>Once you place orders, they'll appear here.</p>
            </div>
          ) : (
            <div className="orders-grid">
              {orders.map((o) => (
                <article key={o.orderId} className="order-card">
                  <div className="order-card-row">
                    <div>
                      <div className="order-id-badge">{o.orderId}</div>
                      <div className="order-date">{new Date(o.createdAt).toLocaleString('en-IN')}</div>
                    </div>
                    <div>
                      <div className="order-amount">₹{o.total?.toLocaleString('en-IN')}</div>
                      <div className="order-status">{o.orderStatus} · {o.paymentStatus}</div>
                    </div>
                  </div>
                  <div style={{ marginTop: '0.8rem' }}>
                    <a href={`/order/${o.orderId}`} className="btn-continue-shopping">View Details</a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default MyOrders;
