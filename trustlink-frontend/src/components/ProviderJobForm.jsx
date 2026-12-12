import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Briefcase,
  MapPin,
  Users,
  Calendar,
  ShieldCheck,
  X,
  Search,
  AlertCircle,
} from 'lucide-react';
import { SKILLS_DATA } from '../utils/skillsList';
import { API_BASE_URL } from '../apiConfig';
import '../MainDashboard.css';

const API_BASE = API_BASE_URL;

const CATEGORIES = [
  'General Operations',
  'Manufacturing & Assembly',
  'Electrical & Engineering',
  'Logistics & Warehouse',
  'Plumbing & Maintenance',
  'Construction & Masonry',
  'Quality Control',
];

const ProviderJobForm = ({ user, onJobPosted }) => {
  const [jobForm, setJobForm] = useState({
    title: '',
    category: 'Manufacturing & Assembly',
    city: '',
    workersNeeded: 1,
    salary: 20000,
    bondDurationMonths: 6,
  });
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillSearch, setSkillSearch] = useState('');
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredSkills = SKILLS_DATA.filter(
    (s) => s.toLowerCase().includes(skillSearch.toLowerCase()) && !selectedSkills.includes(s)
  );

  const addSkill = (skill) => {
    setSelectedSkills((prev) => [...prev, skill]);
    setSkillSearch('');
    setShowSkillDropdown(false);
  };

  const removeSkill = (skill) => {
    setSelectedSkills((prev) => prev.filter((s) => s !== skill));
  };

  const salaryNum = Number(jobForm.salary) || 0;
  const employerDeposit = Math.round(salaryNum * 0.5);
  const workerDeposit = Math.round(salaryNum * 0.5);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!jobForm.title.trim()) {
      setFormError('Please enter a job position title.');
      return;
    }
    if (!jobForm.city.trim()) {
      setFormError('Please enter a city or work location.');
      return;
    }

    setSubmitting(true);
    const tId = toast.loading('Publishing job opening...');

    try {
      await axios.post(`${API_BASE}/jobs`, {
        ...jobForm,
        salary: Number(jobForm.salary),
        workersNeeded: Number(jobForm.workersNeeded),
        bondDurationMonths: Number(jobForm.bondDurationMonths),
        requiredSkills: selectedSkills,
        providerId: user._id,
        location: { lat: 0, lng: 0 },
      });

      toast.success('Job opening published.', { id: tId });
      setJobForm({
        title: '',
        category: 'Manufacturing & Assembly',
        city: '',
        workersNeeded: 1,
        salary: 20000,
        bondDurationMonths: 6,
      });
      setSelectedSkills([]);
      if (onJobPosted) onJobPosted();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to publish job opening.';
      setFormError(msg);
      toast.error(msg, { id: tId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto' }}>
      <div
        style={{
          marginBottom: '24px',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div
          className="brand-mark"
          style={{ background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)' }}
        >
          <Briefcase size={18} />
        </div>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
            Post New Job Opening
          </h2>
          <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Specify position details, required skills, and contract duration.
          </p>
        </div>
      </div>

      {formError && (
        <div role="alert" className="callout-banner callout-banner--danger" style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.88rem' }}>
            <AlertCircle size={16} />
            <span>{formError}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleCreateJob} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="grid-2">
          <div>
            <label htmlFor="job-title" className="form-label">
              Position Title <span style={{ color: 'var(--status-danger)' }}>*</span>
            </label>
            <input
              id="job-title"
              type="text"
              className="form-input"
              placeholder="e.g., Plastic Molding Machine Operator"
              value={jobForm.title}
              onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
              required
            />
          </div>

          <div>
            <label htmlFor="job-category" className="form-label">Category</label>
            <select
              id="job-category"
              className="form-input"
              value={jobForm.category}
              onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label htmlFor="job-city" className="form-label">
              City / Location <span style={{ color: 'var(--status-danger)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <MapPin
                size={16}
                aria-hidden="true"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                id="job-city"
                type="text"
                className="form-input"
                placeholder="e.g., Mumbai, Maharashtra"
                value={jobForm.city}
                onChange={(e) => setJobForm({ ...jobForm, city: e.target.value })}
                style={{ paddingLeft: '36px' }}
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="job-workers" className="form-label">Workers Needed</label>
            <div style={{ position: 'relative' }}>
              <Users
                size={16}
                aria-hidden="true"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                id="job-workers"
                type="number"
                className="form-input mono-num"
                min="1"
                max="500"
                value={jobForm.workersNeeded}
                onChange={(e) => setJobForm({ ...jobForm, workersNeeded: e.target.value })}
                style={{ paddingLeft: '36px' }}
                required
              />
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label htmlFor="job-salary" className="form-label">Monthly Base Salary (INR)</label>
            <input
              id="job-salary"
              type="number"
              className="form-input mono-num"
              min="5000"
              step="500"
              value={jobForm.salary}
              onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
              required
            />
          </div>

          <div>
            <label htmlFor="job-duration" className="form-label">Contract Tenure</label>
            <div style={{ position: 'relative' }}>
              <Calendar
                size={16}
                aria-hidden="true"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <select
                id="job-duration"
                className="form-input"
                value={jobForm.bondDurationMonths}
                onChange={(e) => setJobForm({ ...jobForm, bondDurationMonths: e.target.value })}
                style={{ paddingLeft: '36px' }}
              >
                <option value={3}>3 Months</option>
                <option value={6}>6 Months</option>
                <option value={12}>12 Months</option>
              </select>
            </div>
          </div>
        </div>

        {/* Skills Selector */}
        <div>
          <label htmlFor="job-skills-search" className="form-label">Required Skills</label>

          {selectedSkills.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
              {selectedSkills.map((s) => (
                <span key={s} className="status-tag status-tag--teal">
                  {s}
                  <button
                    type="button"
                    aria-label={`Remove ${s}`}
                    onClick={() => removeSkill(s)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: 'inherit',
                      cursor: 'pointer',
                      display: 'inline-flex',
                    }}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              aria-hidden="true"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              id="job-skills-search"
              type="text"
              className="form-input"
              placeholder="Search and add skills (e.g., Electrician, Plumbing)..."
              value={skillSearch}
              onChange={(e) => {
                setSkillSearch(e.target.value);
                setShowSkillDropdown(true);
              }}
              onFocus={() => setShowSkillDropdown(true)}
              onBlur={() => setTimeout(() => setShowSkillDropdown(false), 180)}
              style={{ paddingLeft: '36px' }}
            />
            {showSkillDropdown && skillSearch && filteredSkills.length > 0 && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  zIndex: 100,
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 'var(--radius-md)',
                  maxHeight: '200px',
                  overflowY: 'auto',
                  boxShadow: 'var(--shadow-modal)',
                  marginTop: '4px',
                }}
              >
                {filteredSkills.slice(0, 15).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onMouseDown={() => addSkill(s)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 14px',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: '1px solid var(--border-subtle)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                    }}
                  >
                    + {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Deposit Breakdown */}
        <div className="surface-recessed" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-primary)', fontWeight: 700, fontSize: '0.88rem', marginBottom: '12px' }}>
            <ShieldCheck size={17} /> Escrow Deposit Preview (50% Monthly Salary Each)
          </div>
          <div className="grid-3" style={{ gap: '14px' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.78rem' }}>
                Provider Deposit
              </span>
              <strong className="mono-num" style={{ fontSize: '1.05rem' }}>
                ₹{employerDeposit.toLocaleString()}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.78rem' }}>
                Seeker Deposit
              </span>
              <strong className="mono-num" style={{ fontSize: '1.05rem' }}>
                ₹{workerDeposit.toLocaleString()}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.78rem' }}>
                Combined Bond Pool
              </span>
              <strong className="mono-num" style={{ fontSize: '1.05rem', color: 'var(--accent-primary)' }}>
                ₹{(employerDeposit + workerDeposit).toLocaleString()}
              </strong>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={submitting}
        >
          {submitting ? 'Publishing Position...' : 'Publish Job Opening'}
        </button>
      </form>
    </div>
  );
};

export default ProviderJobForm;
