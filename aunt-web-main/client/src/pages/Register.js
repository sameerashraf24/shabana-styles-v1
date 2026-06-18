import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Checkout.css';

function Register() {
  const { register, signInWithGoogle, sendVerificationEmail } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name || form.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
    if (!/^\d{10}$/.test(form.phone)) e.phone = 'Enter a valid 10-digit mobile number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password || form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords must match';
    return e;
  };

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      await register({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim(), password: form.password });
      setVerificationSent(true);
    } catch (err) {
      console.error('Register error', err);
      setErrors({ general: err.message || 'Registration failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setErrors({});
    setSubmitting(true);
    try {
      await signInWithGoogle();
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Google sign-in error', err);
      setErrors({ general: err.message || 'Google sign-in failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    try {
      await sendVerificationEmail();
      setErrors({ general: 'Verification email resent' });
    } catch (err) {
      setErrors({ general: err.message || 'Unable to resend verification' });
    }
  };

  return (
    <div className="checkout-page animate-fade-in">
      <div className="checkout-layout" style={{ maxWidth: 800, margin: '2rem auto' }}>
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h2>Create an Account</h2>

          <div style={{ marginBottom: '1rem' }}>
            <button type="button" className="btn-google" onClick={handleGoogle} disabled={submitting}>
              Continue with Google
            </button>
          </div>

          <div className="form-group">
            <label>Full Name *</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Your full name" />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label>Mobile Number *</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="10-digit mobile" maxLength={10} />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label>Confirm Password *</label>
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} />
            {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
          </div>

          {errors.general && <div className="checkout-submit-error">{errors.general}</div>}
          <button className="btn-place-order" type="submit" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Register'}
          </button>

          {verificationSent && (
            <div style={{ marginTop: '1rem' }} className="verification-message">
              <p>Verification email sent. Please verify your email.</p>
              <button type="button" className="link-button" onClick={handleResend}>Resend Verification Email</button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Register;
