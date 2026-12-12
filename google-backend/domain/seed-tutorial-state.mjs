// Pure tutorial rules. Audio completion and UI intent enter through explicit actions.
export const clueKeys=['human','sentence','partOfSpeech','definition','wordHistory'];
export function freshTutorial(owned=false){return {cue:'arrival',phase:'dialogue',listened:[],streak:0,owned,completed:false,attempt:''};}
export function restoreTutorial(raw,rows){const s=freshTutorial(raw?.owned===true);if(!raw||!rows.some(r=>r.id===raw.cue))return s;const phases=['dialogue','approach','clues','show','recall','collect','done'];if(!phases.includes(raw.phase))return s;return {...s,cue:raw.cue,phase:raw.phase,listened:clueKeys.filter(k=>raw.listened?.includes(k)),streak:Number.isInteger(raw.streak)?Math.max(0,Math.min(3,raw.streak)):0,completed:raw.completed===true,attempt:typeof raw.attempt==='string'?raw.attempt.slice(0,40):''};}
export function transition(s,a,rows){
 const go=id=>({...s,cue:id,phase:'dialogue'}),next=()=>go(rows[rows.findIndex(r=>r.id===s.cue)+1]?.id||'explore');
 if(a.type==='restart')return freshTutorial(s.owned);
 if(a.type==='dialogue-ended'&&s.phase==='dialogue'){
  const gate=rows.find(r=>r.id===s.cue)?.after;
  const phases={'player-approaches-flower':'approach','player-completes-all-clues':'clues','player-starts-practice':'show','player-submits-spelling':'recall','player-practises-again':'show','player-retries':'show','player-collects-seed':'collect','player-explores':'done'};
  if(phases[gate])return {...s,phase:phases[gate],completed:gate==='player-explores'||s.completed};
  return next();
 }
 if(a.type==='approach'&&s.phase==='approach')return next();
 if(a.type==='clue-ended'&&s.phase==='clues'&&clueKeys.includes(a.key))return {...s,listened:[...new Set([...s.listened,a.key])]};
 if(a.type==='finish-clues'&&s.phase==='clues'&&clueKeys.every(k=>s.listened.includes(k)))return next();
 if(a.type==='hide'&&s.phase==='show')return go('practice-prompt');
 if(a.type==='answer'&&s.phase==='recall'&&String(a.answer).trim()){
  const correct=String(a.answer).trim().toLowerCase()==='hive';const streak=correct?s.streak+1:0;
  return {...s,streak,attempt:String(a.answer).slice(0,40),phase:'dialogue',cue:correct?(streak>=3?'seed-earned':streak===2?'second-success':'first-success'):'retry'};
 }
 if(a.type==='collect'&&s.phase==='collect'&&s.streak===3&&clueKeys.every(k=>s.listened.includes(k)))return {...next(),owned:true};
 return s;
}
// Ownership survives replay; the current visit still demonstrates seed formation.
export function tutorialSeedPresentation(state){
 const collected=state.owned&&(['thanks','competition','no-farming','missing-bees','firebee-history','explore'].includes(state.cue)||state.phase==='done');
 const progress=clueKeys.filter(k=>state.listened.includes(k)).length/clueKeys.length;
 const ready=state.phase==='collect';
 return {progress,collected,ready,label:collected?'Seed safe in your pouch':ready?'Memory seed ready!':progress===1?'Seed formed — practise to earn it':progress>0?`${Math.round(progress*5)} / 5 memories gathered`:'Listen to gather wisdom'};
}
