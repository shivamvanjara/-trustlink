import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Search,
  MapPin,
  Briefcase,
  Filter,
  DollarSign,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  Award,
  MessageSquare,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { SKILLS_DATA } from '../utils/skillsList';
import { API_BASE_URL } from '../apiConfig';
import ChatModal from './ChatModal';
import ContractModal from './ContractModal';

const API_BASE = API_BASE_URL;

const getStatusTagClass = (status) => {
  if (['HIRED', 'COMPLETED', 'ACTIVE'].includes(status)) return 'status-tag--success';
  if (['BOND_PENDING', 'TRIAL_STARTED', 'MUTUAL_CANCEL_REQ_PROVIDER', 'MUTUAL_CANCEL_REQ_SEEKER'].includes(status)) {
    return 'status-tag--warning';
  }
  if (['BREACHED', 'REJECTED'].includes(status)) return 'status-tag--danger';
  return 'status-tag--info';
};

const SeekerDashboard = ({ user, socket, onNavigateTab }) => {
  const [nearbyJobs, setNearbyJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [bondMap, setBondMap] = useState({});
  const [filterCity, setFilterCity] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [activeTab, setActiveTab] = useState('find');
  const [bonds, setBonds] = useState([]);
  const [cancelledJobIds, setCancelledJobIds] = useState(new Set());
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isContractOpen, setIsContractOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApps, setLoadingApps] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [applyingJobId, setApplyingJobId] = useState(null);

  const isProfileComplete = () => {
    const p = user?.profile;
    return !!(p?.fullName && p?.phone && p?.city);
  };

  const fetchNearbyJobs = useCallback(async (city = filterCity, skill = filterSkill) => {
    if (!user?._id) return;
    setLoadingJobs(true);
    setLoadError('');
    try {
      const params = new URLSearchParams({ seekerId: user._id });
      if (city) params.set('city', city);
      if (skill) params.set('skill', skill);
      const res = await axios.get(`${API_BASE}/jobs/nearby?${params.toString()}`);
      setNearbyJobs(res.data);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load available job openings.');
    } finally {
      setLoadingJobs(false);
    }
  }, [user?._id, filterCity, filterSkill]);

  const fetchMyApplications = useCallback(async () => {
    if (!user?._id) return;
    setLoadingApps(true);
    try {
      const [appsRes, bondsRes] = await Promise.all([
        axios.get(`${API_BASE}/applications/seeker/${user._id}`),
        axios.get(`${API_BASE}/bonds/user/${user._id}`),
      ]);
      const all = appsRes.data;

      const cancelledJobIdSet = new Set();
      all.filter((a) => a.status === 'CANCELLED').forEach((a) => {
        if (a.jobId?._id) cancelledJobIdSet.add(a.jobId._id.toString());
        else if (a.jobId) cancelledJobIdSet.add(a.jobId.toString());
      });
      setCancelledJobIds(cancelledJobIdSet);
      setMyApplications(all.filter((a) => !['CANCELLED', 'REJECTED'].includes(a.status)));

      setBonds(bondsRes.data);
      const map = {};
      bondsRes.data.forEach((b) => {
        const appIdObj = b.applicationId?._id || b.applicationId;
        if (appIdObj) map[appIdObj.toString()] = b;
      });
      setBondMap(map);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load your applications and bonds.');
    } finally {
      setLoadingApps(false);
    }
  }, [user?._id]);

  useEffect(() => {
    if (user) {
      fetchMyApplications();
      fetchNearbyJobs('', '');
    }
  }, [user]);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => {
      fetchMyApplications();
      fetchNearbyJobs();
    };
    const handleBondResolved = (data) => {
      toast.success(`Bond settled. Payout: ₹${data.payout}`);
      handleUpdate();
    };
    socket.on('APPLICATION_UPDATED', handleUpdate);
    socket.on('BOND_RESOLVED', handleBondResolved);
    socket.on('BOND_UPDATED', handleUpdate);
    return () => {
      socket.off('APPLICATION_UPDATED', handleUpdate);
      socket.off('BOND_RESOLVED', handleBondResolved);
      socket.off('BOND_UPDATED', handleUpdate);
    };
  }, [socket, fetchMyApplications, fetchNearbyJobs]);

  const applyForJob = async (job) => {
    if (!isProfileComplete()) {
      toast.error('Complete your profile (Name, Phone, and City) before applying.');
      return;
    }
    setApplyingJobId(job._id);
    try {
      await axios.post(`${API_BASE}/applications`, {
        jobId: job._id,
        seekerId: user._id,
        providerId: job.providerId._id || job.providerId,
      });
      toast.success('Application submitted.');
      setActiveTab('applications');
      fetchMyApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application.');
    } finally {
      setApplyingJobId(null);
    }
  };

  const handleSeekerPay = async (bondOrAppId) => {
    const tId = toast.loading('Opening payment gateway...');
    try {
      let bond = bondOrAppId;
      if (typeof bondOrAppId === 'string' || !bondOrAppId.seekerInitialToken) {
        bond = bonds.find(
          (b) =>
            (b.applicationId?._id || b.applicationId)?.toString() === bondOrAppId?.toString() ||
            b._id?.toString() === bondOrAppId?.toString()
        );
      }
      if (!bond) {
        toast.error('Bond record not found.', { id: tId });
        return;
      }

      const amount = Math.round(bond.seekerInitialToken);
      const { data: config } = await axios.get(`${API_BASE}/bonds/config`);
      const { data: order } = await axios.post(`${API_BASE}/bonds/create-order`, {
        amount,
        bondId: bond._id,
      });
      toast.dismiss(tId);

      if (!window.Razorpay) {
        toast.error('Payment gateway script did not load. Please refresh the page.');
        return;
      }

      const options = {
        key: config.key,
        amount: order.amount,
        name: 'TrustLink Escrow',
        description: `Worker Deposit: ₹${amount}`,
        order_id: order.id,
        handler: async (response) => {
          const vId = toast.loading('Confirming deposit...');
          try {
            await axios.post(`${API_BASE}/bonds/seeker-pay`, {
              bondId: bond._id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
            toast.success('Deposit confirmed. Employment bond is now active.', { id: vId });
            fetchMyApplications();
          } catch (err) {
            toast.error(err.response?.data?.message || 'Verification failed.', { id: vId });
          }
        },
        theme: { color: '#0F5C4D' },
      };
      new window.Razorpay(options).open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate payment.', { id: tId });
    }
  };

  const resolveBond = async (applicationId, resolutionType) => {
    try {
      await axios.post(`${API_BASE}/bonds/resolve`, { applicationId, resolutionType });
      toast.success('Settlement action submitted.');
      fetchMyApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit settlement action.');
    }
  };

  const calculateMatchScore = (job) => {
    const userSkills = user?.profile?.skills || [];
    const userCity = (user?.profile?.city || '').toLowerCase();
    const jobCity = (job?.city || '').toLowerCase();
    const jobTitle = (job?.title || '').toLowerCase();
    const jobSkills = Array.isArray(job?.requiredSkills)
      ? job.requiredSkills.map((s) => s.toLowerCase())
      : [];

    let score = 40;
    if (userCity && jobCity && (userCity.includes(jobCity) || jobCity.includes(userCity))) {
      score += 30;
    }

    const hasSkillMatch = userSkills.some((s) => {
      const lowerS = s.toLowerCase();
      return (
        jobTitle.includes(lowerS) ||
        jobSkills.some((js) => js.includes(lowerS) || lowerS.includes(js))
      );
    });

    if (hasSkillMatch) {
      score += 29;
    }

    return Math.min(99, score);
  };

  const visibleJobs = nearbyJobs
    .filter((job) => !cancelledJobIds.has(job._id?.toString()))
    .map((job) => ({ ...job, matchScore: calculateMatchScore(job) }))
    .sort((a, b) => b.matchScore - a.matchScore);

  const totalPayoutRecv = bonds.reduce((sum, b) => sum + (b.seekerPayout || 0), 0);
  const totalInvestment = bonds.reduce(
    (sum, b) => sum + (b.seekerTokenPaid ? b.seekerInitialToken : 0),
    0
  );

  return (
    <div className="dashboard-content">
      {/* Sub-navigation Tabs */}
      <div className="subtab-group" role="tablist" aria-label="Seeker views">
        {[
          { key: 'find', label: 'Open Positions', icon: Search },
          { key: 'applications', label: `My Applications (${myApplications.length})`, icon: Briefcase },
          { key: 'ledger', label: 'Escrow Ledger', icon: DollarSign },
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`subtab-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <IconComp size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loadError && (
        <div role="alert" className="callout-banner callout-banner--danger" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
            <AlertTriangle size={18} />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            className="btn-primary btn-secondary btn-sm"
            onClick={() => {
              fetchNearbyJobs();
              fetchMyApplications();
            }}
          >
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {activeTab === 'find' && (
        <>
          {!isProfileComplete() && (
            <div className="callout-banner callout-banner--warning" style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <AlertTriangle size={19} style={{ flexShrink: 0 }} />
                <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.45 }}>
                  <strong>Profile incomplete:</strong> Add your full name, phone number, and city in Manage Profile before applying for jobs.
                </p>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  className="btn-primary btn-amber btn-sm"
                  onClick={() => onNavigateTab('profile')}
                >
                  Complete Profile
                </button>
              )}
            </div>
          )}

          {/* Filter Bar */}
          <div className="surface-panel" style={{ padding: '18px 20px', marginBottom: '20px' }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchNearbyJobs(filterCity, filterSkill);
              }}
              style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}
            >
              <div style={{ flex: '1 1 200px' }}>
                <label htmlFor="filter-city" className="form-label">City</label>
                <div style={{ position: 'relative' }}>
                  <MapPin
                    size={16}
                    aria-hidden="true"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <input
                    id="filter-city"
                    type="text"
                    className="form-input"
                    placeholder="Filter by city..."
                    value={filterCity}
                    onChange={(e) => setFilterCity(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                  />
                </div>
              </div>

              <div style={{ flex: '1 1 220px' }}>
                <label htmlFor="filter-skill" className="form-label">Required Skill</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase
                    size={16}
                    aria-hidden="true"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <select
                    id="filter-skill"
                    className="form-input"
                    value={filterSkill}
                    onChange={(e) => setFilterSkill(e.target.value)}
                    style={{ paddingLeft: '36px' }}
                  >
                    <option value="">All Skills</option>
                    {SKILLS_DATA.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn-primary">
                  <Filter size={15} /> Filter
                </button>
                {(filterCity || filterSkill) && (
                  <button
                    type="button"
                    className="btn-primary btn-secondary"
                    onClick={() => {
                      setFilterCity('');
                      setFilterSkill('');
                      fetchNearbyJobs('', '');
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Job List */}
          <div style={{ display: 'grid', gap: '14px' }}>
            {loadingJobs ? (
              <div className="state-panel">
                <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
                <p style={{ margin: 0, fontSize: '0.92rem' }}>Loading open positions...</p>
              </div>
            ) : visibleJobs.length === 0 ? (
              <div className="state-panel">
                <Briefcase size={28} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
                <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                  No matching positions found
                </h3>
                <p style={{ margin: 0, fontSize: '0.88rem' }}>
                  Clear your city or skill filters to view all open positions.
                </p>
              </div>
            ) : (
              visibleJobs.map((job) => {
                const existingApp = myApplications.find(
                  (a) => a.jobId?._id === job._id || a.jobId === job._id
                );
                return (
                  <div key={job._id} className="surface-panel" style={{ padding: '20px 24px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '16px',
                      }}
                    >
                      <div style={{ flex: '1 1 320px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                          <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700 }}>{job.title}</h3>
                          <span className={`status-tag ${job.matchScore >= 70 ? 'status-tag--teal' : ''}`}>
                            <span className="mono-num">{job.matchScore}%</span> Skill &amp; City Match
                          </span>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            gap: '18px',
                            fontSize: '0.86rem',
                            color: 'var(--text-secondary)',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <Award size={15} color="var(--accent-primary)" />
                            {job.providerId?.profile?.companyName || job.providerId?.email || 'Employer'}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <MapPin size={15} />
                            {job.city}
                          </span>
                          <span className="mono-num" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                            ₹{Number(job.salary || 0).toLocaleString()}/month
                          </span>
                          <span>{job.bondDurationMonths || 6} mo tenure</span>
                        </div>
                      </div>

                      <div>
                        {existingApp ? (
                          <span className={`status-tag ${getStatusTagClass(existingApp.status)}`}>
                            {existingApp.status.replace(/_/g, ' ')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn-primary"
                            disabled={applyingJobId === job._id}
                            onClick={() => applyForJob(job)}
                          >
                            {applyingJobId === job._id ? 'Applying...' : 'Apply Now'}
                            {applyingJobId !== job._id && <ArrowUpRight size={16} />}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          {loadingApps ? (
            <div className="state-panel">
              <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
              <p style={{ margin: 0, fontSize: '0.92rem' }}>Loading your applications...</p>
            </div>
          ) : myApplications.length === 0 ? (
            <div className="state-panel">
              <Briefcase size={28} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                No active applications
              </h3>
              <p style={{ margin: '0 0 16px', fontSize: '0.88rem' }}>
                Browse open positions to apply for your next contract.
              </p>
              <button type="button" className="btn-primary btn-secondary btn-sm" onClick={() => setActiveTab('find')}>
                Browse Open Positions
              </button>
            </div>
          ) : (
            myApplications.map((app) => {
              const b =
                bondMap[app._id?.toString()] ||
                Object.values(bondMap).find(
                  (x) => (x.applicationId?._id || x.applicationId)?.toString() === app._id?.toString()
                );

              return (
                <div key={app._id} className="surface-panel" style={{ padding: '20px 24px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.12rem', fontWeight: 700 }}>
                        {app.jobId?.title || 'Contract Position'}
                      </h3>
                      <p className="mono-num" style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                        ₹{Number(app.jobId?.salary || 0).toLocaleString()}/month | {app.jobId?.city}
                      </p>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className={`status-tag ${getStatusTagClass(app.status)}`}>
                          {app.status.replace(/_/g, ' ')}
                        </span>
                        <button
                          type="button"
                          className="btn-primary btn-secondary btn-sm"
                          onClick={() => {
                            setSelectedApp(app);
                            setIsChatOpen(true);
                          }}
                        >
                          <MessageSquare size={14} /> Messages
                        </button>
                        <button
                          type="button"
                          className="btn-primary btn-secondary btn-sm"
                          onClick={() => {
                            setSelectedApp(app);
                            setIsContractOpen(true);
                          }}
                        >
                          <FileText size={14} /> Contract
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                      {app.status === 'BOND_PENDING' && b && (
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => handleSeekerPay(b)}
                        >
                          <ShieldCheck size={16} />
                          Pay Escrow Deposit (₹{Number(b.seekerInitialToken || 0).toLocaleString()})
                        </button>
                      )}
                      {app.status === 'HIRED' && (
                        <button
                          type="button"
                          className="btn-primary btn-amber-outline btn-sm"
                          onClick={() => resolveBond(app._id, 'REQUEST_MUTUAL_SEEKER')}
                        >
                          Request Mutual Settlement
                        </button>
                      )}
                      {b?.status === 'MUTUAL_CANCEL_REQ_PROVIDER' && (
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ color: 'var(--status-warning)', fontWeight: 600, margin: '0 0 8px', fontSize: '0.86rem' }}>
                            Provider requested a mutual settlement
                          </p>
                          <button
                            type="button"
                            className="btn-primary btn-amber btn-sm"
                            onClick={() => resolveBond(app._id, 'APPROVE_MUTUAL')}
                          >
                            Approve Settlement
                          </button>
                        </div>
                      )}
                      {b?.status === 'MUTUAL_CANCEL_REQ_SEEKER' && (
                        <span className="status-tag status-tag--warning">
                          Awaiting provider approval
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Escrow Ledger Tab */}
      {activeTab === 'ledger' && (
        <div>
          <div className="grid-kpi" style={{ marginBottom: '24px' }}>
            <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--status-success)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                <CheckCircle2 size={17} color="var(--status-success)" />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Total Payouts Received
                </span>
              </div>
              <div className="mono-num" style={{ fontSize: '1.85rem', fontWeight: 700 }}>
                ₹{totalPayoutRecv.toLocaleString()}
              </div>
            </div>

            <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--accent-primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                <ShieldCheck size={17} color="var(--accent-primary)" />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Committed Escrow Deposits
                </span>
              </div>
              <div className="mono-num" style={{ fontSize: '1.85rem', fontWeight: 700 }}>
                ₹{totalInvestment.toLocaleString()}
              </div>
            </div>
          </div>

          <h3 style={{ margin: '0 0 14px', fontSize: '1.1rem', fontWeight: 700 }}>
            Bond Transaction History
          </h3>

          {bonds.length === 0 ? (
            <div className="state-panel">
              <Clock size={26} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
              <p style={{ margin: 0, fontSize: '0.9rem' }}>No escrow transactions recorded yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {bonds.map((b) => {
                const isGain = b.seekerPayout > b.seekerInitialToken;
                const isRefund = b.status === 'MUTUALLY_CANCELLED';
                const isLoss = b.status === 'BREACHED';

                return (
                  <div key={b._id} className="surface-panel" style={{ padding: '18px 22px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '14px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          <strong style={{ fontSize: '1.02rem' }}>
                            {b.applicationId?.jobId?.title || 'Employment Bond'}
                          </strong>
                          {isGain && <span className="status-tag status-tag--success">1.8x Payout</span>}
                          {isRefund && <span className="status-tag status-tag--warning">0.8x Refund</span>}
                          {isLoss && <span className="status-tag status-tag--danger">Breached</span>}
                        </div>
                        <span className="mono-num" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          ID #{b._id.toString().slice(-8).toUpperCase()} | {new Date(b.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div
                          className="mono-num"
                          style={{
                            fontSize: '1.2rem',
                            fontWeight: 700,
                            color: isGain ? 'var(--status-success)' : isLoss ? 'var(--status-danger)' : 'var(--text-primary)',
                          }}
                        >
                          ₹{(b.seekerPayout > 0 ? b.seekerPayout : b.seekerInitialToken).toLocaleString()}
                        </div>
                        <span style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                          {b.status === 'ACTIVE' ? 'Escrow Active' : b.status.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        user={user}
        recipientName={selectedApp?.providerId?.profile?.companyName || selectedApp?.providerId?.email || 'Employer'}
        socket={socket}
        roomName={`room_${selectedApp?._id}`}
      />

      <ContractModal
        isOpen={isContractOpen}
        onClose={() => setIsContractOpen(false)}
        app={selectedApp}
        bond={selectedApp ? bondMap[selectedApp._id?.toString()] : null}
      />
    </div>
  );
};

export default SeekerDashboard;
