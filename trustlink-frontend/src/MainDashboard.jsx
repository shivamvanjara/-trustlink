import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { History, LayoutDashboard, LogOut, ShieldCheck, UserCog } from 'lucide-react';
import './MainDashboard.css';
import ProfileSettings from './ProfileSettings';
import SeekerDashboard from './components/SeekerDashboard';
import ProviderDashboard from './components/ProviderDashboard';
import HistoryDashboard from './components/HistoryDashboard';
import AdminDashboard from './components/AdminDashboard';

const MainDashboard = ({ role, user, setUser, socket, onSignOut }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onSignOut) {
      onSignOut();
    } else if (setUser) {
      setUser(null);
    }
    navigate('/');
  };

  const accountLabel = user?.profile?.fullName || user?.profile?.companyName || user?.email;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="dashboard-header-inner">
          <div style={{ display: 'flex', gap: '28px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/" className="brand-link">
              <span className="brand-mark" aria-hidden="true">
                <ShieldCheck size={19} />
              </span>
              <span className="brand-name">TrustLink</span>
            </Link>

            <nav style={{ display: 'flex', gap: '20px', fontSize: '0.88rem', fontWeight: 600 }} aria-label="Workspace links">
              <Link to="/how-it-works" className="nav-link">How It Works</Link>
              <Link to="/about" className="nav-link">About</Link>
              <Link to="/future-scope" className="nav-link">Roadmap</Link>
            </nav>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {user && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--bg-surface-alt)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '6px 12px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                <span>{accountLabel}</span>
                <span className="status-tag status-tag--teal">{role}</span>
              </div>
            )}

            <button
              type="button"
              className="btn-primary btn-secondary btn-sm"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {role !== 'admin' && (
          <div className="tab-strip" role="tablist" aria-label="Dashboard sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'dashboard'}
              className={`tab-strip-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={16} />
              My Dashboard
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'history'}
              className={`tab-strip-btn ${activeTab === 'history' ? 'active' : ''}`}
              onClick={() => setActiveTab('history')}
            >
              <History size={16} />
              Work History
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              className={`tab-strip-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <UserCog size={16} />
              Manage Profile
            </button>
          </div>
        )}

        {activeTab === 'dashboard' && (
          role === 'admin' ? (
            <AdminDashboard user={user} socket={socket} />
          ) : role === 'seeker' ? (
            <SeekerDashboard user={user} socket={socket} onNavigateTab={setActiveTab} />
          ) : (
            <ProviderDashboard user={user} socket={socket} onNavigateTab={setActiveTab} />
          )
        )}

        {activeTab === 'history' && (
          <HistoryDashboard user={user} role={role} />
        )}

        {activeTab === 'profile' && (
          <ProfileSettings user={user} setUser={setUser} role={role} />
        )}
      </main>
    </div>
  );
};

export default MainDashboard;
