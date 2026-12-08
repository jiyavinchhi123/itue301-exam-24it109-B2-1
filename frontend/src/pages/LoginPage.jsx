import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../services/api';

const ROLE_REDIRECTS = {
  customer: '/book',
  agent: '/agent',
  admin: '/my-parcels',
};

/**
 * Login & Customer Registration page with form validation,
 * backend JWT authentication, and role-based redirection.
 */
export default function LoginPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    if (isRegisterMode && !name.trim()) {
      return 'Full name is required.';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return 'Email address is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Password is required.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (isRegisterMode && !phone.trim()) {
      return 'Phone number is required.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      if (isRegisterMode) {
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
        });
        setIsRegisterMode(false);
        setPassword('');
        setSuccessMsg('Registration successful! Please sign in with your email and password.');
        return;
      }

      const authData = await loginUser(email.trim(), password);
      const { customer, token, role } = authData;

      if (!token || !role) {
        throw new Error('Invalid authentication response from server.');
      }

      login(customer, token, role);
      navigate(ROLE_REDIRECTS[role] || '/my-parcels');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setIsRegisterMode((prev) => !prev);
    setError('');
    setSuccessMsg('');
  };

  return (
    <section className="page-container auth-page">
      <div className="card auth-card">
        <div className="card-header">
          <h1>{isRegisterMode ? 'Create SwiftParcel Account' : 'Sign in to SwiftParcel'}</h1>
          <p className="subtitle">Courier Booking &amp; Tracking Portal</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" role="status">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="form-stack">
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="register-name">Full Name</label>
                <input
                  id="register-name"
                  type="text"
                  placeholder="e.g., Jiya Patel"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="register-phone">Phone Number</label>
                <input
                  id="register-phone"
                  type="tel"
                  placeholder="e.g., 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting
              ? isRegisterMode
                ? 'Creating Account...'
                : 'Signing in...'
              : isRegisterMode
                ? 'Register'
                : 'Login'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: 'transparent', color: 'var(--blue-accent)' }}
            onClick={toggleMode}
          >
            {isRegisterMode
              ? 'Already have an account? Sign in'
              : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    </section>
  );
}
