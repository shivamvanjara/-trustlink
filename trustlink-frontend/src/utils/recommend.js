const normalize = value => String(value ?? '').normalize('NFKC').trim().toLowerCase();
const words = text => normalize(text).match(/[\p{L}\p{M}\p{N}+#]+/gu) || [];

// Keep compound skills intact, with individual words for partial matches.
function terms(skills, title = '') {
  const counts = new Map();
  function add(token, weight) {
    counts.set(token, (counts.get(token) || 0) + weight);
  }
  for (const skill of new Set((Array.isArray(skills) ? skills : []).map(normalize).filter(Boolean))) {
    add('skill:' + skill, 2);
    words(skill).forEach(t => add(t, 1));
  }
  words(title).forEach(t => add(t, 0.5));
  return counts;
}

export function recommend(jobs, profile = {}) {
  const worker = terms(profile?.skills);
  const documents = jobs.map(j => terms(j.requiredSkills, j.title));
  const frequency = new Map();
  for (const doc of documents) {
    for (const token of doc.keys()) frequency.set(token, (frequency.get(token) || 0) + 1);
  }
  function unitVector(doc) {
    const vector = new Map();
    let norm = 0;
    for (const [token, tf] of doc) {
      const weight = tf * (1 + Math.log((1 + jobs.length) / (1 + (frequency.get(token) || 0))));
      norm += weight * weight;
      vector.set(token, weight);
    }
    for (const [key, weight] of vector) vector.set(key, weight / Math.sqrt(norm));
    return vector;
  }
  const query = unitVector(worker);
  const city = normalize(profile?.city);
  return jobs.map((job, index) => {
    let similarity = 0;
    for (const [token, weight] of unitVector(documents[index])) {
      similarity += weight * (query.get(token) || 0);
    }
    const local = Boolean(city && normalize(job.city) === city);
    const exact = (Array.isArray(job.requiredSkills) ? job.requiredSkills : [])
      .filter(s => worker.has('skill:' + normalize(s)));
    const score = Math.round(similarity * (city ? 85 : 100) + (local ? 15 : 0));
    const reason = !worker.size ? 'Add profile skills to personalize results'
      : exact.length ? 'Skills: ' + exact.join(', ')
      : similarity > 0 ? 'Related job title or skill terms' : 'No matching skills';
    return { ...job, matchScore: score, matchReason: reason + (local ? ' · Same city' : '') };
  }).sort((a,b) => b.matchScore - a.matchScore);
}
