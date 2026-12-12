import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  LayoutGrid,
  PlusCircle,
  Users,
  Activity,
  Wallet,
  ShieldCheck,
  UserCheck,
  MessageSquare,
  FileText,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import ProviderJobForm from './ProviderJobForm';
import { API_BASE_URL } from '../apiConfig';
import ChatModal from './ChatModal';
import ContractModal from './ContractModal';

const API_BASE = API_BASE_URL;

const getStatusTagClass = (status) => {
  if (['HIRED', 'COMPLETED', 'ACTIVE', 'OPEN'].includes(status)) return 'status-tag--success';
  if (['BOND_PENDING', 'TRIAL_STARTED', 'MUTUAL_CANCEL_REQ_PROVIDER', 'MUTUAL_CANCEL_REQ_SEEKER'].includes(status)) {
    return 'status-tag--warning';
  }
  if (['BREACHED', 'REJECTED'].includes(status)) return 'status-tag--danger';
  return 'status-tag--info';
};

const ProviderDashboard = ({ user, socket, onNavigateTab }) => {
  const [activeTab, setActiveTab] = useState('applications');
  const [providerApps, setProviderApps] = useState([]);
  const [payingAppId, setPayingAppId] = useState(null);
  const [myJobs, setMyJobs] = useState([]);
  const [bonds, setBonds] = useState([]);
  const [bondMap, setBondMap] = useState({});
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isContractOpen, setIsContractOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const isProfileComplete = () => {
    const p = user?.profile;
    return !!(p?.companyName && p?.phone && p?.city);
  };

  const fetchMyJobs = useCallback(async () => {
    if (!user?._id) return;
    const res = await axios.get(`${API_BASE}/jobs/me/${user._id}`);
    setMyJobs(res.data);
  }, [user?._id]);

  const fetchProviderApps = useCallback(async () => {
    if (!user?._id) return;
    const [appsRes, bondsRes] = await Promise.all([
      axios.get(`${API_BASE}/applications/provider/${user._id}`),
      axios.get(`${API_BASE}/bonds/user/${user._id}`),
    ]);
    const all = appsRes.data;
    setProviderApps(all.filter((a) => !['CANCELLED', 'REJECTED'].includes(a.status)));
    setBonds(bondsRes.data);
    const map = {};
    bondsRes.data.forEach((b) => {
      const appId = b.applicationId?._id || b.applicationId;
      if (appId) map[appId.toString()] = b;
    });
    setBondMap(map);
  }, [user?._id]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      await Promise.all([fetchMyJobs(), fetchProviderApps()]);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load provider workspace data.');
    } finally {
      setLoading(false);
    }
  }, [fetchMyJobs, fetchProviderApps]);

  useEffect(() => {
    if (user) {
      loadAll();
    }
  }, [user, loadAll]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => {
      fetchProviderApps();
      fetchMyJobs();
    };
    const handleBondResolved = (data) => {
      toast.success(`Bond settled. Payout: ₹${data.payout}`);
      refresh();
    };
    socket.on('NEW_APPLICATION', refresh);
    socket.on('APPLICATION_UPDATED', refresh);
    socket.on('BOND_RESOLVED', handleBondResolved);
    socket.on('BOND_UPDATED', refresh);
    return () => {
      socket.off('NEW_APPLICATION', refresh);
      socket.off('APPLICATION_UPDATED', refresh);
      socket.off('BOND_RESOLVED', handleBondResolved);
      socket.off('BOND_UPDATED', refresh);
    };
  }, [socket, fetchProviderApps, fetchMyJobs]);

  const updateAppStatus = async (appId, newStatus, extraData = {}) => {
    try {
      await axios.patch(`${API_BASE}/applications/${appId}/status`, { status: newStatus, ...extraData });
      toast.success('Application status updated.');
      fetchProviderApps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const initiateRazorpayBond = async (app) => {
    if (!isProfileComplete()) {
      toast.error('Complete your Company Profile before initiating a bond deposit.');
      return;
    }
    setPayingAppId(app._id);
    try {
      const { data: config } = await axios.get(`${API_BASE}/bonds/config`);
      const providerEscrow = Math.round((app.jobId?.salary || 0) * 0.5);

      const { data: order } = await axios.post(`${API_BASE}/bonds/create-order`, {
        amount: providerEscrow,
        bondId: app._id,
      });

      if (!window.Razorpay) {
        toast.error('Payment gateway script did not load. Please refresh the page.');
        return;
      }

      const options = {
        key: config.key,
        amount: order.amount,
        name: 'TrustLink Escrow',
        description: `Provider Deposit: ₹${providerEscrow}`,
        order_id: order.id,
        handler: async (response) => {
          await axios.post(`${API_BASE}/bonds/generate`, {
            applicationId: app._id,
            seekerId: app.seekerId._id || app.seekerId,
            providerId: user._id,
            monthlySalary: app.jobId?.salary,
            bondDurationMonths: app.jobId?.bondDurationMonths || 6,
            razorpayPaymentId: response.razorpay_payment_id,
          });
          toast.success('Provider deposit confirmed. Waiting for seeker deposit.');
          fetchProviderApps();
        },
        theme: { color: '#0F5C4D' },
      };
      new window.Razorpay(options).open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment initiation failed.');
    } finally {
      setPayingAppId(null);
    }
  };

  const resolveBond = async (applicationId, resolutionType) => {
    try {
      await axios.post(`${API_BASE}/bonds/resolve`, { applicationId, resolutionType });
      toast.success('Settlement action submitted.');
      fetchProviderApps();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Settlement action failed.');
    }
  };

  const totalJobsCount = myJobs.length;
  const activeBondsCount = bonds.filter((b) => b.status === 'ACTIVE').length;
  const totalEscrowDeposited = bonds.reduce((s, b) => s + (b.providerEscrowContribution || 0), 0);

  return (
    <div className="dashboard-content">
      {!isProfileComplete() && (
        <div className="callout-banner callout-banner--warning" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={19} style={{ flexShrink: 0 }} />
            <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.45 }}>
              <strong>Company profile incomplete:</strong> Add your company name, contact phone, and city before initiating escrow deposits.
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

      {/* KPI Summary */}
      <div className="grid-kpi" style={{ marginBottom: '24px' }}>
        <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--accent-primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            <LayoutGrid size={17} color="var(--accent-primary)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Job Postings
            </span>
          </div>
          <div className="mono-num" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            {totalJobsCount}
          </div>
        </div>

        <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--status-success)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            <Activity size={17} color="var(--status-success)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Active Bonds
            </span>
          </div>
          <div className="mono-num" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            {activeBondsCount}
          </div>
        </div>

        <div className="surface-panel" style={{ padding: '20px', borderLeft: '4px solid var(--status-info)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            <Wallet size={17} color="var(--status-info)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Escrow Committed
            </span>
          </div>
          <div className="mono-num" style={{ fontSize: '1.9rem', fontWeight: 700 }}>
            ₹{totalEscrowDeposited.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="subtab-group" role="tablist" aria-label="Provider views">
        {[
          { key: 'post', label: 'Post New Job', icon: PlusCircle },
          { key: 'jobs', label: `My Openings (${myJobs.length})`, icon: LayoutGrid },
          { key: 'applications', label: `Candidates (${providerApps.length})`, icon: Users },
          { key: 'transactions', label: 'Escrow Ledger', icon: Wallet },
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
          <button type="button" className="btn-primary btn-secondary btn-sm" onClick={loadAll}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {activeTab === 'post' && (
        <div className="surface-panel" style={{ padding: '28px' }}>
          <ProviderJobForm
            user={user}
            onJobPosted={() => {
              fetchMyJobs();
              setActiveTab('jobs');
            }}
          />
        </div>
      )}

      {activeTab === 'jobs' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          {loading ? (
            <div className="state-panel">
              <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
              <p style={{ margin: 0, fontSize: '0.92rem' }}>Loading job openings...</p>
            </div>
          ) : myJobs.length === 0 ? (
            <div className="state-panel">
              <LayoutGrid size={28} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                No job openings posted
              </h3>
              <p style={{ margin: '0 0 16px', fontSize: '0.88rem' }}>
                Create your first job opening to start receiving candidate applications.
              </p>
              <button type="button" className="btn-primary btn-sm" onClick={() => setActiveTab('post')}>
                <PlusCircle size={15} /> Post New Job
              </button>
            </div>
          ) : (
            myJobs.map((job) => (
              <div
                key={job._id}
                className="surface-panel"
                style={{
                  padding: '20px 24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px',
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 700 }}>{job.title}</h3>
                  <p className="mono-num" style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                    {job.city} | ₹{Number(job.salary || 0).toLocaleString()}/month | {job.bondDurationMonths || 6} months
                  </p>
                </div>
                <span className={`status-tag ${getStatusTagClass(job.status)}`}>{job.status}</span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'applications' && (
        <div style={{ display: 'grid', gap: '14px' }}>
          {loading ? (
            <div className="state-panel">
              <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
              <p style={{ margin: 0, fontSize: '0.92rem' }}>Loading candidate applications...</p>
            </div>
          ) : providerApps.length === 0 ? (
            <div className="state-panel">
              <Users size={28} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                No candidate applications yet
              </h3>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>
                Applications will appear here as seekers apply to your open positions.
              </p>
            </div>
          ) : (
            providerApps.map((app) => {
              const bond = bondMap[app._id?.toString()];
              const depositAmount = Math.round((app.jobId?.salary || 0) * 0.5);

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
                    <div style={{ flex: '1 1 300px' }}>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 700 }}>
                        {app.jobId?.title}
                      </h3>
                      <p
                        style={{
                          margin: '0 0 12px',
                          fontSize: '0.9rem',
                          color: 'var(--accent-primary)',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <UserCheck size={16} />
                        {app.seekerId?.profile?.fullName || app.seekerId?.email}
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

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      {app.status === 'APPLIED' && (
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => updateAppStatus(app._id, 'INTERVIEW_INVITED')}
                        >
                          Invite to Interview
                        </button>
                      )}

                      {app.status === 'INTERVIEW_INVITED' && (
                        <>
                          <button
                            type="button"
                            className="btn-primary btn-amber btn-sm"
                            onClick={() => updateAppStatus(app._id, 'TRIAL_STARTED')}
                          >
                            Start 3-Day Trial
                          </button>
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            disabled={payingAppId === app._id}
                            onClick={() => initiateRazorpayBond(app)}
                          >
                            <ShieldCheck size={15} />
                            {payingAppId === app._id
                              ? 'Preparing...'
                              : `Direct Hire (₹${depositAmount.toLocaleString()})`}
                          </button>
                        </>
                      )}

                      {app.status === 'TRIAL_STARTED' && (
                        <>
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            disabled={payingAppId === app._id}
                            onClick={() => initiateRazorpayBond(app)}
                          >
                            <ShieldCheck size={15} />
                            {payingAppId === app._id
                              ? 'Preparing...'
                              : `End Trial and Hire (₹${depositAmount.toLocaleString()})`}
                          </button>
                          <button
                            type="button"
                            className="btn-primary btn-danger-outline btn-sm"
                            onClick={() => updateAppStatus(app._id, 'REJECTED')}
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {app.status === 'HIRED' && (
                        <>
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            onClick={() => resolveBond(app._id, 'COMPLETE')}
                          >
                            Mark Complete
                          </button>
                          <button
                            type="button"
                            className="btn-primary btn-amber-outline btn-sm"
                            onClick={() => resolveBond(app._id, 'REQUEST_MUTUAL_PROVIDER')}
                          >
                            Request Settlement
                          </button>
                          <button
                            type="button"
                            className="btn-primary btn-danger-outline btn-sm"
                            onClick={() => resolveBond(app._id, 'RESIGN')}
                          >
                            Report Breach
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {bond?.status === 'MUTUAL_CANCEL_REQ_SEEKER' && (
                    <div className="callout-banner callout-banner--warning" style={{ marginTop: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
                        <AlertTriangle size={16} />
                        <span>Worker requested a mutual settlement.</span>
                      </div>
                      <button
                        type="button"
                        className="btn-primary btn-amber btn-sm"
                        onClick={() => resolveBond(app._id, 'APPROVE_MUTUAL')}
                      >
                        Approve Settlement (₹{Number(bond.mutualCancelSettlement || 0).toLocaleString()} refund)
                      </button>
                    </div>
                  )}

                  {bond?.status === 'MUTUAL_CANCEL_REQ_PROVIDER' && (
                    <div style={{ marginTop: '12px' }}>
                      <span className="status-tag status-tag--warning">
                        Waiting for worker to approve mutual settlement
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'transactions' && (
        <div style={{ display: 'grid', gap: '12px' }}>
          {bonds.length === 0 ? (
            <div className="state-panel">
              <Wallet size={28} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
              <p style={{ margin: 0, fontSize: '0.9rem' }}>No escrow transactions recorded yet.</p>
            </div>
          ) : (
            bonds.map((b) => {
              const isRefund = b.status === 'MUTUALLY_CANCELLED';
              const isRecovery = b.status === 'BREACHED';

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
                        <strong className="mono-num" style={{ fontSize: '1rem' }}>
                          Bond #{b._id.toString().slice(-6).toUpperCase()}
                        </strong>
                        {isRecovery && <span className="status-tag status-tag--success">Breach Recovery</span>}
                        {isRefund && <span className="status-tag status-tag--warning">Mutual Refund</span>}
                      </div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Candidate: {b.seekerId?.profile?.fullName || b.seekerId?.email || 'Worker'} |{' '}
                        {new Date(b.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div
                        className="mono-num"
                        style={{
                          fontSize: '1.2rem',
                          fontWeight: 700,
                          color: isRecovery ? 'var(--status-success)' : 'var(--text-primary)',
                        }}
                      >
                        ₹{(b.providerPayout > 0 ? b.providerPayout : b.providerEscrowContribution).toLocaleString()}
                      </div>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                        {b.status === 'ACTIVE' ? 'Escrow Active' : b.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <ChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        user={user}
        recipientName={selectedApp?.seekerId?.profile?.fullName || selectedApp?.seekerId?.email || 'Candidate'}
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

export default ProviderDashboard;
