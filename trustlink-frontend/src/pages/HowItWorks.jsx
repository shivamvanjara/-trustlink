import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, RefreshCw, Scale, ShieldCheck, ArrowRight } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';

const HowItWorks = ({ user }) => {
  const navigate = useNavigate();

  return (
    <PublicLayout user={user}>
      <section style={{ padding: '48px 0 64px' }}>
        <div className="container-narrow">
          <div style={{ marginBottom: '32px' }}>
            <span className="status-tag status-tag--teal" style={{ marginBottom: '12px' }}>
              Protocol Specification
            </span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.025em', margin: '0 0 10px' }}>
              How TrustLink Bonds Work
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
              TrustLink structures hiring around explicit commitments from both the employer and the worker, recorded in a shared escrow ledger.
            </p>
          </div>

          <div className="surface-panel" style={{ marginBottom: '32px' }}>
            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div className="brand-mark" style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}>
                <Lock size={18} />
              </div>
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 700 }}>
                  1. Equal Escrow Handshake (50% Each)
                </h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  When a provider decides to hire after an interview or 3-day trial, the provider deposits 50% of one month salary via Razorpay to generate the bond. The seeker then deposits an equal 50% token to activate the bond and transition the application to Hired.
                </p>
              </div>
            </div>

            <div style={{ padding: '24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div className="brand-mark" style={{ background: 'var(--status-info-bg)', color: 'var(--status-info)' }}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 700 }}>
                  2. Active Tenure and Automatic Cleanup
                </h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  Once the seeker completes their deposit, all other pending applications from that seeker are automatically cancelled so providers do not hold positions open for a worker who has already committed elsewhere.
                </p>
              </div>
            </div>

            <div style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div className="brand-mark" style={{ background: 'var(--status-success-bg)', color: 'var(--status-success)' }}>
                <RefreshCw size={18} />
              </div>
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.1rem', fontWeight: 700 }}>
                  3. Bond Renewal and Trust Score Updates
                </h2>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  Providers can renew an active bond by 3 months from their profile settings. Each renewal extends the end date and increases the seeker trust score (capped at 100). Completed or settled contracts can also be rated across five criteria in Work History.
                </p>
              </div>
            </div>
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Scale size={20} color="var(--accent-primary)" /> Settlement Policies
          </h2>

          <div className="grid-3">
            <div className="surface-panel" style={{ padding: '20px' }}>
              <span className="status-tag status-tag--success" style={{ marginBottom: '12px' }}>
                Completion
              </span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 700 }}>1.8x Seeker Payout</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Upon completion, the worker receives 1.8x their initial deposit from the combined escrow pool, and the remainder returns to the provider.
              </p>
            </div>

            <div className="surface-panel" style={{ padding: '20px' }}>
              <span className="status-tag status-tag--warning" style={{ marginBottom: '12px' }}>
                Mutual Exit
              </span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 700 }}>0.8x Refund Each</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                If one party requests mutual settlement and the other party approves, each receives 80% of their original deposit, with 20% retained as a platform fee.
              </p>
            </div>

            <div className="surface-panel" style={{ padding: '20px' }}>
              <span className="status-tag status-tag--danger" style={{ marginBottom: '12px' }}>
                Breach
              </span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 700 }}>Forfeiture and Review</h3>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Reported breaches route 1.8x of the provider deposit to the employer. Disputed cases can be inspected and adjusted by an operations administrator.
              </p>
            </div>
          </div>

          <div style={{ marginTop: '32px' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate(user ? '/dashboard' : '/login')}
            >
              {user ? 'Return to Dashboard' : 'Sign In to Get Started'}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default HowItWorks;
