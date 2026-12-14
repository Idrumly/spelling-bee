import {inFirstWord} from './tutorial-first-word-state.mjs';
import {inRuneSection} from './tutorial-runes.mjs';
import {habitats} from './garden-exploration.mjs';
export const shedPlace={x:7,z:42};
export const cloverByShed={x:shedPlace.x,z:shedPlace.z-5};
export const collectorScript=[
 ['shed-look','hero','Well, I think Elder Clover’s shed needs some tending! This is a bit of a mess. Ok, where should I look?'],
 ['shed-found','hero','Ah, this looks old and has the words Seed Collector on it!'],
 ['shed-batteries','hero','Aha! Perfect. One package of 2 Brand New Double Bees!'],
 ['shed-return-line','hero','Perfect. Now I need to take these back to Elder Clover.'],
 ['collector-check','elder','Do you have the seed collector and the batteries?'],
 ['collector-yes','hero','Yes Elder Clover.'],
 ['collector-forgotten','elder','Oh, drat. The machine has been unused for so long, the runes have forgotten what they do. You will have to reload them.'],
 ['collector-how','hero','How do I do that?'],
 ['collector-stones','elder','Around the garden are the giant guardian stones. These monoliths can recharge the seed collector and they can also explain how using them can help you with your spelling contest. Go and find all of the symbols. When they are matched up, you will be ready to learn your first word.'],
 ['collector-got-it','hero','Symbols, monoliths, seed collector. Got it.']
].map(([id,speaker,text])=>({id,speaker,text,event:id,after:({'shed-look':'player-finds-collector','shed-return-line':'player-returns-to-clover','collector-yes':'player-powers-collector','collector-got-it':'player-finds-runes'})[id]||'audio-ended'}));
export const collectorNext={'shed-look':'shed-search','shed-found':'shed-batteries','shed-batteries':'shed-return-line','shed-return-line':'return-collector','collector-check':'collector-yes','collector-yes':'power-collector','collector-forgotten':'collector-how','collector-how':'collector-stones','collector-stones':'collector-got-it','collector-got-it':'runes-next'};
export const collectorStages=['shed-next','shed-look','shed-search','shed-found','shed-batteries','shed-return-line','return-collector','collector-check','collector-yes','power-collector','collector-forgotten','collector-how','collector-stones','collector-got-it','runes-next'];
export const hasCollector=stage=>(inRuneSection(stage)||inFirstWord(stage))||collectorStages.indexOf(stage)>=collectorStages.indexOf('shed-found');
export const collectorPowered=stage=>(inRuneSection(stage)||inFirstWord(stage))||collectorStages.indexOf(stage)>=collectorStages.indexOf('collector-forgotten');
export const nearShed=p=>Math.hypot(p.x-shedPlace.x,p.z-shedPlace.z)<5.3;
export const nearLumen=p=>Math.hypot(p.x-habitats[0].x,p.z-habitats[0].z)<6;
export function collectorAction(stage,action,p){
 if(stage==='shed-next'&&action==='arrive'&&nearShed(p))return 'shed-look';
 if(stage==='shed-search'&&action==='take'&&nearShed(p))return 'shed-found';
 if(stage==='return-collector'&&action==='clover'&&nearLumen(p))return 'collector-check';
 if(stage==='power-collector'&&action==='power'&&nearLumen(p))return 'collector-forgotten';
 return null;
}
// The front is open. Keep players outside the timber sides and workbench.
export function shedWalkable(x,z){return !((z>40.1&&z<44.3&&(Math.abs(x-4)<.55||Math.abs(x-10)<.55))||(x>3.5&&x<10.5&&z>41.3&&z<44.6));}
