import {clueKeys} from './seed-tutorial-state.mjs';
import {emptyStudy,finishPetal,recallAttempt,normalizeAnswer,studied,ready} from './flower-study.mjs';
export const firstWordStages=['first-word-ready','first-word','opening-complete'];
export const inFirstWord=stage=>firstWordStages.includes(stage);
export const freshFirstWord=()=>({phase:'clues',study:emptyStudy(),owned:false,attempt:''});
export function restoreFirstWord(raw){const s=freshFirstWord();if(!raw)return s;s.study.listened=clueKeys.filter(k=>Array.isArray(raw.study?.listened)&&raw.study.listened.includes(k));s.study.shown=raw.study?.shown===true&&studied(s.study,clueKeys);s.study.streak=s.study.shown&&Number.isInteger(raw.study?.streak)?Math.max(0,Math.min(3,raw.study.streak)):0;s.study.attempted=s.study.streak>0;s.attempt=typeof raw.attempt==='string'?raw.attempt.slice(0,40):'';s.owned=raw.owned===true&&ready(s.study)&&studied(s.study,clueKeys);s.phase=s.owned?'done':ready(s.study)?'collect':s.study.shown?'show':'clues';return s;}
export function firstWordAction(s,a){
 if(s.owned)return s;
 if(a.type==='clue'&&s.phase==='clues'&&clueKeys.includes(a.key))return {...s,study:finishPetal(s.study,a.key)};
 if(a.type==='learn'&&s.phase==='clues'&&studied(s.study,clueKeys))return {...s,phase:'show',study:{...s.study,shown:true}};
 if(a.type==='hide'&&s.phase==='show')return {...s,phase:'recall'};
 if(a.type==='answer'&&s.phase==='recall'&&String(a.answer).trim()){const study=recallAttempt(s.study,normalizeAnswer(a.answer)==='hive');return {...s,study,attempt:String(a.answer).slice(0,40),phase:ready(study)?'collect':'show'};}
 if(a.type==='collect'&&s.phase==='collect'&&ready(s.study)&&studied(s.study,clueKeys))return {...s,owned:true,phase:'done',study:{...s.study,settled:true}};
 return s;
}
// Use the established tutorial save channel; the server grants hive once only.
export function firstWordSave(s){return {cue:s.owned?'explore':s.phase==='collect'?'seed-earned':s.phase==='recall'?'practice-prompt':s.phase==='show'?'ritual':'seed-explanation',phase:s.owned?'done':s.phase,listened:clueKeys.filter(k=>s.study.listened.includes(k)),streak:s.study.streak,owned:s.owned,completed:s.owned,attempt:s.attempt};}
export function fromTutorialSave(raw){return restoreFirstWord({owned:raw?.owned,study:{listened:raw?.listened,streak:raw?.streak,shown:['show','recall','collect','done'].includes(raw?.phase)||raw?.streak>0},attempt:raw?.attempt});}
