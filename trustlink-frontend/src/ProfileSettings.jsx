import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Select from 'react-select';
import toast from 'react-hot-toast';
import {
  UserCircle,
  Briefcase,
  RefreshCw,
  Calendar,
  Clock,
  ShieldCheck,
  User,
  Phone,
  MapPin,
  Award,
  CheckCircle2,
  Building2,
  Save,
  CreditCard,
  AlertTriangle,
} from 'lucide-react';
import './MainDashboard.css';
import { SKILLS_DATA } from './utils/skillsList';
import { API_BASE_URL } from './apiConfig';

const API_BASE = API_BASE_URL;
const skillOptions = SKILLS_DATA.map((s) => ({ value: s, label: s }));

const ProfileSettings = ({ user, setUser, role }) => {
  const [profile, setProfile] = useState(user?.profile || {});
  const [saving, setSaving] = useState(false);
  const [bonds, setBonds] = useState([]);
  const [loadingBonds, setLoadingBonds] = useState(true);
  const [bondsError, setBondsError] = useState('');

  useEffect(() => {
    if (user?.profile) setProfile(user.profile);
  }, [user]);

  const fetchBonds = useCallback(async () => {
    if (!user?._id) return;
    setLoadingBonds(true);
    setBondsError('');
    try {
      const res = await axios.get(`${API_BASE}/bonds/user/${user._id}`);
      setBonds(res.data);
    } catch (err) {
      setBondsError(err.response?.data?.message || 'Unable to load bond records.');
    } finally {
      setLoadingBonds(false);
    }
  }, [user?._id]);

  useEffect(() => {
    fetchBonds();
  }, [fetchBonds]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const tId = toast.loading('Saving profile settings...');
    try {
      const res = await axios.patch(`${API_BASE}/auth/profile/${user._id}`, { profile });
      if (setUser) setUser(res.data);
      toast.success('Profile updated.', { id: tId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.', { id: tId });
    } finally {
      setSaving(false);
    }
  };

  const handleRenewBond = async (bondId) => {
    const tId = toast.loading('Checking gateway status...');
    try {
      const health = await axios.get(`${API_BASE}/bonds/health`);
      if (!health.data.connected) {
        toast.error('Payment gateway is currently unreachable.', { id: tId });
        return;
      }

      toast.loading('Extending bond tenure...', { id: tId });
      await axios.post(`${API_BASE}/bonds/renew`, { bondId, extraMonths: 3 });
      toast.success('Bond renewed by 3 months and trust score updated.', { id: tId });
      fetchBonds();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Bond renewal failed.', { id: tId });
    }
  };

  const handleSeekerPay = async (bond) => {
    const tId = toast.loading('Opening payment gateway...');
    try {
      const amount = Math.round(bond.seekerInitialToken);
      if (!amount || amount < 1) {
        toast.error('Invalid bond deposit amount.', { id: tId });
        return;
      }

      const { data: config } = await axios.get(`${API_BASE}/bonds/config`);
      const { data: order } = await axios.post(`${API_BASE}/bonds/create-order`, {
        amount,
        bondId: bond._id,
      });

      toast.dismiss(tId);

      if (!window.Razorpay) {
        toast.error('Payment gateway script did not load. Please refresh your browser.');
        return;
      }

      const options = {
        key: config.key,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'TrustLink Bond Escrow',
        description: `Worker Deposit: ₹${amount} (Half-Salary Token)`,
        order_id: order.id,
        handler: async (response) => {
          const vId = toast.loading('Confirming escrow deposit...');
          try {
            await axios.post(`${API_BASE}/bonds/seeker-pay`, {
              bondId: bond._id,
              razorpayPaymentId: response.razorpay_payment_id,
            });
            toast.success('Payment confirmed. Bond is now active.', { id: vId });
            fetchBonds();
          } catch (err) {
            toast.error('Verification failed: ' + (err.response?.data?.message || err.message), { id: vId });
          }
        },
        prefill: { email: user?.email, name: user?.profile?.fullName || '' },
        theme: { color: '#0F5C4D' },
        modal: { ondismiss: () => toast('Payment window closed.') },
      };

      new window.Razorpay(options).open();
    } catch (err) {
      toast.error('Error: ' + (err.response?.data?.message || err.message), { id: tId });
    }
  };

  const resolveBond = async (applicationId, resolutionType) => {
    try {
      await axios.post(`${API_BASE}/bonds/resolve`, { applicationId, resolutionType });
      toast.success('Settlement action submitted.');
      fetchBonds();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit settlement action.');
    }
  };

  const displayName =
    role === 'seeker'
      ? profile.fullName || user?.email || 'Seeker Account'
      : profile.companyName || user?.email || 'Provider Account';

  const trustScore = user?.trustScore ?? 50;
  const activeBondsCount = bonds.filter((b) => b.status === 'ACTIVE').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1040px', margin: '0 auto' }}>
      {/* Account Summary Header */}
      <div
        className="surface-panel"
        style={{
          padding: '24px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            className="brand-mark"
            style={{ width: '50px', height: '50px', background: 'var(--bg-surface-alt)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)' }}
          >
            {role === 'seeker' ? <User size={24} /> : <Building2 size={24} />}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '4px' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, margin: 0 }}>{displayName}</h2>
              <span className="status-tag status-tag--teal">{role}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShieldCheck size={15} color="var(--accent-primary)" /> {user?.email}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <div className="surface-recessed" style={{ padding: '10px 18px', textAlign: 'center', minWidth: '115px' }}>
            <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>
              Active Bonds
            </span>
            <span className="mono-num" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
              {activeBondsCount}
            </span>
          </div>
          <div className="surface-recessed" style={{ padding: '10px 18px', textAlign: 'center', minWidth: '115px' }}>
            <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>
              Trust Score
            </span>
            <span className="mono-num" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              {trustScore} / 100
            </span>
          </div>
        </div>
      </div>

      {/* Pending Payment Alert Banner */}
      {role === 'seeker' &&
        bonds
          .filter((b) => b.status === 'PENDING_SEEKER_PAYMENT')
          .map((b) => (
            <div key={b._id} className="callout-banner callout-banner--warning">
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <CreditCard size={22} style={{ flexShrink: 0 }} />
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '1rem', margin: '0 0 4px' }}>
                    Escrow Deposit Required to Activate Bond
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.88rem' }}>
                    Provider deposited ₹{Number(b.providerEscrowContribution || 0).toLocaleString()}. Complete your ₹
                    {Number(b.seekerInitialToken || 0).toLocaleString()} half-salary deposit to activate this agreement.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-primary btn-amber"
                onClick={() => handleSeekerPay(b)}
              >
                Pay ₹{Number(b.seekerInitialToken || 0).toLocaleString()} Deposit
              </button>
            </div>
          ))}

      {/* Profile Form */}
      <div className="surface-panel" style={{ padding: '28px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '22px',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '16px',
          }}
        >
          <div
            className="brand-mark"
            style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
          >
            {role === 'seeker' ? <UserCircle size={20} /> : <Briefcase size={20} />}
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', margin: 0, fontWeight: 700 }}>
              {role === 'seeker' ? 'Seeker Profile Details' : 'Company Details'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
              Keep your contact information, location, and skills current for hiring matches.
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="grid-2">
            <div>
              <label htmlFor="profile-name" className="form-label">
                {role === 'seeker' ? 'Full Legal Name' : 'Company / Business Name'}
              </label>
              <div style={{ position: 'relative' }}>
                {role === 'seeker' ? (
                  <User size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                ) : (
                  <Building2 size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                )}
                <input
                  id="profile-name"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder={role === 'seeker' ? 'e.g. Rahul Sharma' : 'e.g. Shree Maruti Logistics'}
                  value={profile[role === 'seeker' ? 'fullName' : 'companyName'] || ''}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      [role === 'seeker' ? 'fullName' : 'companyName']: e.target.value,
                    })
                  }
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-phone" className="form-label">Contact Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="profile-phone"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="+91 98765 43210"
                  value={profile.phone || ''}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label htmlFor="profile-city" className="form-label">City / Primary Region</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="profile-city"
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="e.g. Mumbai, Surat, Bengaluru"
                  value={profile.city || ''}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  required
                />
              </div>
            </div>

            {role === 'seeker' && (
              <div>
                <label htmlFor="profile-exp" className="form-label">Total Experience (Years)</label>
                <div style={{ position: 'relative' }}>
                  <Award size={16} aria-hidden="true" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    id="profile-exp"
                    type="number"
                    className="form-input mono-num"
                    style={{ paddingLeft: '36px' }}
                    min="0"
                    placeholder="e.g. 5"
                    value={profile.experienceYears || 0}
                    onChange={(e) => setProfile({ ...profile, experienceYears: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>

          {role === 'seeker' ? (
            <div>
              <label htmlFor="profile-skills" className="form-label">Skills &amp; Technical Expertise</label>
              <Select
                inputId="profile-skills"
                isMulti
                options={skillOptions}
                value={skillOptions.filter((opt) => profile.skills?.includes(opt.value))}
                onChange={(selectedOptions) =>
                  setProfile({ ...profile, skills: selectedOptions.map((opt) => opt.value) })
                }
                placeholder="Search and select skills..."
                styles={{
                  control: (base, state) => ({
                    ...base,
                    backgroundColor: '#FFFFFF',
                    borderColor: state.isFocused ? '#0F5C4D' : '#BEB9AA',
                    borderRadius: '6px',
                    padding: '2px',
                    boxShadow: state.isFocused ? '0 0 0 3px rgba(15, 92, 77, 0.14)' : 'none',
                    color: '#141A1F',
                    '&:hover': { borderColor: '#0F5C4D' },
                  }),
                  menu: (base) => ({
                    ...base,
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #BEB9AA',
                    borderRadius: '6px',
                    zIndex: 100,
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused ? '#E5F1EE' : '#FFFFFF',
                    color: state.isFocused ? '#0B463A' : '#141A1F',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                  }),
                  multiValue: (base) => ({
                    ...base,
                    backgroundColor: '#E5F1EE',
                    border: '1px solid #A7CFC6',
                    borderRadius: '4px',
                  }),
                  multiValueLabel: (base) => ({
                    ...base,
                    color: '#0F5C4D',
                    fontWeight: 600,
                    fontSize: '0.82rem',
                  }),
                  multiValueRemove: (base) => ({
                    ...base,
                    color: '#0F5C4D',
                    ':hover': {
                      backgroundColor: '#FEE2E2',
                      color: '#991B1B',
                    },
                  }),
                }}
              />
            </div>
          ) : (
            <div>
              <label htmlFor="profile-address" className="form-label">Registered Business Address</label>
              <textarea
                id="profile-address"
                className="form-input"
                rows="3"
                placeholder="Full address of factory, office, or commercial premises..."
                value={profile.companyAddress || ''}
                onChange={(e) => setProfile({ ...profile, companyAddress: e.target.value })}
                required
              />
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '4px' }}>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      {/* Bond Agreements Section */}
      <div className="surface-panel" style={{ padding: '28px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              className="brand-mark"
              style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)' }}
            >
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', margin: 0, fontWeight: 700 }}>
                Bond Agreements and Renewals
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                Overview of active and past escrow contracts associated with your account.
              </p>
            </div>
          </div>
          <span className="status-tag">
            Total Bonds: <strong className="mono-num">{bonds.length}</strong>
          </span>
        </div>

        {bondsError && (
          <div role="alert" className="callout-banner callout-banner--danger" style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
              <AlertTriangle size={16} />
              <span>{bondsError}</span>
            </div>
            <button type="button" className="btn-primary btn-secondary btn-sm" onClick={fetchBonds}>
              Retry
            </button>
          </div>
        )}

        {loadingBonds ? (
          <div className="state-panel">
            <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Loading bond agreements...</p>
          </div>
        ) : bonds.length === 0 ? (
          <div className="state-panel">
            <p style={{ margin: 0, fontSize: '0.92rem' }}>No bond agreements recorded yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {bonds.map((b) => (
              <div
                key={b._id}
                style={{
                  padding: '18px 20px',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <span className="mono-num" style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                    Bond #{b._id.toString().slice(-6).toUpperCase()}
                  </span>
                  <span
                    className={`status-tag ${
                      b.status === 'ACTIVE'
                        ? 'status-tag--success'
                        : b.status === 'PENDING_SEEKER_PAYMENT'
                        ? 'status-tag--warning'
                        : ''
                    }`}
                  >
                    {b.status.replace(/_/g, ' ')}
                  </span>
                </div>

                <div
                  className="surface-recessed"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: '12px',
                    padding: '12px 14px',
                    marginBottom: '14px',
                    fontSize: '0.84rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <Calendar size={15} color="var(--accent-primary)" />
                    <span>
                      <strong>Start:</strong> {new Date(b.startDate || b.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                    <Clock size={15} color="var(--status-info)" />
                    <span>
                      <strong>Expiry:</strong> {new Date(b.endDate || b.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="mono-num">
                    <strong>Seeker Token:</strong> ₹{Number(b.seekerInitialToken || 0).toLocaleString()}
                  </div>
                  <div className="mono-num">
                    <strong>Provider Escrow:</strong> ₹{Number(b.providerEscrowContribution || 0).toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  {b.status === 'ACTIVE' && role === 'provider' && (
                    <button
                      type="button"
                      className="btn-primary btn-sm"
                      onClick={() => handleRenewBond(b._id)}
                    >
                      <RefreshCw size={14} /> Renew (+3 Months)
                    </button>
                  )}

                  {b.status === 'PENDING_SEEKER_PAYMENT' && role === 'seeker' && (
                    <button
                      type="button"
                      className="btn-primary btn-amber btn-sm"
                      onClick={() => handleSeekerPay(b)}
                    >
                      Pay Escrow Deposit (₹{Number(b.seekerInitialToken || 0).toLocaleString()})
                    </button>
                  )}

                  {b.status === 'ACTIVE' && role === 'seeker' && (
                    <>
                      <span style={{ color: 'var(--status-success)', fontWeight: 600, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <CheckCircle2 size={15} /> Escrow Active
                      </span>
                      <button
                        type="button"
                        className="btn-primary btn-amber-outline btn-sm"
                        onClick={() => resolveBond(b.applicationId?._id || b.applicationId, 'REQUEST_MUTUAL_SEEKER')}
                      >
                        Request Mutual Cancel
                      </button>
                    </>
                  )}

                  {b.status === 'MUTUAL_CANCEL_REQ_SEEKER' && role === 'provider' && (
                    <button
                      type="button"
                      className="btn-primary btn-amber btn-sm"
                      onClick={() => resolveBond(b.applicationId?._id || b.applicationId, 'APPROVE_MUTUAL')}
                    >
                      Approve Seeker Mutual Cancel
                    </button>
                  )}

                  {b.status === 'MUTUAL_CANCEL_REQ_PROVIDER' && role === 'seeker' && (
                    <button
                      type="button"
                      className="btn-primary btn-amber btn-sm"
                      onClick={() => resolveBond(b.applicationId?._id || b.applicationId, 'APPROVE_MUTUAL')}
                    >
                      Approve Provider Mutual Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileSettings;
