import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, phone };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: payload,
      });

      login(data.customer, data.token);
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels', {
        replace: true,
      });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card auth-card">
      <h1 id="auth-heading">
        {mode === 'login' ? 'Sign In to SwiftParcel' : 'Create Customer Account'}
      </h1>
      <p className="subtitle">
        {mode === 'login'
          ? 'Book courier shipments and track live parcel status.'
          : 'Register as a customer to start booking parcels.'}
      </p>

      <div className="tab-toggle" role="group" aria-label="Authentication mode">
        <button
          type="button"
          className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} aria-labelledby="auth-heading">
        {mode === 'register' && (
          <>
            <div className="form-group">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="auth-phone">Phone Number</label>
              <input
                id="auth-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="auth-email">Email Address</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="auth-password">Password</label>
          <div className="password-row">
            <input
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ inlineSize: '100%' }}
          disabled={submitting}
        >
          {submitting
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>
    </section>
  );
}
