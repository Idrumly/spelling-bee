import {speciesNames} from '../plant-catalog.mjs';
import {flowerColours} from '../flower-colours.mjs';

export function stickerRows({journals,issued},all=false){
 const prior=new Set(issued),rows=[],mark=[],counts=new Map();
 for(const {id,flowers} of journals){
  const earned=new Set(flowers),stickers=[],colours=[];
  speciesNames.forEach((name,i)=>{
   if(!i)name='Lumen Frond';
   const ids=flowerColours.map(c=>i+'-'+c.id);
   const fresh=ids.filter(f=>earned.has(f)&&(all||!prior.has(id+'|'+f)));
   if(!fresh.length)return;
   mark.push(...fresh.map(f=>id+'|'+f));
   if(all||!ids.some(f=>prior.has(id+'|'+f))){
    stickers.push(name);
    counts.set(name,(counts.get(name)||0)+1);
   }
   const shades=flowerColours.filter(c=>c.id!=='original'&&fresh.includes(i+'-'+c.id));
   if(shades.length)colours.push(name+' ('+shades.map(c=>c.name).join(', ')+')');
  });
  if(stickers.length||colours.length)rows.push({id,stickers,colours});
 }
 return {rows,counts,mark};
}

export function installStickers({api,label,roster}){
 const el=id=>document.getElementById(id);
 const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
 const host=el('handout'),status=el('flower-status');
 let data,all=false,busy=false,mark=[],stamp;
 function draw(){
  host.replaceChildren();
  for(const id of ['pending','everything','reload-flowers'])el(id).disabled=busy;
  el('pending').setAttribute('aria-pressed',String(!all));
  el('everything').setAttribute('aria-pressed',String(all));
  el('issue').hidden=all;
  el('issue').disabled=el('print-flowers').disabled=true;
  if(!data||busy)return;
  const missing=data.journals.filter(b=>!label(b.id)&&b.flowers.length);
  el('skip-label').hidden=!missing.length||all;
  const omit=!all&&el('skip-unlabelled').checked;
  const report=stickerRows(omit?{...data,journals:data.journals.filter(b=>label(b.id))}:data,all);
  mark=report.mark;
  const {rows,counts}=report;
  if(!rows.length){
   status.textContent=omit&&missing.length?'No pending stickers for labelled bees.':all?'No flowers earned yet.':'All caught up. Refresh after the next discoveries.';
   return;
  }
  status.textContent=missing.length?missing.length+' earned journals without a private label. Check your latest class file.':'';
  const name=id=>roster().bees.find(b=>b.id===id)?.alias||roster().bees.find(b=>b.id===id)?.name||id;
  rows.sort((a,b)=>(label(a.id)||'ZZZ').localeCompare(label(b.id)||'ZZZ')||name(a.id).localeCompare(name(b.id)));
  const total=rows.reduce((n,r)=>n+r.stickers.length,0);
  host.append(node('h2',roster().label+' / '+(all?'All earned':'New handouts')),
   node('strong',total+' stickers for the class | '+rows.length+' bees | '+stamp));
  if(total)host.append(node('p','Prepare: '+[...counts].sort(([a],[b])=>a.localeCompare(b)).map(([n,k])=>n+' x '+n).join('  /  ')));
  const table=node('table',''),head=table.createTHead().insertRow(),body=table.createTBody();
  for(const title of ['Code / Bee','Flower stickers','Colour checkboxes'])head.append(node('th',title));
  for(const r of rows){
   const line=body.insertRow();
   line.append(node('th','('+(label(r.id)||'No label')+') '+name(r.id)),node('td',r.stickers.join(', ')||'-'),node('td',r.colours.join(', ')||'-'));
  }
  host.append(table);
  el('issue').disabled=all;
  el('print-flowers').disabled=false;
 }
 async function load(payload={}){
  if(busy)return;
  busy=true;draw();status.textContent=payload.mark?'Saving handout...':'Checking journals...';
  try{
   data=await api('stickers',payload);
   stamp=new Date().toLocaleString();
  }catch(e){data=null;status.textContent='Refresh flowers to check the list. '+e.message}
  finally{busy=false;draw()}
 }
 el('stickers').ontoggle=()=>{if(el('stickers').open)load()};
 el('reload-flowers').onclick=()=>load();
 el('skip-unlabelled').onchange=draw;
 el('pending').onclick=()=>{all=false;draw()};
 el('everything').onclick=()=>{all=true;draw()};
 el('print-flowers').onclick=()=>window.print();
 el('issue').onclick=()=>{
  if(!all&&mark.length&&confirm('Mark every sticker and colour on this list handed out? They will still appear under All earned.'))load({mark});
 };
 return draw;
}
