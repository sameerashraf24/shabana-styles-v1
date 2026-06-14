import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import '../styles/Checkout.css';

function Account() {
  const { userProfile, logout } = useAuth();

  const createdAt = userProfile?.createdAt && userProfile.createdAt.toDate ? userProfile.createdAt.toDate().toLocaleDateString('en-IN') : '—';

  return (
    <>
      <Navbar />
      <div className="checkout-page animate-fade-in">
        <div className="checkout-layout" style={{ maxWidth: 900, margin: '2rem auto' }}>
          <div className="checkout-form" style={{ padding: '2rem' }}>
            <h2>My Account</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="profile-card">
                <h3>Profile</h3>
                <div className="profile-row"><strong>Name:</strong> <span>{userProfile?.name || '—'}</span></div>
                <div className="profile-row"><strong>Email:</strong> <span>{userProfile?.email || '—'}</span></div>
                <div className="profile-row"><strong>Phone:</strong> <span>{userProfile?.phone || '—'}</span></div>
                <div className="profile-row"><strong>Member since:</strong> <span>{createdAt}</span></div>
              </div>

              <div className="profile-card">
                <h3>Quick Links</h3>
                <ul>
                  <li><Link to="/account/orders">My Orders</Link></li>
                  <li><button className="link-button" onClick={logout}>Logout</button></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Account;
