import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  ShieldCheck,
  Activity,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Award,
  Scale,
  Search,
  X,
} from 'lucide-react';
import { API_BASE_URL } from '../apiConfig';

const API_BASE = API_BASE_URL;

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('pnl');
  const [metricsData, setMetricsData] = useState(null);
  const [bonds, setBonds] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedBond, setSelectedBond] = useState(null);
  const [actionType, setActionType] = useState('PENALIZE_SEEKER');
  const [penaltyAmount, setPenaltyAmount] = useState(1500);
  const [trustPenalty, setTrustPenalty] = useState(15);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [resolving, setResolving] = useState(false);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [metricsRes, bondsRes, usersRes] = await Promise.all([
        axios.get(`${API_BASE}/admin/metrics`),
        axios.get(`${API_BASE}/admin/bonds`),
        axios.get(`${API_BASE}/admin/users`),
      ]);
      setMetricsData(metricsRes.data);
      setBonds(bondsRes.data);
      setUsersList(usersRes.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to load admin operations data.';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  useEffect(() => {
    if (!selectedBond) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedBond(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBond]);

  const handleResolveBreach = async (e) => {
    e.preventDefault();
    if (!selectedBond) return;
    setResolving(true);
    try {
      const res = await axios.post(`${API_BASE}/admin/bonds/resolve-breach`, {
        bondId: selectedBond._id,
        action: actionType,
        penaltyAmount,
        trustScorePenalty: trustPenalty,
        resolutionNotes,
      });
      toast.success(res.data.message || 'Breach resolution recorded.');
      setSelectedBond(null);
      setResolutionNotes('');
      fetchAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resolve breach.');
    } finally {
      setResolving(false);
    }
  };

  const handleUpdateTrustScore = async (userId, currentScore, delta) => {
    const newScore = Math.max(0, Math.min(100, currentScore + delta));
    try {
      await axios.patch(`${API_BASE}/admin/users/${userId}/trust-score`, { trustScore: newScore });
      toast.success(`Trust score updated to ${newScore}.`);
      setUsersList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, trustScore: newScore } : u))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update trust score.');
    }
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const m = metricsData?.metrics || {};
  const pnl = metricsData?.pnl || {};

  return (
    <div className="dashboard-content">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <span className="status-tag status-tag--teal" style={{ marginBottom: '10px' }}>
            <ShieldCheck size={14} /> Operations Control
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.02em' }}>
            Financial Ledger and Breach Resolution
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: 0 }}>
            Inspect platform escrow volume, resolve contract disputes, and manage user trust scores.
          </p>
        </div>

        <button type="button" onClick={fetchAdminData} className="btn-primary btn-secondary" disabled={loading}>
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          {loading ? 'Refreshing...' : 'Refresh Data'}
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="subtab-group" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pnl'}
          className={`subtab-btn ${activeTab === 'pnl' ? 'active' : ''}`}
          onClick={() => setActiveTab('pnl')}
        >
          <DollarSign size={15} /> Profit and Loss
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'decorum'}
          className={`subtab-btn ${activeTab === 'decorum' ? 'active' : ''}`}
          onClick={() => setActiveTab('decorum')}
        >
          <Scale size={15} /> Breach Desk
          {m.breachedBondsCount > 0 && (
            <span className="status-tag status-tag--danger mono-num">{m.breachedBondsCount}</span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'overview'}
          className={`subtab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Activity size={15} /> Operations Metrics
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          className={`subtab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={15} /> User Directory
        </button>
      </div>

      {loadError && (
        <div role="alert" className="callout-banner callout-banner--danger" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
            <AlertTriangle size={18} />
            <span>{loadError}</span>
          </div>
          <button type="button" className="btn-primary btn-secondary btn-sm" onClick={fetchAdminData}>
            Retry
          </button>
        </div>
      )}

      {/* TAB 1: P&L LEDGER */}
      {activeTab === 'pnl' && (
        <div>
          <div className="grid-kpi" style={{ marginBottom: '24px' }}>
            <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--status-info)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase' }}>Gross Escrow Volume</span>
                <DollarSign size={17} color="var(--status-info)" />
              </div>
              <div className="mono-num" style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '4px' }}>
                ₹{(pnl.grossEscrowVolume || 0).toLocaleString()}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total capital committed to bonds</span>
            </div>

            <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--status-success)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase' }}>Protocol Fees Earned</span>
                <TrendingUp size={17} color="var(--status-success)" />
              </div>
              <div className="mono-num" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--status-success)', marginBottom: '4px' }}>
                ₹{(pnl.totalProtocolFees || 0).toLocaleString()}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>5% service fee on settled bonds</span>
            </div>

            <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--status-danger)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase' }}>Breach Penalties</span>
                <AlertTriangle size={17} color="var(--status-danger)" />
              </div>
              <div className="mono-num" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--status-danger)', marginBottom: '4px' }}>
                ₹{(pnl.totalBreachRefunds || 0).toLocaleString()}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Penalties levied on contract breaches</span>
            </div>

            <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--accent-primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase' }}>Net Protocol Profit</span>
                <Award size={17} color="var(--accent-primary)" />
              </div>
              <div className="mono-num" style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '4px' }}>
                ₹{(pnl.netProfit || 0).toLocaleString()}
              </div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fees and penalty share minus overhead</span>
            </div>
          </div>

          <div className="surface-panel" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DollarSign size={18} color="var(--accent-primary)" /> Profit and Loss Statement
            </h2>

            <div className="table-wrap">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Line Item</th>
                    <th>Description</th>
                    <th style={{ textAlign: 'right' }}>Amount (INR)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ fontWeight: 600 }}>Gross Escrow Volume</td>
                    <td style={{ color: 'var(--text-secondary)' }}>Total capital committed by Providers and Seekers</td>
                    <td className="mono-num" style={{ textAlign: 'right', fontWeight: 600 }}>
                      ₹{(pnl.grossEscrowVolume || 0).toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--status-success)' }}>Protocol Service Revenue (5%)</td>
                    <td style={{ color: 'var(--text-secondary)' }}>Commission on completed and resolved bonds</td>
                    <td className="mono-num" style={{ textAlign: 'right', color: 'var(--status-success)', fontWeight: 600 }}>
                      + ₹{(pnl.totalProtocolFees || 0).toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--status-danger)' }}>Breach Penalty Retained Share (20%)</td>
                    <td style={{ color: 'var(--text-secondary)' }}>Platform fee retained from resolved breach slashes</td>
                    <td className="mono-num" style={{ textAlign: 'right', color: 'var(--status-danger)', fontWeight: 600 }}>
                      + ₹{Math.round((pnl.totalBreachRefunds || 0) * 0.2).toLocaleString()}
                    </td>
                  </tr>
                  <tr>
                    <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Estimated Cloud and Gateway Expenses</td>
                    <td style={{ color: 'var(--text-secondary)' }}>Infrastructure, email, and payment gateway overhead</td>
                    <td className="mono-num" style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                      - ₹{(pnl.operatingExpenses || 0).toLocaleString()}
                    </td>
                  </tr>
                  <tr style={{ background: 'var(--bg-surface-alt)' }}>
                    <td style={{ fontWeight: 700, fontSize: '0.98rem' }}>Net Operating Profit</td>
                    <td style={{ color: 'var(--text-secondary)' }}>Retained platform operating margin</td>
                    <td className="mono-num" style={{ textAlign: 'right', fontWeight: 700, fontSize: '1.05rem', color: 'var(--accent-primary)' }}>
                      ₹{(pnl.netProfit || 0).toLocaleString()}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BREACH RESOLUTION DESK */}
      {activeTab === 'decorum' && (
        <div className="surface-panel" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scale size={18} color="var(--accent-primary)" /> Breach Resolution Desk
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 20px' }}>
            Inspect active, disputed, or breached bonds, adjust trust scores, and record settlement rulings.
          </p>

          {loading ? (
            <div className="state-panel">
              <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Loading bond records...</p>
            </div>
          ) : bonds.length === 0 ? (
            <div className="state-panel">
              <p style={{ margin: 0, fontSize: '0.9rem' }}>No bonds found in the ledger.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '14px' }}>
              {bonds.map((b) => {
                const isAlert = b.status === 'BREACHED' || b.status === 'DISPUTED';
                return (
                  <div
                    key={b._id}
                    style={{
                      background: isAlert ? 'var(--status-danger-bg)' : 'var(--bg-surface)',
                      border: `1px solid ${isAlert ? 'var(--status-danger-border)' : 'var(--border-subtle)'}`,
                      borderRadius: 'var(--radius-md)',
                      padding: '18px 20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                          <span
                            className={`status-tag ${
                              b.status === 'ACTIVE'
                                ? 'status-tag--success'
                                : b.status === 'ADMIN_RESOLVED'
                                ? 'status-tag--info'
                                : 'status-tag--danger'
                            }`}
                          >
                            {b.status.replace(/_/g, ' ')}
                          </span>
                          <span className="mono-num" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            ID: {b._id}
                          </span>
                        </div>

                        <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 700 }}>
                          Seeker: {b.seekerId?.email || 'N/A'} | Provider: {b.providerId?.email || 'N/A'}
                        </h3>

                        <div className="mono-num" style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          <span>Salary: ₹{b.monthlySalary?.toLocaleString()}</span>
                          <span>Provider Escrow: ₹{b.providerEscrowContribution?.toLocaleString()}</span>
                          <span>Seeker Token: ₹{b.seekerInitialToken?.toLocaleString()}</span>
                        </div>

                        {b.adminResolution && (
                          <div
                            className="callout-banner callout-banner--info"
                            style={{ marginTop: '10px', padding: '8px 12px', fontSize: '0.84rem' }}
                          >
                            Resolution Note: {b.adminResolution}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBond(b);
                          setPenaltyAmount(Math.round((b.providerEscrowContribution || 3000) * 0.4));
                        }}
                        className={`btn-primary btn-sm ${b.status === 'ADMIN_RESOLVED' ? 'btn-secondary' : ''}`}
                      >
                        {b.status === 'ADMIN_RESOLVED' ? 'Review Case' : 'Resolve Breach'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OPERATIONS METRICS */}
      {activeTab === 'overview' && (
        <div className="grid-kpi">
          <div className="surface-panel" style={{ padding: '20px' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
              Registered Users
            </span>
            <div className="mono-num" style={{ fontSize: '2rem', fontWeight: 700, marginTop: '8px' }}>
              {m.totalUsers || 0}
            </div>
          </div>
          <div className="surface-panel" style={{ padding: '20px' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
              Worker Seekers
            </span>
            <div className="mono-num" style={{ fontSize: '2rem', fontWeight: 700, marginTop: '8px', color: 'var(--status-info)' }}>
              {m.totalSeekers || 0}
            </div>
          </div>
          <div className="surface-panel" style={{ padding: '20px' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
              Job Providers
            </span>
            <div className="mono-num" style={{ fontSize: '2rem', fontWeight: 700, marginTop: '8px', color: 'var(--status-success)' }}>
              {m.totalProviders || 0}
            </div>
          </div>
          <div className="surface-panel" style={{ padding: '20px' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
              Active Bonds
            </span>
            <div className="mono-num" style={{ fontSize: '2rem', fontWeight: 700, marginTop: '8px', color: 'var(--accent-primary)' }}>
              {m.activeBonds || 0}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="surface-panel" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              marginBottom: '18px',
            }}
          >
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
              User Directory and Trust Scores
            </h2>
            <div style={{ position: 'relative', width: '280px', maxWidth: '100%' }}>
              <Search
                size={15}
                aria-hidden="true"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                aria-label="Search users by email or role"
                placeholder="Search email or role..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '36px' }}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Trust Score</th>
                  <th style={{ textAlign: 'right' }}>Adjust Score</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '28px' }}>
                      No matching users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 600 }}>{u.email}</td>
                      <td>
                        <span
                          className={`status-tag ${
                            u.role === 'seeker'
                              ? 'status-tag--info'
                              : u.role === 'provider'
                              ? 'status-tag--success'
                              : 'status-tag--teal'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <strong
                          className="mono-num"
                          style={{
                            color:
                              u.trustScore >= 70
                                ? 'var(--status-success)'
                                : u.trustScore >= 40
                                ? 'var(--status-warning)'
                                : 'var(--status-danger)',
                          }}
                        >
                          {u.trustScore} / 100
                        </strong>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            type="button"
                            className="btn-primary btn-secondary btn-sm"
                            onClick={() => handleUpdateTrustScore(u._id, u.trustScore, 10)}
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            className="btn-primary btn-danger-outline btn-sm"
                            onClick={() => handleUpdateTrustScore(u._id, u.trustScore, -15)}
                          >
                            -15
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RESOLVE BREACH MODAL */}
      {selectedBond && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="breach-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedBond(null);
          }}
        >
          <div className="modal-panel" style={{ maxWidth: '480px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 id="breach-modal-title" style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
                Resolve Contract Breach
              </h3>
              <button
                type="button"
                aria-label="Close resolution modal"
                onClick={() => setSelectedBond(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleResolveBreach} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label htmlFor="breach-action" className="form-label">Resolution Action</label>
                <select
                  id="breach-action"
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="form-input"
                >
                  <option value="PENALIZE_SEEKER">Penalize Seeker (Worker Abandonment)</option>
                  <option value="PENALIZE_PROVIDER">Penalize Provider (Wrongful Termination)</option>
                  <option value="MUTUAL_SETTLE">Mutual Settlement (50/50 Escrow Split)</option>
                </select>
              </div>

              <div>
                <label htmlFor="breach-penalty" className="form-label">Penalty Amount (INR)</label>
                <input
                  id="breach-penalty"
                  type="number"
                  value={penaltyAmount}
                  onChange={(e) => setPenaltyAmount(Number(e.target.value))}
                  className="form-input mono-num"
                />
              </div>

              <div>
                <label htmlFor="breach-trust-penalty" className="form-label">Trust Score Deduction (Points)</label>
                <input
                  id="breach-trust-penalty"
                  type="number"
                  value={trustPenalty}
                  onChange={(e) => setTrustPenalty(Number(e.target.value))}
                  className="form-input mono-num"
                />
              </div>

              <div>
                <label htmlFor="breach-notes" className="form-label">Resolution Summary Notes</label>
                <textarea
                  id="breach-notes"
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Enter formal resolution notes..."
                  className="form-input"
                  rows="3"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={resolving}>
                  {resolving ? 'Applying Resolution...' : 'Apply Resolution'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBond(null)}
                  className="btn-primary btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
