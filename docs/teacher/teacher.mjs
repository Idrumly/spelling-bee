import {installDifficulty} from './difficulty.mjs?memory=1';
import {installStickers} from './stickers.mjs?alias=1';
import {spelling} from '../spelling-case.mjs';
import {installPlaytest} from './playtest.mjs';
const endpoint='https://planet-ten-pilot-794673031121.northamerica-northeast2.run.app/teacher';
const $=id=>document.getElementById(id);
const report=t=>$('status').textContent=t;
const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const copied=new Set();
let file,roster,bee,words,dirty=false,labelsChanged=false;
const record=b=>file.bees.find(r=>r.id===b.id);
const validLabel=s=>typeof s==='string'&&s.length<=10&&/^\p{L}[\p{L}\p{M} '’-]*$/u.test(s);
const folded=s=>(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const discard=()=>!dirty||confirm('Discard unpublished spelling changes?');
async function api(action,data={}){
 const r=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
  signal:AbortSignal.timeout(30000),body:JSON.stringify({token:file.token,route:action,data})});
 const response=await r.json();
 if(!response.ok)throw Error(response.error);
 return response.data;
}
function rows(){
 const q=$('search').value.trim().toLowerCase(),mode=$('view').value;
 const label=b=>record(b)?.label||'';
 const bees=roster.bees;
 $('stats').textContent=[bees.filter(label).length+' assigned',bees.filter(b=>!label(b)).length+' unlabelled',
  roster.bank.length+' published words'].join('   ·   ');
 const list=$('rows');list.replaceChildren();
 for(const b of [...bees].sort((a,b)=>(label(a)||'ZZZ').localeCompare(label(b)||'ZZZ')||a.name.localeCompare(b.name))){
  const title=(label(b)?'5F ('+label(b)+') · ':'')+b.name+(b.alias?' · '+b.alias:'');
  if(!title.toLowerCase().includes(q)||(mode==='assigned'&&!label(b))||(mode==='spare'&&label(b))||(mode==='started'&&b.first))continue;
  const button=node('button',title);
  button.setAttribute('aria-pressed',String(b===bee));
  button.append(node('span',(b.first?'Not started':b.seeds+' seeds')+' · '+b.words.length+' personal'+(copied.has(b.id)?' · Copied':'')));
  button.onclick=()=>{if(b!==bee&&discard()){select(b);report('')}};
  list.append(button);
 }
 if(!list.childElementCount)list.append(node('p','No matches. Try All bees or clear the search.'));
}
function chips(){
 $('chips').replaceChildren(...words.map(w=>{
  const button=node('button',spelling(w)+' ×');button.type='button';button.setAttribute('aria-label','Remove '+spelling(w));
  button.onclick=()=>{words=words.filter(item=>item!==w);dirty=true;chips()};
  return button;
 }));
}
function select(b){
 bee=b;dirty=false;words=[...b.words];chips();
 const rec=record(b);
 showAlias(b);$('name').textContent=b.name;$('label').value=rec?.label||'';
 $('show').disabled=$('copy').disabled=$('set').disabled=!rec;
 $('show').textContent='Show bee code';$('manual').hidden=$('code').hidden=true;
 $('code').textContent=$('manual').value=$('paste').value=$('word').value=$('warning').textContent='';
 $('level').value=b.preset;$('auto').checked=b.automatic;
 $('timing').textContent=b.first?'Updates the starting ten. Hive stays first. Extra words carry over.':'Updates the next garden. The current ten stay in place.';
 const stats=[
  ['Progress',b.seeds+' seeds · '+b.completed+' mastered · '+b.tests+' completed tests'],
  ['First-attempt accuracy',b.accuracy==null?'No first score yet':b.accuracy+'%'],
  ['Current garden',b.current+' · '+(b.round.map(spelling).join(', ')||'Waiting for first visit')],
  ['Next difficulty',b.next+' · '+b.reason],
  ['Level changes',b.changes.join(' → ')||'None yet'],
  ['Missed on tests',b.missed.map(v=>v.replace(/^(.+?)(?= ×|$)/,w=>spelling(w))).join(', ')||'None'],
  ['Personal words mastered',b.learned.map(spelling).join(', ')||'None'],
  ['Personal words still to master',b.words.filter(w=>!b.learned.includes(w)).map(spelling).join(', ')||'None']];
 $('progress').replaceChildren(...stats.flatMap(([k,v])=>[node('strong',k),node('p',v)]));
 rows();
}
async function refresh(){
 if(!discard())return;
 $('desk').inert=$('key').disabled=true;report('Loading your class…');
 try{
  const data=await api('roster');
  if(!data.bees.length||!file.bees.every(r=>data.bees.some(b=>b.id===r.id&&b.name.endsWith(r.surname))))throw Error('The class file and live roster do not match.');
  roster=data;refreshDifficulty();$('title').textContent=data.label;
  $('bank').replaceChildren(...data.bank.map(w=>new Option(spelling(w),spelling(w))));
  select(data.bees.find(b=>b.id===bee?.id)||data.bees.find(b=>record(b)?.label)||data.bees[0]);
  $('gate').hidden=true;$('desk').hidden=$('close').hidden=false;report('');
 }catch(e){report('Could not load the class. '+e.message)}
 finally{$('desk').inert=$('key').disabled=false}
}
$('key').onchange=async()=>{
 const chosen=$('key').files[0];if(!chosen)return;
 $('key').value='';
 try{
  const f=JSON.parse(await chosen.text());
  if(f.format!=='planet-ten-teacher-v1'||!/^[a-f0-9]{64}$/.test(f.token)||!f.bees?.length||
   !f.bees.every(b=>/^[a-z0-9]{8,}$/.test(b.code)&&(!b.label||validLabel(b.label))))throw Error();
  file=f;await refresh();
 }catch{report('Choose your private teacher JSON file.')}
};
$('close').onclick=()=>location.reload();
window.addEventListener('beforeunload',e=>{if(dirty||labelsChanged){e.preventDefault();e.returnValue=true}});
$('refresh').onclick=refresh;$('search').oninput=$('view').onchange=rows;
$('set').onclick=()=>{
 const label=$('label').value.trim().normalize('NFC');
 if(label&&(!validLabel(label)||file.bees.some(b=>b.id!==bee.id&&b.label?.toLowerCase()===label.toLowerCase())))return report('Choose a unique private label up to 10 characters long.');
 if(label&&roster.bees.some(b=>b.alias&&folded(b.alias)===folded(label)))return report('That matches a public alias. Choose a different private label.');
 $('label').value=label;record(bee).label=label;labelsChanged=true;drawPlaytest();drawStickers();
 $('view').value='all';$('search').value='';rows();$('download').click();
};
function showAlias(b){
 const supported=typeof b.alias==='string';
 $('alias').value=b.alias||'';
 $('alias').placeholder=b.defaultName||b.name;
 $('alias').disabled=$('save-alias').disabled=!supported;
 $('reset-alias').disabled=!b.alias;
 $('local').textContent=supported?'Shown in game as '+(b.alias||b.defaultName)+'. Your link and progress stay the same.':'Alias editing requires the updated game server.';
}
async function saveAlias(alias){
 const selected=bee;
 if(alias){
  if(!/^[A-Za-z][A-Za-z0-9]{2,19}$/.test(alias))return report('Use 3–20 letters or digits, starting with a letter.');
  if(file.bees.some(b=>[b.label,b.code].some(v=>folded(v)===folded(alias)))||folded($('label').value)===folded(alias))
   return report('Choose an alias different from private labels and access codes.');
  if(roster.bees.some(b=>b.id!==selected.id&&[b.alias,b.defaultName,b.name].some(v=>folded(v)===folded(alias))))return report('That alias is already in use or reserved by a bee.');
 }
 if(!confirm('Show “'+(alias||selected.defaultName)+'” to the class in the Hive Herald?'))return;
 $('desk').inert=true;
 try{
  const updated=await api('alias',{id:selected.id,version:selected.version,alias});
  Object.assign(selected,updated);showAlias(selected);rows();drawStickers();drawPlaytest();
  report('Public name saved. Future announcements will use '+(updated.alias||updated.defaultName)+'.');
 }catch(e){report('Alias save unconfirmed. '+e.message)}
 finally{$('desk').inert=false}
}
$('save-alias').onclick=()=>{const value=$('alias').value.trim();if(value)saveAlias(value);else report('Enter an alias or choose Use bee name.')};
$('reset-alias').onclick=()=>saveAlias('');
$('download').onclick=()=>{
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/json'}));
 link.download='5F-teacher-key-'+Date.now()+'.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);labelsChanged=false;
 report('Download requested. Open '+link.download+' next time. If missing, click Save private class file.');
};
$('show').onclick=()=>{
 $('code').hidden=!$('code').hidden;$('code').textContent=$('code').hidden?'':record(bee).code;
 $('show').textContent=$('code').hidden?'Show bee code':'Hide bee code';
};
$('copy').onclick=async()=>{
 const selected=bee,{code,label}=record(bee);
 if(!label)return report('Set a private label before copying an invitation.');
 const msg=['Your Planet Ten adventure','Open your private game link below.',
  new URL('../play.html#code='+encodeURIComponent(code),location.href).href,'',
  'If the game asks for your bee code, enter',code,'','Keep this link and code private. Use them again to continue your adventure.'].join('\n');
 try{await navigator.clipboard.writeText(msg);copied.add(selected.id);rows();report('Copied the invitation for 5F ('+label+').')}
 catch{if(selected!==bee)return;const box=$('manual');box.hidden=false;box.value=msg;box.select();report('Copy the selected invitation manually.')}
};
for(const id of ['editTab','progressTab'])$(id).onclick=()=>{
 $('plan').hidden=id!=='editTab';$('progress').hidden=id==='editTab';
 for(const tab of ['editTab','progressTab'])$(tab).setAttribute('aria-pressed',String(tab===id));
};
$('plan').oninput=()=>dirty=true;
function add(){
 const missing=[];
 const items=[$('word').value,$('paste').value].join(',').split(/[,;\n]+/).map(w=>w.trim()).filter(Boolean);
 for(const item of items){
  const word=roster.bank.find(w=>w.toLowerCase()===item.toLowerCase());
  if(!word)missing.push(item);
  else if(!words.includes(word)){words.push(word);dirty=true}
 }
 $('word').value='';$('paste').value=missing.join(', ');chips();
 $('warning').textContent=missing.length?'Unpublished words remain above. Remove them before publishing.':words.length>50?'Choose up to 50 words.':'';
 return !$('warning').textContent;
}
$('add').onclick=add;
$('word').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}};
$('plan').onsubmit=async e=>{
 e.preventDefault();if(!add())return;
 $('desk').inert=true;report('Publishing…');
 try{
  const b=await api('personalize',{id:bee.id,version:bee.version,preset:$('level').value,automatic:$('auto').checked,words});
  Object.assign(bee,b);select(bee);
  report(b.name+(b.first?' · Starting ten updated. Reopen any waiting game tab.':' · Changes saved for the next garden.'));
 }catch(e){report('Publish unconfirmed. '+e.message)}
 finally{$('desk').inert=false}
};

const drawPlaytest=installPlaytest({api,label:b=>{
 const initials=record(b)?.label;
 return (initials?'('+initials+') · ':'')+(roster.bees.find(r=>r.id===b.id)?.alias||roster.bees.find(r=>r.id===b.id)?.name||b.id);
}});

const drawStickers=installStickers({api,label:id=>record({id})?.label,roster:()=>roster});

const refreshDifficulty=installDifficulty(api,$('stickers'));
