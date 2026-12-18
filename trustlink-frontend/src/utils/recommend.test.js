import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend } from './recommend.js';

const jobs = [{title:'Office',city:'Rajkot',requiredSkills:['Data Entry']},
  {title:'Welder',city:'Surat',requiredSkills:['Welding']}];
test('skills outrank location, with an explanation', () => {
  const result = recommend(jobs, {skills:['WELDING'],city:'Rajkot'});
  assert.equal(result[0].title,'Welder');
  assert.match(result[0].matchReason,/Welding/);
  assert.equal(result[1].matchScore,15);
  assert.equal(jobs[0].matchScore,undefined);
});
test('empty profiles, missing data and empty jobs are safe',()=>{
  assert.deepEqual(recommend([],null),[]);
  assert.equal(recommend([{}],{})[0].matchScore,0);
  assert.equal(recommend(jobs, {skills:[]})[0].matchScore,0);
});
test('same city breaks a skill tie and duplicate skills do not boost scores',()=>{
  const list=[jobs[0],{...jobs[0],city:'Surat'}];
  const profile={skills:['Data Entry'],city:'surat'};
  const results=recommend(list,profile);
  assert.equal(results[0].city,'Surat');
  assert.equal(results[0].matchScore-results[1].matchScore,15);
  assert.deepEqual(results,recommend(list,{...profile,skills:['Data Entry','data entry']}));
});
