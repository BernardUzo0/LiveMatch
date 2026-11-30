/** LiveMatch baseline and multi-factor matching experiment (no external packages). */
import fs from 'node:fs';
import {scheduleScore} from './schedules.mjs';
const records = JSON.parse(fs.readFileSync(new URL('../data/livematch_synthetic_200_creators.json', import.meta.url),'utf8'));
const normal = v => String(v).trim().toLowerCase();
export function jaccard(a, b) {
  const sa = new Set(a.map(normal)), sb = new Set(b.map(normal));
  const union = new Set([...sa,...sb]);
  if (union.size === 0) return 0;
  return [...sa].filter(v => sb.has(v)).length / union.size;
}
function languageScore(a,b) { return a.languages.some(l => b.languages.some(x => normal(x)===normal(l))) ? 1 : 0; }
function bandScore(a,b) {
  const levels=['0-50','51-250','251-1000','1000+'];
  return Math.max(0,1-Math.abs(levels.indexOf(a.audienceBand)-levels.indexOf(b.audienceBand))*0.5);
}
/** Provisional weights, NOT research-validated. Sum is one. */
export function scorePair(a,b,weights={content:0.30,schedule:0.25,audience:0.20,language:0.15,collab:0.10}) {
  const components = {
    content: jaccard(a.contentCategories,b.contentCategories),
    schedule: scheduleScore(a,b),
    audience: bandScore(a,b),
    language: languageScore(a,b),
    collab: jaccard(a.collaborationPreferences,b.collaborationPreferences),
  };
  const total = Object.entries(weights).reduce((sum,[key,weight])=>sum+weight*components[key],0);
  return {score:Math.round(total*10000)/10000, components};
}
export function recommend(query, all, method='weighted', top=5) {
  return all.filter(p=>p.creatorId!==query.creatorId && p.discoveryOptIn)
    .map(candidate => {
      if(method==='jaccard') return {creatorId:candidate.creatorId,score:jaccard(query.contentCategories,candidate.contentCategories)};
      const {score,components}=scorePair(query,candidate);
      return {creatorId:candidate.creatorId,score,components};
    })
    .sort((a,b)=>b.score-a.score || a.creatorId.localeCompare(b.creatorId)).slice(0,top);
}
if (process.argv[1]?.endsWith('recommend.mjs')) {
  const query=records[0];
  console.log('Query',query.creatorId,query.contentType,query.contentCategories);
  console.log('Jaccard baseline:',recommend(query,records,'jaccard',5));
  console.log('Weighted prototype:', recommend(query,records,'weighted',5));
  console.log('These are SYNTHETIC calculations, not evidence of human match relevance.');
}
