import {restoreExploration} from './garden-exploration.mjs';
// Rewards use integer half-Hexes. Each word pays once, for its single seed.
export const petalKeys=['sentence','definition','partOfSpeech','wordHistory','human','show'];
export const normalizeAnswer=value=>String(value).normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
export const emptyStudy=()=>({listened:[],shown:false,attempted:false,settled:false,streak:0});
export const prize=study=>2+new Set(study.listened.filter(k=>petalKeys.includes(k))).size;
export const requiredClues=word=>petalKeys.filter(k=>k!=='show'&&(k==='human'||Boolean(word?.[k]||word?.audio?.[k]?.url)));
export const studied=(study,required=petalKeys.filter(k=>k!=='show'))=>required.every(k=>study.listened.includes(k));
export const ready=study=>study.shown&&study.streak===3;
export function finishPetal(study,key){return !petalKeys.includes(key)||key==='show'||study.settled?study:{...study,listened:[...new Set([...study.listened,key])]};}
export function recallAttempt(study,correct){if(!study.shown||study.settled)return study;return {...study,attempted:true,streak:correct?Math.min(3,(study.streak||0)+1):0,listened:[...new Set([...study.listened,'show'])]};}
export function settleStudy(profile,word,answer,now=Date.now(),required){
 const study=profile.studies[word]||emptyStudy();
 if(study.settled||!ready(study)||!studied(study,required)||normalizeAnswer(answer)!==normalizeAnswer(word))return {profile,award:0};
 const award=profile.collection[word]?0:prize(study);return {award,profile:{...profile,balance:profile.balance+award,studies:{...profile.studies,[word]:{...study,settled:true}},collection:{...profile.collection,[word]:profile.collection[word]||{at:now}},lastAward:award}};
}
export function drawGarden(words,size=10,random=Math.random){const pool=[...new Set(words)];for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,size);}
export function tutorialGarden(words,{assigned=[],starter=[]}={},random=Math.random){
 const allowed=new Set(words),hive=words.find(w=>normalizeAnswer(w)==='hive'),chosen=hive?[hive]:[];
 const take=(pool,n)=>chosen.push(...drawGarden(pool.filter(w=>allowed.has(w)&&!chosen.includes(w)),n,random));
 take(assigned,5);take(starter,4);take(starter,10-chosen.length);take(words,10-chosen.length);return chosen;
}
export function newGarden(words,size=10){return {version:2,balance:0,round:drawGarden(words,size),studies:{},collection:{},roundNumber:1};}
export function restoreGarden(raw,words){const p=newGarden(words);if(![1,2].includes(raw?.version))return p;const allowed=new Set(words);const round=Array.isArray(raw.round)?[...new Set(raw.round.filter(w=>allowed.has(w)))].slice(0,10):[];
 p.round=round.length?round:p.round;p.balance=Number.isSafeInteger(raw.balance)&&raw.balance>=0?Math.min(raw.balance,1000000):0;p.roundNumber=Number.isSafeInteger(raw.roundNumber)?Math.max(1,raw.roundNumber):1;
 for(const w of words){const s=raw.studies?.[w];if(s)p.studies[w]={listened:[...new Set((Array.isArray(s.listened)?s.listened:[]).filter(k=>petalKeys.includes(k)))],heard:s.heard===true,shown:s.shown===true,attempted:s.attempted===true,streak:raw.version===2&&Number.isInteger(s.streak)?Math.max(0,Math.min(3,s.streak)):0,settled:s.settled===true};if(raw.collection?.[w])p.collection[w]={at:Number(raw.collection[w].at)||0};}
 p.exploration=restoreExploration(raw.exploration);return p;
}
export function nextGarden(profile,words,size=10){return {...profile,round:drawGarden(words,size),roundNumber:profile.roundNumber+1};}
export function inheritTutorialSeed(profile,tutorial){if(!tutorial?.owned||profile.collection.hive)return profile;return {...profile,collection:{...profile.collection,hive:{at:Date.now()}}};}
