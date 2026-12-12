import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Calendar, Briefcase, Award, Star, RefreshCw, AlertTriangle, X } from 'lucide-react';
import { API_BASE_URL } from '../apiConfig';

const API_BASE = API_BASE_URL;

const QUESTION_LABELS = {
  punctuality: 'Punctuality',
  quality: 'Work Quality',
  communication: 'Communication',
  reliability: 'Reliability',
  overall: 'Overall Rating',
};

const getStatusTagClass = (status) => {
  if (status === 'COMPLETED') return 'status-tag--success';
  if (status === 'BREACHED' || status === 'REJECTED') return 'status-tag--danger';
  return 'status-tag--warning';
};

const HistoryDashboard = ({ user, role }) => {
  const [historyApps, setHistoryApps] = useState([]);
  const [bonds, setBonds] = useState([]);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewedApps, setReviewedApps] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [metrics, setMetrics] = useState({
    punctuality: 3,
    quality: 3,
    communication: 3,
    reliability: 3,
    overall: 3,
  });
  const [comments, setComments] = useState('');

  const fetchHistory = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setLoadError('');
    const path = role === 'provider' ? 'provider' : 'seeker';
    try {
      const [appRes, bondRes] = await Promise.all([
        axios.get(`${API_BASE}/applications/${path}/${user._id}`),
        axios.get(`${API_BASE}/bonds/user/${user._id}`),
      ]);

      const allApps = appRes.data;
      const allBonds = bondRes.data;
      setBonds(allBonds);

      const terminationStatuses = ['MUTUALLY_CANCELLED', 'BREACHED', 'COMPLETED'];
      const filtered = allApps.filter((a) => {
        if (['REJECTED', 'CANCELLED'].includes(a.status)) return true;
        const b = allBonds.find(
          (x) => (x.applicationId?._id || x.applicationId)?.toString() === a._id.toString()
        );
        return b && terminationStatuses.includes(b.status);
      });
      setHistoryApps(filtered);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Unable to load work history.');
    } finally {
      setLoading(false);
    }
  }, [user?._id, role]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!reviewModal) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setReviewModal(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reviewModal]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModal) return;
    setSubmittingReview(true);
    try {
      const targetId =
        role === 'provider'
          ? reviewModal.seekerId?._id || reviewModal.seekerId
          : reviewModal.providerId?._id || reviewModal.providerId;

      await axios.post(`${API_BASE}/reviews`, {
        applicationId: reviewModal._id,
        reviewerId: user._id,
        targetId,
        metrics,
        comments,
      });

      toast.success('Review submitted.');
      setReviewedApps((prev) => new Set([...prev, reviewModal._id]));
      setReviewModal(null);
      setComments('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="dashboard-content">
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.02em' }}>
          Work History
        </h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Completed, settled, and closed engagements with final payout records.
        </p>
      </div>

      {loadError && (
        <div role="alert" className="callout-banner callout-banner--danger" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
            <AlertTriangle size={18} />
            <span>{loadError}</span>
          </div>
          <button type="button" className="btn-primary btn-secondary btn-sm" onClick={fetchHistory}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {loading ? (
          <div className="state-panel">
            <RefreshCw size={22} className="spin" style={{ marginBottom: '10px', color: 'var(--accent-primary)' }} />
            <p style={{ margin: 0, fontSize: '0.92rem' }}>Loading work history...</p>
          </div>
        ) : historyApps.length === 0 ? (
          <div className="state-panel">
            <Briefcase size={28} style={{ marginBottom: '10px', color: 'var(--text-muted)' }} />
            <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>
              No closed engagements yet
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem' }}>
              Completed, cancelled, or breached contracts will appear here.
            </p>
          </div>
        ) : (
          historyApps.map((app) => {
            const bond = bonds.find(
              (b) => (b.applicationId?._id || b.applicationId)?.toString() === app._id.toString()
            );
            const alreadyReviewed = reviewedApps.has(app._id);
            const status = bond?.status || app.status;

            return (
              <div key={app._id} className="surface-panel" style={{ padding: '20px 24px' }}>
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700 }}>
                        {app.jobId?.title || 'Contract Position'}
                      </h3>
                      <span className={`status-tag ${getStatusTagClass(status)}`}>
                        {status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        gap: '18px',
                        flexWrap: 'wrap',
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Calendar size={14} /> {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                      <span className="mono-num" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Award size={14} /> ₹{Number(app.jobId?.salary || 0).toLocaleString()}/month
                      </span>
                      <span>{app.jobId?.city || 'Location unspecified'}</span>
                    </div>

                    {bond && (
                      <div
                        className="surface-recessed"
                        style={{
                          marginTop: '14px',
                          padding: '12px 16px',
                          display: 'inline-flex',
                          gap: '28px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>
                            Seeker Payout
                          </div>
                          <div
                            className="mono-num"
                            style={{
                              fontSize: '1rem',
                              fontWeight: 700,
                              color: bond.seekerPayout > 0 ? 'var(--status-success)' : 'var(--text-primary)',
                            }}
                          >
                            ₹{Number(bond.seekerPayout || 0).toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: 700 }}>
                            Provider Payout
                          </div>
                          <div className="mono-num" style={{ fontSize: '1rem', fontWeight: 700 }}>
                            ₹{Number(bond.providerPayout || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    {bond && !alreadyReviewed && (
                      <button
                        type="button"
                        className="btn-primary btn-sm"
                        onClick={() => setReviewModal(app)}
                      >
                        <Star size={15} /> Leave Review
                      </button>
                    )}
                    {alreadyReviewed && (
                      <span className="status-tag status-tag--success">Review Recorded</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReviewModal(null);
          }}
        >
          <div className="modal-panel" style={{ maxWidth: '480px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 id="review-modal-title" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>
                Submit Performance Review
              </h3>
              <button
                type="button"
                aria-label="Close review modal"
                onClick={() => setReviewModal(null)}
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: '0 0 20px' }}>
              Rate each category from 1 to 5 based on this engagement.
            </p>

            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {Object.entries(QUESTION_LABELS).map(([key, label]) => (
                <div key={key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <label htmlFor={`metric-${key}`} style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                      {label}
                    </label>
                    <span className="mono-num" style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: '0.86rem' }}>
                      {metrics[key]} / 5
                    </span>
                  </div>
                  <input
                    id={`metric-${key}`}
                    type="range"
                    min="1"
                    max="5"
                    value={metrics[key]}
                    onChange={(e) => setMetrics({ ...metrics, [key]: parseInt(e.target.value, 10) })}
                    style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                  />
                </div>
              ))}

              <div>
                <label htmlFor="review-comments" className="form-label">Comments</label>
                <textarea
                  id="review-comments"
                  className="form-input"
                  placeholder="Add notes about reliability, communication, or completion..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  style={{ minHeight: '88px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={submittingReview}>
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
                <button
                  type="button"
                  className="btn-primary btn-secondary"
                  onClick={() => setReviewModal(null)}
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

export default HistoryDashboard;
