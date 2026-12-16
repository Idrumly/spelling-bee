import {speciesSlugs} from '../plant-catalog.mjs';
const sum=(items,key)=>items.reduce((n,x)=>n+x[key],0);
function median(items,key){
 const values=items.map(x=>x[key]).filter(v=>v>0).sort((a,b)=>a-b);
 const n=values.length;
 return n?Math.round((values[n>>1]+values[(n-1)>>1])/2):0;
}
const seconds=n=>n?(n<1000?n+' ms':(n/1000).toFixed(1)+' s'):'—';
const peak=(rows,key)=>Math.max(0,...rows.map(r=>r[key]||0));
export function performanceSummary(bees,now){
 const groups=bees.map(b=>{
  const samples=(b.samples||[]).filter(s=>s.at>now-300000);
  const last=samples.at(-1),active=samples.filter(s=>s.v===2&&s.scene===last.scene);
  const fps=median(active,'fps'),save=median(samples,'save');
  const issues=sum(samples,'errors')+sum(samples,'graphics'),failed=sum(samples,'failures');
  const stalls=sum(active,'stalls'),flower=peak(active,'flowerMs'),question=peak(active,'questionMs');
  const flags=[];
  if(fps>0&&fps<20)flags.push('Low FPS');
  if(peak(active,'worstMs')>=500||stalls>=3)flags.push('Stalls');
  if(flower>=2000)flags.push('Flower');
  if(question>=2000)flags.push('Question');
  if(peak(samples,'save')>=5000)flags.push('Save');
  if(failed)flags.push(failed+' failed');
  if(issues)flags.push(issues+' errors');
  const stallText=active.some(s=>s.frames)?stalls+(stalls?' · '+seconds(peak(active,'worstMs')):''):'—';
  return {id:b.id,samples,active,watch:!!flags.length,cells:[last?.scene||'—',fps||'—',stallText,seconds(flower),seconds(question),seconds(save),flags.join(', ')||'—']};
 });
 const all=groups.flatMap(g=>g.samples);
 return {groups:new Map(groups.map(g=>[g.id,g])),numbers:[
  [groups.filter(g=>g.samples.length).length,'Reporting bees'],
  [median(groups.flatMap(g=>g.active),'fps')||'—','Active FPS'],[seconds(median(all,'save')),'Median save'],
  [sum(all,'failures'),'Failed requests'],[sum(all,'errors')+sum(all,'graphics'),'Game errors']
 ]};
}
export function exportSamples(bees){
 const lines=['bee,checkpoint_utc,scene,tutorial_stage,fps,load_ms,previous_save_ms,failed_requests,script_errors,graphics_errors,version,active_ms,frame_intervals,stalls_over_100ms,worst_frame_ms,flower_wait_ms,flower_number,flower_species,illustration_fallback,question_ms'];
 for(const b of bees){
  if(!/^5f-[a-z0-9-]+$/i.test(b.id))continue;
  for(const s of b.samples||[]){
   lines.push([b.id,new Date(s.at).toISOString(),s.scene,s.milestone,s.fps||'',s.load||'',s.save||'',s.failures,s.errors,s.graphics,s.v||1,s.activeMs,s.frames,s.stalls,s.worstMs,s.flowerMs||'',s.species||'',speciesSlugs[s.species-1]||'',s.fallback,s.questionMs||''].join(','));
  }
 }
 return lines.join('\r\n');
}
