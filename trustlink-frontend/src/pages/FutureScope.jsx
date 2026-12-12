import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, CreditCard, MapPin, ShieldCheck } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';

const ROADMAP_ITEMS = [
  {
    icon: MapPin,
    phase: 'Planned',
    title: 'Geospatial Radius Filtering',
    description:
      'Expand city-based filtering to radius-based matching using stored job coordinates so seekers can filter openings by commute distance.',
  },
  {
    icon: CreditCard,
    phase: 'Planned',
    title: 'Direct Bank Payout Automation',
    description:
      'Connect bond settlement calculations directly to automated payout transfers upon completion or approved mutual cancellation.',
  },
  {
    icon: ShieldCheck,
    phase: 'In Progress',
    title: 'Portable Work History Records',
    description:
      'Expose verified contract completion counts and aggregated review scores directly on candidate cards during provider shortlisting.',
  },
  {
    icon: Compass,
    phase: 'Planned',
    title: 'Trade Skill Verification Badges',
    description:
      'Allow training institutes and previous employers to endorse specific technical skills from the 250+ skill catalog.',
  },
];

const FutureScope = ({ user }) => {
  const navigate = useNavigate();

  return (
    <PublicLayout user={user}>
      <section style={{ padding: '48px 0 64px' }}>
        <div className="container-narrow">
          <div style={{ marginBottom: '32px' }}>
            <span className="status-tag status-tag--teal" style={{ marginBottom: '12px' }}>
              Product Roadmap
            </span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.025em', margin: '0 0 10px' }}>
              Planned Platform Improvements
            </h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
              Upcoming engineering milestones focused on location accuracy, payout settlement speed, and worker credential verification.
            </p>
          </div>

          <div className="grid-2">
            {ROADMAP_ITEMS.map((item) => {
              const IconComp = item.icon;
              return (
                <div key={item.title} className="surface-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div
                      className="brand-mark"
                      style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
                    >
                      <IconComp size={18} />
                    </div>
                    <span className={`status-tag ${item.phase === 'In Progress' ? 'status-tag--teal' : ''}`}>
                      {item.phase}
                    </span>
                  </div>
                  <h2 style={{ margin: '0 0 8px', fontSize: '1.08rem', fontWeight: 700 }}>
                    {item.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: '32px' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => navigate(user ? '/dashboard' : '/login')}
            >
              {user ? 'Open Dashboard' : 'Sign In'}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default FutureScope;
