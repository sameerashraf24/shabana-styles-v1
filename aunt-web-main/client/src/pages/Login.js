import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../config/firebase";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Sign in with Firebase Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Get the ID token to check custom claims
      const idTokenResult = await user.getIdTokenResult();
      const isAdmin = idTokenResult.claims.admin === true;

      if (!isAdmin) {
        setError("❌ You don't have admin privileges. Contact your administrator.");
        setLoading(false);
        return;
      }

      // Store admin session with Firebase user data
      const adminData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || "Admin",
        loginTime: new Date().toISOString(),
        isAdmin: true
      };

      localStorage.setItem("adminToken", JSON.stringify(adminData));
      localStorage.setItem("isAdmin", "true");
      
      onLogin(adminData);
      navigate("/admin");
    } catch (err) {
      console.error("Login error:", err);
      
      // Firebase specific error messages
      if (err.code === "auth/user-not-found") {
        setError("❌ User not found. Please check your email.");
      } else if (err.code === "auth/wrong-password") {
        setError("❌ Invalid password. Please try again.");
      } else if (err.code === "auth/invalid-email") {
        setError("❌ Invalid email format.");
      } else if (err.code === "auth/user-disabled") {
        setError("❌ This account has been disabled.");
      } else {
        setError(`❌ Login failed: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>🔐 Firebase Admin Login</h2>
        <p className="login-subtitle">Sign in with your Firebase account</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="form-input"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? "Signing in..." : "Login as Admin"}
          </button>
        </form>

        <div className="login-footer">
          <p>✅ Firebase Authentication + Custom Admin Claims</p>
          <p style={{ fontSize: "12px", marginTop: "10px", opacity: 0.7 }}>
            Admin access is granted via Firebase custom claims.
            Contact your administrator if you don't have access.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
