import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Menu, X } from 'lucide-react';
import '../MainDashboard.css';

const NAV_ITEMS = [
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
  { to: '/future-scope', label: 'Roadmap' },
];

const PublicLayout = ({ user, children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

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

          <nav className="site-nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="site-header-actions">
            {user ? (
              <button
                type="button"
                className="btn-primary"
                onClick={() => navigate('/dashboard')}
              >
                Open Dashboard <ArrowRight size={16} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-primary btn-secondary"
                  onClick={() => navigate('/login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate('/login')}
                >
                  Create Account
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className={`mobile-nav-panel ${menuOpen ? 'open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`nav-link ${location.pathname === item.to ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
            {user ? (
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/dashboard');
                }}
              >
                Open Dashboard
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-primary btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/login');
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/login');
                  }}
                >
                  Create Account
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main style={{ flex: 1 }}>{children}</main>

      <footer className="site-footer">
        <div
          className="container-wide"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '20px',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
              TrustLink
            </div>
            <div style={{ fontSize: '0.84rem', color: '#9EAAB5' }}>
              Structured hiring workflows and mutual escrow agreements for skilled workforce operations.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.86rem' }}>
            <Link to="/how-it-works">How It Works</Link>
            <Link to="/about">About</Link>
            <Link to="/future-scope">Roadmap</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
