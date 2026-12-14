const sum=(items,key)=>items.reduce((n,x)=>n+x[key],0);
function median(items,key){
 const values=items.map(x=>x[key]).filter(v=>v>0).sort((a,b)=>a-b);
 const n=values.length;
 return n?Math.round((values[n>>1]+values[(n-1)>>1])/2):0;
}
const seconds=n=>n?(n/1000).toFixed(1)+' s':'—';
export function performanceSummary(bees,now){
 const groups=bees.map(b=>{
  const samples=(b.samples||[]).filter(s=>s.at>now-300000);
  const last=samples.at(-1),fps=median(samples,'fps'),save=median(samples,'save');
  const issues=sum(samples,'errors')+sum(samples,'graphics'),failed=sum(samples,'failures');
  const watch=issues>0||failed>0||(fps>0&&fps<20)||save>=5000;
  return {id:b.id,samples,watch,cells:[last?.scene||'—',fps||'—',seconds(last?.load),seconds(save),last?failed:'—',last?issues:'—']};
 });
 const all=groups.flatMap(g=>g.samples);
 return {groups:new Map(groups.map(g=>[g.id,g])),numbers:[
  [groups.filter(g=>g.samples.length).length,'Reporting bees'],
  [median(all,'fps')||'—','Median FPS'],[seconds(median(all,'save')),'Median save'],
  [sum(all,'failures'),'Failed requests'],[sum(all,'errors')+sum(all,'graphics'),'Game errors']
 ]};
}
export function exportSamples(bees){
 const lines=['bee,checkpoint_utc,scene,tutorial_stage,fps,load_ms,previous_save_ms,failed_requests,script_errors,graphics_errors'];
 for(const b of bees){
  if(!/^5f-[a-z0-9-]+$/i.test(b.id))continue;
  for(const s of b.samples||[]){
   lines.push([b.id,new Date(s.at).toISOString(),s.scene,s.milestone,s.fps||'',s.load||'',s.save||'',s.failures,s.errors,s.graphics].join(','));
  }
 }
 return lines.join('\r\n');
}
