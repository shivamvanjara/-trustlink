import React, { useEffect } from 'react';
import { X, ShieldCheck, Printer, FileText, Lock } from 'lucide-react';

const ContractModal = ({ isOpen, onClose, app, bond }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !app) return null;

  const handlePrint = () => {
    window.print();
  };

  const salary = Number(app.jobId?.salary || 0);
  const providerDeposit = bond ? bond.providerEscrowContribution : Math.round(salary * 0.5);
  const seekerDeposit = bond ? bond.seekerInitialToken : Math.round(salary * 0.5);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contract-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ maxWidth: '640px', maxHeight: '88vh' }}>
        <div
          style={{
            padding: '18px 22px',
            background: 'var(--bg-surface-alt)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={20} color="var(--accent-primary)" />
            <div>
              <h3 id="contract-modal-title" style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
                Escrow Labor Agreement
              </h3>
              <span className="mono-num" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                Contract ID: {app._id}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button type="button" onClick={handlePrint} className="btn-primary btn-secondary btn-sm">
              <Printer size={14} /> Print
            </button>
            <button
              type="button"
              aria-label="Close contract"
              onClick={onClose}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div
          id="printable-contract"
          style={{
            flex: 1,
            padding: '24px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          <div style={{ textAlign: 'center', borderBottom: '1px dashed var(--border-strong)', paddingBottom: '18px' }}>
            <div className="status-tag status-tag--success" style={{ marginBottom: '10px' }}>
              <ShieldCheck size={14} /> Registered TrustLink Agreement
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 6px' }}>
              {app.jobId?.title || 'Labor Agreement'}
            </h2>
            <p className="mono-num" style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>
              Location: <strong>{app.jobId?.city || 'Unspecified'}</strong> | Monthly Salary:{' '}
              <strong>₹{salary.toLocaleString()}</strong> | Tenure:{' '}
              <strong>{app.jobId?.bondDurationMonths || 6} Months</strong>
            </p>
          </div>

          <div className="grid-2" style={{ gap: '14px' }}>
            <div className="surface-recessed" style={{ padding: '14px 16px' }}>
              <div style={{ margin: '0 0 6px', color: 'var(--accent-primary)', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
                Provider (Employer)
              </div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '0.94rem' }}>
                {app.providerId?.profile?.companyName || app.providerId?.email}
              </p>
            </div>

            <div className="surface-recessed" style={{ padding: '14px 16px' }}>
              <div style={{ margin: '0 0 6px', color: 'var(--status-info)', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
                Seeker (Worker)
              </div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: '0.94rem' }}>
                {app.seekerId?.profile?.fullName || app.seekerId?.email}
              </p>
            </div>
          </div>

          <div
            style={{
              background: 'var(--accent-primary-soft)',
              border: '1px solid var(--accent-primary-border)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 18px',
            }}
          >
            <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)' }}>
              <Lock size={15} /> Escrow Deposit Schedule (50% Monthly Salary Each)
            </h4>
            <div className="grid-2" style={{ gap: '10px', fontSize: '0.88rem' }}>
              <div>
                Provider Escrow Contribution:{' '}
                <strong className="mono-num">₹{Number(providerDeposit || 0).toLocaleString()}</strong>
              </div>
              <div>
                Seeker Escrow Deposit:{' '}
                <strong className="mono-num">₹{Number(seekerDeposit || 0).toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 8px', fontSize: '0.94rem', fontWeight: 700 }}>
              Settlement Terms
            </h4>
            <ul style={{ margin: 0, paddingLeft: '18px', color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: 1.65 }}>
              <li>Both deposits are recorded in the TrustLink bond ledger once Razorpay payment confirmation completes.</li>
              <li>Upon completion, the worker receives 1.8x of their initial deposit and the provider receives the remaining pool balance.</li>
              <li>On approved mutual cancellation, each party receives an 0.8x refund of their initial deposit.</li>
              <li>Reported breaches route 1.8x of the provider deposit to the employer, subject to admin dispute resolution if contested.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractModal;
