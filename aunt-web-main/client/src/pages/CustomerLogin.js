import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Checkout.css';

function CustomerLogin() {
  const { login, resetPassword, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error', err);
      if (err.code === 'auth/user-not-found') setError('User not found');
      else if (err.code === 'auth/wrong-password') setError('Incorrect password');
      else setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email) return setError('Enter your email to reset password');
    try {
      await resetPassword(email);
      setError('Password reset email sent');
    } catch (err) {
      setError(err.message || 'Unable to send reset email');
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Google sign-in error', err);
      setError(err.message || 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Welcome Back</h2>
        <p className="login-subtitle">Sign in to access your account</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} className="form-input" />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} className="form-input" />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-login" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
        </form>

        <div className="login-footer">
          <p>
            <button type="button" className="link-button" onClick={handleReset}>Forgot Password?</button>
          </p>
          <p>
            <button type="button" className="btn-google" onClick={handleGoogle} disabled={loading}>
              {loading ? 'Please wait...' : 'Continue with Google'}
            </button>
          </p>
          <p>New here? <Link to="/register">Create an account</Link></p>
        </div>
      </div>
    </div>
  );
}

export default CustomerLogin;
