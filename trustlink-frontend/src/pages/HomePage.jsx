import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Check, FileText, User } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Post an opening with city and skill requirements',
    detail:
      'Providers define role title, work category, city, headcount, monthly salary, contract duration (3, 6, or 12 months), and required trade skills.',
  },
  {
    step: '02',
    title: 'Review skill-matched candidates and run interviews or 3-day trials',
    detail:
      'Seekers filter open positions by city and skill. Providers invite applicants to interview, start a 3-day trial, and message directly inside the application room.',
  },
  {
    step: '03',
    title: 'Activate the labor bond with equal 50% escrow deposits',
    detail:
      'Both the provider and the hired seeker deposit half of one month salary via Razorpay. Once both deposits clear, the contract status moves to active and competing applications are automatically closed.',
  },
  {
    step: '04',
    title: 'Settle at completion, mutual exit, or breach review',
    detail:
      'Completed contracts pay out according to fixed ratios. Mutual cancellations require approval from both sides, and disputed breaches can be reviewed by a platform administrator.',
  },
];

const HomePage = ({ user }) => {
  const navigate = useNavigate();
  const [sampleSalary, setSampleSalary] = useState(24000);
  const [sampleMonths, setSampleMonths] = useState(6);

  const halfToken = Math.round(sampleSalary * 0.5);
  const totalPool = halfToken * 2;
  const completeSeekerPayout = Math.round(halfToken * 1.8);
  const completeProviderRemainder = Math.max(0, totalPool - completeSeekerPayout);
  const mutualRefundEach = Math.round(halfToken * 0.8);
  const breachProviderRecovery = Math.round(halfToken * 1.8);
  const breachSeekerRemainder = Math.max(0, totalPool - breachProviderRecovery);

  return (
    <PublicLayout user={user}>
      {/* Asymmetric Hero with Real Escrow Calculator */}
      <section style={{ padding: '56px 0 64px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container-wide grid-hero">
          <div>
            <div
              className="status-tag status-tag--teal"
              style={{ marginBottom: '18px' }}
            >
              Workforce Agreements and Escrow Ledger
            </div>

            <h1
              style={{
                fontSize: 'clamp(2rem, 4vw, 3.1rem)',
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: '-0.03em',
                margin: '0 0 18px',
                color: 'var(--text-primary)',
              }}
            >
              Written labor agreements with mutual escrow protection.
            </h1>

            <p
              style={{
                fontSize: '1.06rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
                margin: '0 0 28px',
                maxWidth: '56ch',
              }}
            >
              TrustLink connects skilled workers and hiring businesses through structured job listings, optional 3-day trials, direct messaging, and equal Razorpay escrow deposits held against clear settlement rules.
            </p>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
              <a href="/demo" className="btn-primary btn-lg">Explore demo · No login ↗</a>
              <button
                type="button"
                className="btn-primary btn-lg"
                onClick={() => navigate(user ? '/dashboard' : '/login')}
              >
                <User size={18} />
                {user ? 'Go to Dashboard' : 'Sign In as Seeker'}
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn-primary btn-secondary btn-lg"
                onClick={() => navigate(user ? '/dashboard' : '/login')}
              >
                <Building2 size={18} />
                {user ? 'Manage Job Openings' : 'Sign In as Provider'}
              </button>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '12px',
                paddingTop: '20px',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <Check size={16} color="var(--accent-primary)" />
                <span>City and skill filtering</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <Check size={16} color="var(--accent-primary)" />
                <span>Printable contract summary</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                <Check size={16} color="var(--accent-primary)" />
                <span>Real-time application chat</span>
              </div>
            </div>
          </div>

          {/* Interactive Settlement & Deposit Calculator */}
          <div className="surface-panel" style={{ padding: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                paddingBottom: '16px',
                marginBottom: '18px',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={18} color="var(--accent-primary)" />
                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
                  Bond Escrow Calculator
                </h2>
              </div>
              <span className="status-tag">Protocol Formula</span>
            </div>

            <div className="grid-2" style={{ marginBottom: '18px' }}>
              <div>
                <label htmlFor="calc-salary" className="form-label">
                  Monthly Salary (INR)
                </label>
                <input
                  id="calc-salary"
                  type="number"
                  min={5000}
                  max={200000}
                  step={1000}
                  className="form-input mono-num"
                  value={sampleSalary}
                  onChange={(e) => setSampleSalary(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>

              <div>
                <label htmlFor="calc-tenure" className="form-label">
                  Contract Duration
                </label>
                <select
                  id="calc-tenure"
                  className="form-input"
                  value={sampleMonths}
                  onChange={(e) => setSampleMonths(Number(e.target.value))}
                >
                  <option value={3}>3 Months</option>
                  <option value={6}>6 Months</option>
                  <option value={12}>12 Months</option>
                </select>
              </div>
            </div>

            <div
              className="surface-recessed"
              style={{ padding: '14px 16px', marginBottom: '16px' }}
            >
              <div
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--text-secondary)',
                  marginBottom: '10px',
                }}
              >
                Required Escrow Deposits ({sampleMonths} Month Tenure)
              </div>
              <div className="grid-2" style={{ gap: '12px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Provider Deposit (50%)
                  </div>
                  <div className="mono-num" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    ₹{halfToken.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Seeker Deposit (50%)
                  </div>
                  <div className="mono-num" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                    ₹{halfToken.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>On Completion (1.8x to Seeker)</span>
                <span className="mono-num" style={{ fontWeight: 600, color: 'var(--status-success)' }}>
                  Seeker ₹{completeSeekerPayout.toLocaleString()} / Provider ₹{completeProviderRemainder.toLocaleString()}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border-subtle)',
                }}
              >
                <span style={{ color: 'var(--text-secondary)' }}>Mutual Exit (0.8x refund each)</span>
                <span className="mono-num" style={{ fontWeight: 600, color: 'var(--status-warning)' }}>
                  ₹{mutualRefundEach.toLocaleString()} each
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0 0' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Reported Breach (1.8x to Provider)</span>
                <span className="mono-num" style={{ fontWeight: 600, color: 'var(--status-danger)' }}>
                  Provider ₹{breachProviderRecovery.toLocaleString()} / Seeker ₹{breachSeekerRemainder.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured 4-Stage Specification */}
      <section style={{ padding: '56px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container-wide">
          <div style={{ maxWidth: '640px', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 8px' }}>
              How hiring and escrow bonds operate
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
              Every application moves through a tracked state machine from initial submission to final settlement.
            </p>
          </div>

          <div
            className="surface-panel"
            style={{ overflow: 'hidden' }}
          >
            {WORKFLOW_STAGES.map((item, idx) => (
              <div
                key={item.step}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '64px 1fr',
                  gap: '16px',
                  padding: '22px 24px',
                  borderBottom:
                    idx < WORKFLOW_STAGES.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  alignItems: 'start',
                }}
              >
                <div
                  className="mono-num"
                  style={{
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    color: 'var(--accent-primary)',
                    paddingTop: '2px',
                  }}
                >
                  {item.step}
                </div>
                <div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem', fontWeight: 700 }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Settlement Schedule Table */}
      <section style={{ padding: '56px 0' }}>
        <div className="container-wide">
          <div style={{ maxWidth: '640px', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 8px' }}>
              Bond settlement rules
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Settlement payouts are calculated directly from the initial half-salary deposits held in the bond record.
            </p>
          </div>

          <div className="surface-panel table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Outcome</th>
                  <th>Trigger</th>
                  <th>Seeker Payout</th>
                  <th>Provider Payout</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="status-tag status-tag--success">Completed</span>
                  </td>
                  <td>Provider marks the contract completed at end of tenure.</td>
                  <td className="mono-num" style={{ fontWeight: 600 }}>1.8x Seeker Deposit</td>
                  <td className="mono-num">Remaining Pool (0.2x)</td>
                </tr>
                <tr>
                  <td>
                    <span className="status-tag status-tag--warning">Mutual Settlement</span>
                  </td>
                  <td>One party requests cancellation and the counterparty approves.</td>
                  <td className="mono-num" style={{ fontWeight: 600 }}>0.8x Seeker Deposit</td>
                  <td className="mono-num" style={{ fontWeight: 600 }}>0.8x Provider Deposit</td>
                </tr>
                <tr>
                  <td>
                    <span className="status-tag status-tag--danger">Breach Reported</span>
                  </td>
                  <td>Contract breach is recorded or resolved by an operations admin.</td>
                  <td className="mono-num">Remaining Pool (0.2x)</td>
                  <td className="mono-num" style={{ fontWeight: 600 }}>1.8x Provider Deposit</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default HomePage;
