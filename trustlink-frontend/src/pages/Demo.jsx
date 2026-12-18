import React, { useState } from 'react';
import { recommend } from '../utils/recommend';
import './Demo.css';

const skills = ['Electrical Wiring', 'AC Repair', 'Plumbing', 'Welding', 'Carpentry', 'Painting'];
const cities = ['Rajkot', 'Ahmedabad', 'Surat'];
const roles = ['Worker', 'Employer', 'Admin'];
const listings = [
  ['Electrical technician', 'Rajkot', 26000, [0, 1]],
  ['AC service technician', 'Ahmedabad', 28000, [1]],
  ['Maintenance plumber', 'Rajkot', 22000, [2]],
  ['Workshop welder', 'Surat', 24500, [3]],
  ['Furniture carpenter', 'Ahmedabad', 23000, [4]],
  ['Interior painter', 'Surat', 21000, [5]],
  ['Building electrician', 'Rajkot', 30000, [0]]
].map(([title, city, salary, tags], id) => ({
  id, title, city, salary, requiredSkills: tags.map(i => skills[i]), stage: id === 6 ? 'Disputed' : 'Open'
}));
const money = value => '₹' + value.toLocaleString('en-IN');
const titles = ['Recommended jobs', 'Hiring desk', 'Agreement review'];
const hints = [
  'Edit your skills or city to rerank jobs. Apply, then switch to Employer to review your application.',
  'Review applications from the sample worker or publish a listing. Offers include a simulated employer deposit.',
  'Review flagged agreements, inspect the sample deposits and record a resolution.'
];

export default function Demo() {
  const [version, reset] = useState(0);
  return <Workspace key={version} reset={() => reset(version + 1)} />;
}

