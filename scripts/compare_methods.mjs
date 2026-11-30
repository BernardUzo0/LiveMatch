/** Descriptive rank comparison only: does NOT establish relevance or accuracy. */
import fs from 'node:fs';
import { recommend } from './recommend.mjs';
const records=JSON.parse(fs.readFileSync(new URL('../data/livematch_synthetic_200_creators.json', import.meta.url),'utf8'));
for (const creator of records.slice(0,5)) {
  const baseline=recommend(creator,records,'jaccard',5);
  const weighted=recommend(creator,records,'weighted',5);
  const overlap=baseline.filter(x=>weighted.some(y=>y.creatorId===x.creatorId)).length;
  console.log(`${creator.creatorId}: shared top-5 = ${overlap}/5`);
  console.log('  Jaccard:', baseline.map(x=>x.creatorId).join(', '));
  console.log('  Weighted:',weighted.map(x=>x.creatorId).join(', '));
}
console.log('Descriptive ranking differences are NOT independent match-relevance evidence.');
