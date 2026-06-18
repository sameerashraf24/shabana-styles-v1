import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Navbar({ isAdmin = false, onSearch }) {
  const { cartCount } = useCart();
  const { currentUser, userProfile, logout } = useAuth();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <img src="/shabana-logo.jpg" alt="Shabana Styles Logo" className="navbar-logo" loading="lazy" />
        <h2>Shabana Styles</h2>
      </Link>
      <div className="navbar-search">
        <input
          type="text"
          placeholder="Search products..."
          className="search-input"
          onChange={(e) => onSearch && onSearch(e.target.value)}
        />
      </div>
      <div className="navbar-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/cart" className="nav-link cart-link" aria-label={`Cart, ${cartCount} items`}>
          <span className="cart-icon">🛒</span>
          {cartCount > 0 && (
            <span className="cart-badge">{cartCount}</span>
          )}
        </Link>

        {currentUser ? (
          <>
            <Link to="/account" className="nav-link">{userProfile?.name ? `Hi, ${userProfile.name.split(' ')[0]}` : 'My Account'}</Link>
            <Link to="/account/orders" className="nav-link">My Orders</Link>
            <button className="nav-link link-button" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}

        {/* Only show admin panel link for authenticated admins. Do not expose admin login to customers. */}
        {(isAdmin || userProfile?.role === 'admin') && (
          <Link to="/admin" className="nav-link">Admin Panel</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