function Workspace({reset}) {
  const [role, choose] = useState(0);
  const [jobs, setJobs] = useState(listings);
  const [city, setCity] = useState(cities[0]);
  const [selected, setSelected] = useState(skills.slice(0,2));
  const [notice, notify] = useState('');
  const [posting, setPosting] = useState(false);
  const open = jobs.filter(j => j.stage === 'Open');
  const ranked = recommend(open, {skills:selected, city});
  const agreements = jobs.filter(j => j.stage !== 'Open');
  const queue = agreements.filter(j => role !== 2 || ['Active','Disputed','Resolved'].includes(j.stage)).sort((a,b) => Number(b.stage === (role===2?'Disputed':'Applied')) - Number(a.stage === (role===2?'Disputed':'Applied')));
  const disputes = jobs.filter(j => j.stage === 'Disputed').length;
  function transition(job, stage, message) {
    setJobs(old => old.map(j => j.id === job.id ? {...j, stage} : j));
    notify(job.title + ' · ' + message);
  }
  function post(event){
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const title = values.get('title').trim();
    if (!title) return notify('Enter a job title.');
    setJobs([{id: jobs.length, title, salary: Number(values.get('salary')), city: values.get('city'),
      requiredSkills: [values.get('skill')], stage:'Open'}, ...jobs]);
    setPosting(false);
    notify('Job posted. Switch to Worker to see its match score.');
  }
  function options(list){return list.map(v => <option key={v}>{v}</option>)}
  function card(job){
    const {title,stage,salary}=job;
    const pending = stage === 'Offered';
    const funded = ['Active','Disputed','Resolved'].includes(stage);
    const actions = {
      Worker: {
        Open: ['Apply','Applied','Switch to Employer to review the application.'],
        Offered: ['Accept & simulate deposit','Active','Agreement active. You can now raise a dispute.'],
        Active: ['Raise dispute','Disputed','Payment terms flagged for Admin review.']
      },
      Employer: {
        Applied: ['Make offer','Offered','Employer deposit simulated. Switch to Worker to accept.']
      },
      Admin: {
        Disputed: ['Resolve & return deposits','Resolved','Both simulated deposits returned.']
      }
    };
    const action = actions[roles[role]][stage];
    return <div className="tl-job" key={job.id}>
      <div className="tl-line"><h3>{title}</h3>
        <span className="tl-pill">{job.matchScore != null ? job.matchScore+'% match' : stage}</span>
      </div>
      <p>{job.city} · {money(salary)} / month · {job.requiredSkills.join(' + ')}</p>
      {job.matchReason && <div className="tl-reason">{job.matchReason}</div>}
      {(pending || funded) && <p>Employer deposit {money(salary/2)} · Worker deposit {pending?'pending':money(salary/2)}{stage==='Resolved'?' · Both returned':''}</p>}
      {stage==='Disputed' && <p>Payment terms disputed · Awaiting admin review</p>}
      <div className="tl-buttons">
        {action && <button onClick={()=>transition(job,action[1],action[2])}>{action[0]}</button>}
        {role===1 && stage==='Applied' && <button className="secondary" onClick={()=>transition(job,'Declined','Application declined.')}>Decline</button>}
      </div>
    </div>;
  }
  return <div className="tl-demo">
    <div className="tl-top"><a href="/">TrustLink</a><span>Interactive demo</span><button onClick={reset}>Reset demo</button></div>
    <main>
      <div className="tl-line">
        <div><small>Explore as</small><div className="tl-switch">{roles.map((name,i)=>
          <button key={name} aria-pressed={role===i} onClick={()=>{choose(i);notify('');setPosting(false)}}>{name}</button>)}</div></div>
        <p>Sample data only · No real deposits or accounts</p>
      </div>
      <h1>{titles[role]}</h1><p>{hints[role]}</p>
      <div className="tl-grid">
        <aside>
          {role===0 ? <>
            <small>Worker profile</small><h2>My skills</h2>
            <div className="tl-buttons">{skills.map(s=><button key={s} aria-pressed={selected.includes(s)}
              onClick={()=>setSelected(selected.includes(s)?selected.filter(x=>x!==s):[...selected,s])}>{s}</button>)}</div>
            <label>Preferred city<select value={city} onChange={e=>setCity(e.target.value)}>{options(cities)}</select></label>
            <details><summary>How AI matching works</summary><p>TF-IDF gives more weight to distinctive skills. Cosine similarity compares your skills with each job’s title and requirements (85%). A matching city adds 15 points. This is a fit score, not a hiring probability.</p></details>
          </> : <>
            <small>{role===1?'Employer workspace':'Admin workspace'}</small>
            <h2>{role===1?open.length+' openings':disputes+' pending disputes'}</h2>
            {role===1 ? <>
              <p>{jobs.filter(j=>j.stage==='Applied').length} applications to review</p>
              <button onClick={()=>setPosting(!posting)}>{posting?'Cancel':'Post a job'}</button>
              {posting && <form onSubmit={post}>
                <label>Job title<input name="title" maxLength={65} required /></label>
                <label>Skill<select name="skill">{options(skills)}</select></label>
                <label>City<select name="city">{options(cities)}</select></label>
                <label>Monthly salary (₹)<input type="number" name="salary" min="1000" max="1000000" step="2" defaultValue="24000" required /></label>
                <button>Publish sample job</button>
              </form>}
            </> : <p>Each party contributes half a month’s salary. In this sample resolution, each receives their own deposit back.</p>}
          </>}
        </aside>
        <div>
          {notice && <p className="tl-note" role="status">{notice}</p>}
          {role===0 && queue.filter(j => j.stage === 'Offered' || j.stage === 'Active').map(card)}
          {role===0 && <><h2>Best matches · {ranked.length}</h2>{ranked.map(card)}</>}
          <h2>{['My applications & agreements','Applications & agreements','Agreement ledger'][role]}</h2>
          {queue.filter(j => role!==0 || !['Offered','Active'].includes(j.stage)).map(card)}
          {role===1 && <><h2>Open listings</h2>{open.map(card)}</>}
        </div>
      </div>
    </main>
  </div>;
}
