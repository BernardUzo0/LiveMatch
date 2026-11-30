/** Date-specific time-zone-aware availability matching using built-in Intl. */
const DAY = 86_400_000;
const fmtCache = new Map();
function formatter(timeZone) {
  if (!fmtCache.has(timeZone)) fmtCache.set(timeZone, new Intl.DateTimeFormat('en-GB', {
    timeZone, hourCycle:'h23', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'
  }));
  return fmtCache.get(timeZone);
}
function localAsUtcMs(utcMillis,timeZone){
  const p=Object.fromEntries(formatter(timeZone).formatToParts(new Date(utcMillis))
    .filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));
  return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);
}
/** Resolve a local wall-clock time to UTC. Ambiguous DST times use earlier occurrence. */
export function localToUtc(dateISO, timeHHMM, timeZone){
  const [y,m,d] = dateISO.split('-').map(Number);
  const [hour,minute]=timeHHMM.split(':').map(Number);
  if (![y,m,d,hour,minute].every(Number.isFinite) || hour>23 || minute>59) throw new Error('Invalid date/time');
  const localTarget = Date.UTC(y,m-1,d,hour,minute);
  const offsets = new Set();
  for(let offsetH=-36; offsetH<=36; offsetH+=6){
    const guess=localTarget+offsetH*3_600_000;
    offsets.add(localAsUtcMs(guess,timeZone)-guess);
  }
  const matches=[...offsets].map(o=>localTarget-o).filter(t=>localAsUtcMs(t,timeZone)===localTarget);
  if(!matches.length) throw new RangeError(`Nonexistent local time ${dateISO} ${timeHHMM} in ${timeZone} (DST transition)`);
  return Math.min(...matches);
}
function localDatePlusOne(iso) { return new Date(Date.parse(iso+'T00:00:00Z')+DAY).toISOString().slice(0,10); }
function mergeIntervals(xs) {
  const sorted=xs.sort((a,b)=>a[0]-b[0]);
  const out=[];
  for(const [s,e] of sorted) {
    if (out.length && s<=out[out.length-1][1]) out[out.length-1][1]=Math.max(out[out.length-1][1],e);
    else out.push([s,e]);
  }
  return out;
}
/** Expand recurring local weekly slots into a date-specific 14-day UTC timeline. */
export function expandAvailability(profile, startMondayISO='2026-11-16', days=14) {
  const startDate=Date.parse(startMondayISO+'T00:00:00Z');
  if(!Number.isFinite(startDate)) throw new Error('Bad start date');
  const slots=profile.weeklyAvailability||[];
  const intervals=[];
  for(let k=0;k<days;k++){
    const date=new Date(startDate+k*DAY).toISOString().slice(0,10);
    const dayOfWeek=(new Date(startDate+k*DAY).getUTCDay()+6)%7;
    for(const slot of slots.filter(x=>x.dayOfWeek===dayOfWeek)){
      const overnight=slot.endLocal<=slot.startLocal;
      const endDate=overnight ? localDatePlusOne(date) : date;
      const start=localToUtc(date,slot.startLocal,profile.timeZone);
      const end=localToUtc(endDate,slot.endLocal,profile.timeZone);
      if(end<=start) throw new RangeError('Invalid availability interval');
      intervals.push([start,end]);
    }
  }
  return mergeIntervals(intervals);
}
/** Fraction of the *shorter* total availability shared by both creators. */
export function scheduleScore(a,b,startMondayISO='2026-11-16') {
  const aa=expandAvailability(a,startMondayISO), bb=expandAvailability(b,startMondayISO);
  if(!aa.length || !bb.length) return 0;
  const aTotal=aa.reduce((s,[x,y])=>s+y-x,0), bTotal=bb.reduce((s,[x,y])=>s+y-x,0);
  let i=0,j=0,overlap=0;
  while(i<aa.length && j<bb.length){
    overlap += Math.max(0,Math.min(aa[i][1],bb[j][1])-Math.max(aa[i][0],bb[j][0]));
    if(aa[i][1]<=bb[j][1])i++;else j++;
  }
  return Math.min(1,overlap/Math.min(aTotal,bTotal));
}
