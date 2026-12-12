import {restoreExploration,habitats} from './garden-exploration.mjs';
import {requiredClues,ready} from './flower-study.mjs';
// Returning from the lesson changes navigation only, never rewards or seed ownership.
export function tutorialHandoff(profile,tutorial,requested){
 if(!requested||!tutorial?.completed||!tutorial?.owned)return profile;
 const ex=restoreExploration(profile.exploration),index=profile.round.findIndex(w=>w.toLowerCase()==='hive'),home=habitats[0];
 return {...profile,exploration:{...ex,arrivalSeen:true,elderCalled:true,found:[...new Set([...ex.found,...(index>=0?[index]:[])])],position:{x:home.x,z:home.z+4,yaw:0,pitch:0}}};
}
export function studySummary(word,study={},collected=false,found=false){
 if(collected)return {stage:'collected',label:'Seed in pouch · revisit anytime'};
 if(!found)return {stage:'hidden',label:'Still to find'};
 if(ready(study))return {stage:'ready',label:'Seed ready · return to collect it'};
 const needs=requiredClues(word),count=needs.filter(k=>(study.listened||[]).includes(k)).length;
 if(count===needs.length)return {stage:'practice',label:'Practice · '+(study.streak||0)+' / 3 in a row'};
 return {stage:'studying',label:count?'Studying · '+count+' / '+needs.length+' clues remembered':'Found · ready to study'};
}
