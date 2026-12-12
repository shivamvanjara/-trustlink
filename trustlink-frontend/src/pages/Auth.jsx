import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, Lock, Mail, ShieldCheck, User, AlertCircle } from 'lucide-react';
import '../MainDashboard.css';
import { API_BASE_URL } from '../apiConfig';

const ROLES = [
  { key: 'seeker', label: 'Seeker', icon: User, hint: 'Find verified jobs and manage work agreements' },
  { key: 'provider', label: 'Provider', icon: Building2, hint: 'Post openings, review candidates, and fund bonds' },
  { key: 'admin', label: 'Admin', icon: ShieldCheck, hint: 'Inspect escrow ledger and resolve disputes' },
];

const Auth = ({ setUser, role, setRole }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/signup`, {
        email: formData.email.trim(),
        password: formData.password,
        role,
      });
      toast.success(res.data.message || 'Account created. Please sign in.');
      setIsSignup(false);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to create account. Check your details and try again.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/login`, {
        email: formData.email.trim(),
        password: formData.password,
        role,
      });
      setUser(res.data.user);
      toast.success('Signed in to TrustLink.');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email, password, or selected role.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const activeRoleMeta = ROLES.find((r) => r.key === role) || ROLES[0];

  return (
    <div className="page-shell">
      <header className="site-header">
        <div className="container-wide site-header-inner">
          <Link to="/" className="brand-link">
            <span className="brand-mark" aria-hidden="true">
              <ShieldCheck size={19} />
            </span>
            <span className="brand-name">TrustLink</span>
          </Link>
          <Link to="/" className="btn-primary btn-secondary btn-sm">
            <ArrowLeft size={15} /> Back to Home
          </Link>
        </div>
      </header>

      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '36px 16px',
        }}
      >
        <div
          className="surface-panel"
          style={{ width: '100%', maxWidth: '460px', padding: '32px' }}
        >
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.02em' }}>
              {isSignup ? 'Create a TrustLink account' : 'Sign in to TrustLink'}
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Select your workspace role and enter your credentials.
            </p>
          </div>

          {/* Role Selector */}
          <div style={{ marginBottom: '22px' }}>
            <span className="form-label" id="role-group-label">Account Role</span>
            <div
              role="radiogroup"
              aria-labelledby="role-group-label"
              className="subtab-group"
              style={{ display: 'flex', width: '100%', marginBottom: '8px' }}
            >
              {ROLES.map((item) => {
                const IconComp = item.icon;
                const selected = role === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`subtab-btn ${selected ? 'active' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => {
                      setRole(item.key);
                      setFormError('');
                    }}
                  >
                    <IconComp size={15} />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {activeRoleMeta.hint}
            </p>
          </div>

          {formError && (
            <div
              role="alert"
              className="callout-banner callout-banner--danger"
              style={{ marginBottom: '18px', padding: '12px 14px', fontSize: '0.86rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{formError}</span>
              </div>
            </div>
          )}

          <form onSubmit={isSignup ? handleSignup : handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label htmlFor="auth-email" className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={17}
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="name@company.com"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={17}
                  aria-hidden="true"
                  style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                />
                <input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  placeholder="Enter your password"
                  className="form-input"
                  style={{ paddingLeft: '40px' }}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary btn-lg"
              style={{ width: '100%', marginTop: '4px' }}
              disabled={loading}
            >
              {loading
                ? (isSignup ? 'Creating Account...' : 'Signing In...')
                : (isSignup ? 'Create Account' : 'Sign In')}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div
            style={{
              marginTop: '20px',
              paddingTop: '18px',
              borderTop: '1px solid var(--border-subtle)',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            {isSignup ? 'Already have an account?' : 'Need a new account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setFormError('');
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                color: 'var(--accent-primary)',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline',
                fontSize: '0.88rem',
              }}
            >
              {isSignup ? 'Sign In' : 'Create Account'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Auth;
