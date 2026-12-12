import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Landmark, ShieldCheck, Users } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';

const AboutUs = ({ user }) => {
  const navigate = useNavigate();

  return (
    <PublicLayout user={user}>
      <section style={{ padding: '48px 0 64px' }}>
        <div className="container-narrow">
          <div style={{ marginBottom: '28px' }}>
            <span className="status-tag status-tag--teal" style={{ marginBottom: '12px' }}>
              About TrustLink
            </span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.025em', margin: '0 0 12px' }}>
              Clearer commitments for skilled workforce hiring
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.02rem', lineHeight: 1.65 }}>
              In informal and semi-organized labor sectors, workers worry about unpaid wages or sudden cancellations, while employers worry about mid-project abandonment. TrustLink addresses both sides with a transparent hiring pipeline and mutual escrow deposits.
            </p>
          </div>

          <div className="grid-3" style={{ marginBottom: '32px' }}>
            <div className="surface-panel" style={{ padding: '22px' }}>
              <Landmark size={22} color="var(--accent-primary)" style={{ marginBottom: '12px' }} />
              <h2 style={{ margin: '0 0 8px', fontSize: '1.05rem', fontWeight: 700 }}>
                Balanced Escrow
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Both employers and workers commit equal initial deposits through Razorpay, creating shared accountability before work begins.
              </p>
            </div>

            <div className="surface-panel" style={{ padding: '22px' }}>
              <ShieldCheck size={22} color="var(--accent-primary)" style={{ marginBottom: '12px' }} />
              <h2 style={{ margin: '0 0 8px', fontSize: '1.05rem', fontWeight: 700 }}>
                Trackable Trust Scores
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Completed bonds, renewals, and structured peer reviews update a portable trust score stored on each user profile.
              </p>
            </div>

            <div className="surface-panel" style={{ padding: '22px' }}>
              <Users size={22} color="var(--accent-primary)" style={{ marginBottom: '12px' }} />
              <h2 style={{ margin: '0 0 8px', fontSize: '1.05rem', fontWeight: 700 }}>
                Structured Mediation
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Mutual exits require two-party confirmation, and contract disputes can be escalated to the admin resolution desk.
              </p>
            </div>
          </div>

          <div className="surface-panel" style={{ padding: '28px' }}>
            <h2
              style={{
                margin: '0 0 18px',
                fontSize: '0.82rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--text-secondary)',
              }}
            >
              Project Engineering Team
            </h2>

            <div className="grid-3">
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>Dhaval Solanki</div>
                <div className="mono-num" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  25CP 605
                </div>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>Shivam Vanjara</div>
                <div className="mono-num" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  25CP 608
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                  Guided By
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>Mr. Parimal Solanki</div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '28px' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate(user ? '/dashboard' : '/login')}
            >
              {user ? 'Open Dashboard' : 'Sign In to TrustLink'}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AboutUs;
