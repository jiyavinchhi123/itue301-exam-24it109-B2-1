import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_REDIRECTS = {
  customer: '/book',
  agent: '/agent',
  admin: '/my-parcels',
};

/**
 * Login page with email/password validation and role-based redirection.
 * Task 2 will replace the context-only login call with a backend API request.
 */
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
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
    return '';
  };

  /**
   * Future API integration boundary (Task 2):
   * Replace this helper with an async fetch/axios POST to /api/auth/login
   * returning { customer, token, role }.
   */
  const handleLoginSubmit = (e) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');

    const trimmedEmail = email.trim();
    const customerPayload = {
      name: trimmedEmail.split('@')[0],
      email: trimmedEmail,
    };

    login(customerPayload, 'pending-task2-api-token', selectedRole);
    navigate(ROLE_REDIRECTS[selectedRole] || '/my-parcels');
  };

  return (
    <section className="page-container auth-page">
      <div className="card auth-card">
        <div className="card-header">
          <h1>Sign in to SwiftParcel</h1>
          <p className="subtitle">
            Courier Booking &amp; Tracking Portal
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} noValidate className="form-stack">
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
              autoComplete="current-password"
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-role">Account Role</label>
            <select
              id="login-role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="customer">Customer</option>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
            <small className="field-hint">
              Task 1 role selector for route testing; Task 2 will receive role from the backend API.
            </small>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Login
          </button>
        </form>
      </div>
    </section>
  );
}
