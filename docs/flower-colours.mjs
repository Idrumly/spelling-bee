import {speciesForRound} from './plant-catalog.mjs';
// Keep this version stable: saved gardens and their journal reconstruct these IDs.
export const flowerColours=[
 {id:'original',name:'Original',hex:'#d9b773',rgb:null},
 {id:'blue',name:'Blue',hex:'#65aeed',rgb:[.18,.55,1]},
 {id:'violet',name:'Violet',hex:'#ba84ef',rgb:[.62,.23,1]},
 {id:'rose',name:'Rose',hex:'#ed83af',rgb:[1,.24,.52]},
 {id:'gold',name:'Golden Glow',hex:'#ffd761',rgb:[1,.61,.08],rarity:'ultra-rare'}
];
export const flowerColour=id=>flowerColours.find(v=>v.id===id)||flowerColours[0];
const normalized=w=>String(w).normalize('NFKC').replace(/^sd2:/,'').trim().toLowerCase();
export function colourForWord(word,species=0){
 const name=normalized(word);if(!name||name==='hive')return 'original';
 let hash=2166136261;for(const c of 'petals-v1:'+species+':'+name)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 let rare=2166136261;for(const c of 'gold-v1:'+species+':'+name)rare=Math.imul(rare^c.charCodeAt(0),16777619)>>>0;
 return rare%100===0?'gold':flowerColours[hash%4].id;
}
export const colouredName=(name,id)=>id&&id!=='original'?flowerColour(id).name+' '+name:name;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
// Tint the upper bloom; leave green foliage, dark crevices and highlights intact.
export function recolourPixel(r,g,b,height,id){
 const target=flowerColour(id).rgb;if(!target)return [r,g,b];
 const high=Math.max(r,g,b),low=Math.min(r,g,b);
 const green=smooth(.01,.12,g-Math.max(r,b));
 const amount=smooth(.48,.72,height)*(1-green)*smooth(.035,.18,high)*(1-smooth(.82,1,low))*.88;
 const light=(r*.2126+g*.7152+b*.0722)/Math.max(.1,target[0]*.2126+target[1]*.7152+target[2]*.0722);
 return [r,g,b].map((v,i)=>v+(Math.min(1,target[i]*light)-v)*amount);
}

export function coloursForGardens(rounds,sizes=[]){
 const seen=new Set();
 return rounds.map((round,r)=>{const species=speciesForRound(round,sizes[r]);return round.map((word,i)=>{
  const first=!seen.has(species[i]);seen.add(species[i]);
  return first?'original':colourForWord(word,species[i]);
 });});
}
