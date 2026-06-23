import { Link } from 'react-router-dom';
import '../styles/Footer.css';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-section quick-links">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/">Shop</Link></li>
            <li><Link to="/cart">Cart</Link></li>
            <li><Link to="/account">My Account</Link></li>
          </ul>
        </div>

        <div className="footer-section legal">
          <h4>Legal</h4>
          <ul>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions">Terms & Conditions</Link></li>
            <li><Link to="/refund-policy">Refund Policy</Link></li>
            <li><Link to="/shipping-policy">Shipping Policy</Link></li>
          </ul>
        </div>

        <div className="footer-section contact">
          <h4>Contact</h4>
          <p>Email: support@shabana-styles.com</p>
          <p>Phone: +91 7013831801</p>
          <p>WhatsApp: +91 7013831801</p>
        </div>

        <div className="footer-section social">
          <h4>Follow</h4>
          <p>
            <a href="https://instagram.com/shabana-styles" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a> • <a href="https://facebook.com/shabana-styles" target="_blank" rel="noopener noreferrer" aria-label="Facebook">Facebook</a>
          </p>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} Shabana Styles</div>
    </footer>
  );
}

export default Footer;
