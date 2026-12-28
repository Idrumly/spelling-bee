import {initialWordLevels} from './word-level-catalog.mjs';
export const presets={'very-low':-2,low:-1,'grade-level':0,challenge:1};
export const defaultPath={enabled:false,classGrade:5,preset:'grade-level',currentGrade:5,stage:'confidence',automatic:false,maxGrade:6};
// Stable start for the class playtest; reading a default must not reset its evidence window.
export const studentDefaultPath={...defaultPath,enabled:true,automatic:true,adaptiveSince:1796706449430};
export class LearningError extends Error{}
const fail=message=>{throw new LearningError(message);};
const grade=n=>Number.isInteger(n)&&n>=1&&n<=12;
export function validatePath(p){
 if(!p||typeof p.enabled!=='boolean'||!grade(p.classGrade)||!grade(p.currentGrade)||!Object.hasOwn(presets,p.preset)||!['confidence','growing','challenge'].includes(p.stage))fail('Choose a classroom grade, spelling level (1–12), and learning stage.');
 if(p.automatic!==undefined&&typeof p.automatic!=='boolean')fail('Choose whether automatic challenge is enabled.');
 const maxGrade=p.maxGrade??Math.min(12,p.currentGrade+1);
 if(!grade(maxGrade)||p.automatic&&maxGrade<p.currentGrade)fail('The automatic ceiling must be at least the starting spelling level.');
 return {enabled:p.enabled,classGrade:p.classGrade,preset:p.preset,currentGrade:p.currentGrade,stage:p.stage,automatic:p.automatic??false,maxGrade};
}
export function validateLevel(p){
 if(!p||!grade(p.minGrade)||!grade(p.maxGrade)||p.maxGrade<p.minGrade||!Array.isArray(p.features)||p.features.length<1||p.features.length>12||p.features.some(f=>typeof f!=='string'||!f.trim()||f.length>90)||typeof p.focus!=='string'||!p.focus.trim()||p.focus.length>700||!['everyday','school','specialist'].includes(p.familiarity)||!['low','medium','high'].includes(p.confidence))fail('Check the grade band, spelling features, teaching focus, familiarity, and certainty.');
 return {minGrade:p.minGrade,maxGrade:p.maxGrade,features:p.features.map(f=>f.trim()),focus:p.focus.trim(),familiarity:p.familiarity,confidence:p.confidence};
}
export function suggestedLevel(word){
 const known=initialWordLevels[word.toLowerCase()];
 if(known)return {profile:structuredClone(known),source:'AI starting estimate · December 2026'};
 // Explicitly a rough local estimate, not a hidden AI call or a standardized grade.
 const long=word.length>9,ending=/(tion|sion|ous|ology|ologist)$/i.test(word),g=ending?5:long?4:word.length>5?3:2;
 return {profile:{minGrade:g,maxGrade:Math.min(12,g+2),features:['Needs spelling-pattern review'],focus:'Provisional length/ending estimate only. Check the pronunciation, meaning, patterns and word parts before approving.',familiarity:'school',confidence:'low'},source:'Local rule-based estimate'};
}
// Stable tie-breaking makes teacher previews reproducible without saving an active garden.
function rank(text){let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
export function planLeveledGarden({words,path,needs=[],assigned=[],learned=[],count=10,firstWord=null,seed=''}){
 path=validatePath(path);if(!Number.isInteger(count)||count<1||count>30)fail('Invalid garden size.');
 const used=new Set(learned),priority=new Map(needs.map(n=>[n.key,n])),assignedSet=new Set(assigned),all=new Map(words.map(w=>[w.key,w]));
 const ready=words.filter(w=>!used.has(w.key)&&w.playable&&w.levelApproved&&w.profile);
 const selected=[],warnings=[];
 const targets=path.stage==='confidence'?{accessible:Math.round(count*.7),current:count-Math.round(count*.7),stretch:0}:path.stage==='challenge'?{accessible:Math.round(count*.2),current:count-Math.round(count*.2)-Math.round(count*.3),stretch:Math.round(count*.3)}:{accessible:Math.round(count*.4),current:count-Math.round(count*.4)-Math.max(1,Math.round(count*.1)),stretch:Math.max(1,Math.round(count*.1))};
 // Upper end is deliberately conservative: broad, uncertain bands do not become easy words.
 const band=w=>w.profile.maxGrade<=Math.max(2,path.currentGrade)?'accessible':w.profile.maxGrade<=path.currentGrade+1?'current':w.profile.maxGrade<=path.currentGrade+2?'stretch':'later';
 const compare=(a,b)=>{
  const pa=priority.get(a.key),pb=priority.get(b.key);
  return Number(!!pb)-Number(!!pa)||(pb?.occurrences||0)-(pa?.occurrences||0)||Number(assignedSet.has(b.key))-Number(assignedSet.has(a.key))||rank(seed+a.key)-rank(seed+b.key)||a.key.localeCompare(b.key);
 };
 function add(w,reason){if(used.has(w.key))return;used.add(w.key);selected.push({key:w.key,word:w.word,band:band(w),reason,profile:w.profile});}
 if(firstWord&&!used.has(firstWord)){
  const intro=all.get(firstWord);
  if(!intro?.playable)warnings.push('The introductory hive word needs approved clues and recordings.');
  else add({...intro,profile:intro.profile||suggestedLevel(intro.word).profile},'Fixed first tutorial word');
 }
 // Daily-writing assignments are teacher decisions, not difficulty suggestions.
 const personal=[...new Map(needs.filter(n=>!used.has(n.key)).map(n=>[n.key,n])).values()].sort((a,b)=>Number(!!b.includeNext)-Number(!!a.includeNext)||(b.occurrences||0)-(a.occurrences||0)||rank(seed+a.key)-rank(seed+b.key));
 for(const n of personal){if(selected.length>=count)break;const w=all.get(n.key);if(!w?.playable)continue;add({...w,profile:w.profile||suggestedLevel(w.word).profile},n.includeNext?'Teacher chose Include next':'From daily writing · '+(n.occurrences||1)+' occurrence'+((n.occurrences||1)===1?'':'s'));}
 const pickedBand=b=>selected.filter(w=>w.band===b).length;
 for(const b of ['accessible','current','stretch']){
  let remaining=Math.max(0,targets[b]-pickedBand(b));
  const candidates=ready.filter(w=>!used.has(w.key)&&band(w)===b).sort(compare);
  for(const w of candidates){if(!remaining||selected.length>=count)break;const n=priority.get(w.key);add(w,n?'From daily writing · '+n.occurrences+' occurrence'+(n.occurrences===1?'':'s'):assignedSet.has(w.key)?'From the student’s assigned words':'Suitable word from the shared bank');remaining--;}
 }
 // Fill a shortage only with accessible words, never by silently increasing challenge.
 for(const w of ready.filter(w=>!used.has(w.key)&&band(w)==='accessible').sort(compare)){if(selected.length>=count)break;add(w,'Accessible replacement for an unfilled slot');}
 if(selected.length<count)warnings.push('Prepare '+(count-selected.length)+' more suitable, approved and recorded words. Harder words have not been substituted.');
 const later=needs.filter(n=>!selected.some(w=>w.key===n.key)).map(n=>({key:n.key,word:all.get(n.key)?.word||n.key,reason:learned.includes(n.key)?'Seed already owned; use review practice':!all.get(n.key)?.playable?'Clues or recordings need preparation':'Queued for the next available garden slot'}));
 return {words:selected,keys:selected.map(w=>w.key),targets,counts:Object.fromEntries(['accessible','current','stretch','later'].map(b=>[b,pickedBand(b)])),warnings,queued:later,ready:selected.length===count&&warnings.length===0};
}
