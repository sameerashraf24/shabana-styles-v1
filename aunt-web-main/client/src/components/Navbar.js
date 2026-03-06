import { Link } from "react-router-dom";

function Navbar({ isAdmin = false, onSearch }) {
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
        {isAdmin ? (
          <Link to="/admin" className="nav-link">Admin Panel</Link>
        ) : (
          <Link to="/login" className="nav-link">Admin Login</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
