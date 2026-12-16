import {performanceSummary,exportSamples} from './performance.mjs';
const minute=60000;
export function snapshot(data,previous=new Map()){
 const history=new Map(),totals={started:0,recent:0,check:0,seeds:0,mastered:0};
 const bees=data.bees.map(b=>{
  const old=previous.get(b.id),mark=JSON.stringify([b.stage,b.step,b.seeds,b.mastered]);
  const same=old&&old.recent&&old.mark===mark&&data.now-old.observed<2.5*minute;
  const since=same?old.since:data.now;

  const age=b.saved?Math.max(0,Math.floor((data.now-b.saved)/minute)):null;
  const recent=b.started&&age!==null&&age<5;
  history.set(b.id,{mark,since,observed:data.now,recent});
  const check=recent&&data.now-since>=8*minute&&b.stage!=='Opening movie'&&b.stage!=='Perfect test';
  totals.started+=Number(b.started);totals.recent+=Number(recent);totals.check+=Number(check);
  totals.seeds+=b.seeds;totals.mastered+=b.mastered;
  return {...b,age,kind:check?'check':recent?'recent':b.started?'quiet':'waiting'};
 });
 return {history,totals,bees};
}

export function installPlaytest({api,label}){
 const $=id=>document.getElementById(id);
 const names={check:'Check in',recent:'Recent',quiet:'Quiet',waiting:'Not started'};
 let metrics=false,timer,busy=false,latest,history=new Map();
 const open=()=>$('pulse').open&&!document.hidden&&!$('desk').hidden;
 const cell=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 const clock=time=>new Date(time).toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:'2-digit'});
 function draw(){
  if(!latest)return;
  const {bees,totals:t}=latest;
  const perf=metrics?performanceSummary(bees,latest.now):null;
  $('export-samples').disabled=!bees.some(b=>b.samples?.length);
  $('numbers').replaceChildren(...(perf?.numbers||[[t.started+'/'+bees.length,'Started'],[t.recent,'Recent saves'],[t.check,'Check in'],[t.seeds,'Memory seeds'],[t.mastered,'Words mastered']]).map(([n,title])=>{
   const item=document.createElement('div');item.append(cell('b',n),cell('span',title));return item;
  }));
  const mode=$('pulse-filter').value;
  const headers=metrics?['Bee','Scene','Active FPS','Stalls · worst','Flower wait','Question wait','Median save','Check']:['Bee','Activity','Last milestone','Seeds','Mastered','Last save'];
  $('pulse').querySelector('thead tr').replaceChildren(...headers.map(k=>Object.assign(cell('th',k),{scope:'col'})));
  const rows=bees.filter(b=>mode==='all'||b.kind===mode||(mode==='recent'&&b.kind==='check'))
   .sort((a,b)=>Number(perf?.groups.get(b.id).watch??(b.kind==='check'))-Number(perf?.groups.get(a.id).watch??(a.kind==='check'))||label(a).localeCompare(label(b)));
  $('pulse-rows').replaceChildren(...rows.map(b=>{
   const row=document.createElement('tr');row.dataset.kind=b.kind;
   const last=b.age===null?'—':b.age<1?'Just now':b.age<60?b.age+' min ago':new Date(b.saved).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
   const heading=cell('th',label(b));heading.scope='row';
   const saved=cell('td',last);if(b.saved)saved.title=new Date(b.saved).toLocaleString();
   if(metrics){
    const summary=perf.groups.get(b.id);
    row.dataset.kind=summary.watch?'check':'normal';
    row.append(heading,...summary.cells.map(v=>cell('td',v)));
    if(summary.watch)heading.append(cell('span',' · Check'));
   }else row.append(heading,cell('td',names[b.kind]),cell('td',b.stage||'—'),cell('td',b.seeds),cell('td',b.mastered),saved);
   [...row.cells].forEach((cell,i)=>cell.dataset.label=headers[i]);
   return row;
  }));
  $('pulse-empty').hidden=rows.length>0;
 }
 async function poll(){
  clearTimeout(timer);
  if(!open()||busy)return;
  busy=true;$('pulse-now').disabled=true;
  $('pulse-state').textContent='Checking saves…';
  try{
   const data=await api('roster',{pulse:true});
   if(!Number.isFinite(data.now)||!Array.isArray(data.bees))throw Error();
   latest={...snapshot(data,history),now:data.now};history=latest.history;draw();
   $('pulse-state').textContent='Checked '+clock(data.now)+' · Updates every minute';
  }catch{
   $('pulse-state').textContent=(latest?'Showing older data. ':'')+'Could not check saves. Retrying in a minute.';
  }finally{
   busy=false;$('pulse-now').disabled=false;
   if(open())timer=setTimeout(poll,minute);
  }
 }
 for(const id of ['activity-mode','performance-mode'])$(id).onclick=()=>{
  metrics=id==='performance-mode';
  $('activity-mode').setAttribute('aria-pressed',String(!metrics));
  $('performance-mode').setAttribute('aria-pressed',String(metrics));
  $('metrics-note').hidden=$('export-samples').hidden=!metrics;
  $('activity-note').hidden=metrics;
  $('pulse-filter').parentElement.hidden=metrics;
  $('pulse-filter').value='all';
  $('pulse').querySelector('.sheet').scrollTop=0;
  draw();
 };
 $('export-samples').disabled=true;
 $('export-samples').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([exportSamples(latest.bees)],{type:'text/csv'}));
  a.download='planet-ten-beta-'+Date.now()+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 $('pulse-filter').onchange=draw;$('pulse-now').onclick=poll;
 $('pulse').ontoggle=()=>{if(!$('pulse').open)history.clear();void poll()};
 document.addEventListener('visibilitychange',poll);
 return draw;
}
