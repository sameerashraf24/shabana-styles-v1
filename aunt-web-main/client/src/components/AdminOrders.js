import { useEffect, useMemo, useState } from 'react';
import { ORDER_STATUS, subscribeToOrders, updateOrderStatus } from '../utils/orderDB';
import '../styles/AdminOrders.css';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'processing', label: 'Processing' },
  { key: 'completed', label: 'Completed' },
];

const ADMIN_STATUS_OPTIONS = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PROCESSING,
  ORDER_STATUS.SHIPPED,
  ORDER_STATUS.DELIVERED,
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToOrders((firebaseOrders) => {
      setOrders(firebaseOrders);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredOrders = useMemo(() => {
    if (activeFilter === 'all') return orders;

    return orders.filter((order) => {
      const status = order.orderStatus?.toLowerCase();
      if (activeFilter === 'pending') return status === 'pending';
      if (activeFilter === 'processing') return status === 'processing';
      if (activeFilter === 'completed') {
        return status === 'shipped' || status === 'delivered';
      }
      return true;
    });
  }, [orders, activeFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    await updateOrderStatus(orderId, newStatus);
    setUpdatingId(null);
  };

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    return new Date(isoString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="admin-orders-section">
      <div className="admin-orders-header">
        <h3>Orders ({orders.length})</h3>
        <div className="order-filters">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`order-filter-btn ${activeFilter === filter.key ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="admin-orders-loading">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="admin-order-row skeleton" style={{ height: '80px', opacity: 1 }} />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <p className="no-products">No orders found{activeFilter !== 'all' ? ` with "${activeFilter}" status` : ''}.</p>
      ) : (
        <div className="admin-orders-table-wrapper">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Date</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.orderId}>
                  <td className="order-id-cell">{order.orderId}</td>
                  <td>{order.customerName}</td>
                  <td>{order.phone}</td>
                  <td className="amount-cell">₹{order.total?.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`payment-badge payment-${order.paymentStatus?.toLowerCase()}`}>
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`order-badge order-${order.orderStatus?.toLowerCase()}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="date-cell">{formatDate(order.createdAt)}</td>
                  <td>
                    <select
                      value={order.orderStatus}
                      onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                      disabled={updatingId === order.orderId}
                      className="order-status-select"
                    >
                      {ADMIN_STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
