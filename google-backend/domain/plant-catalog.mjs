// Shared by garden, illustrated fallback and server-side hall questions.
export const speciesSlugs=['lumenfrond','lanternwhorl','cloud-egret','ember-chalice','cradle-moon','jade-chimes','orbit-weaver','star-sail','ghost-lantern','spiral-sprite','veilwhisk','cobracurl','embermaw','halosprig','pincushion-puff','starbell','cindercone','velvet-slipper','torchruff','mooncascade','heartchime','dewglimmer','snapwink','crowncup','ripplecrest','frostlace','cometclaw','ambercoil','inkparasol','sunwheel','hareheart','pearltide'];
export const speciesNames=['Lumenfrond','Lanternwhorl','Cloud Egret','Ember Chalice','Cradle Moon','Jade Chimes','Orbit Weaver','Star Sail','Ghost Lantern','Spiral Sprite','Veilwhisk','Cobracurl','Embermaw','Halosprig','Pincushion Puff','Starbell','Cindercone','Velvet Slipper','Torchruff','Mooncascade','Heartchime','Dewglimmer','Snapwink','Crowncup','Ripplecrest','Frostlace','Cometclaw','Ambercoil','Inkparasol','Sunwheel','Hareheart','Pearltide'];
export const newPlantDetails={
 10:{color:'#523152',edge:'#75d8c7',count:6,height:1.1,adultHeight:3.3,faceHeight:4.7},
 11:{color:'#749d39',edge:'#dfc875',count:5,height:1.2,adultHeight:4,faceHeight:5.35,bow:-12},
 12:{color:'#b6514d',edge:'#efd094',count:5,height:.85,adultHeight:2,faceHeight:2.3},
 13:{color:'#9783b5',edge:'#eee3b1',count:5,height:1.1,adultHeight:3.3,faceHeight:4.7},
 14:{color:'#aa6730',edge:'#f5c756',count:7,height:1,adultHeight:2.9,faceHeight:4},
 15:{color:'#9a79c6',edge:'#dcc4ff',count:5,height:1,adultHeight:3.1,faceHeight:4.1},
 16:{color:'#925034',edge:'#edb853',count:7,height:1.1,adultHeight:3.3,faceHeight:4.3},
 17:{color:'#bb5971',edge:'#f3d49b',count:5,height:1,adultHeight:3.4,faceHeight:3.7,bow:4},
 18:{color:'#d76c67',edge:'#ffca88',count:6,height:1.2,adultHeight:3.6,faceHeight:4.8},
 19:{color:'#41bfae',edge:'#bcf1dd',count:5,height:1.1,adultHeight:3.5,faceHeight:4.1,bow:2},
 20:{color:'#c75377',edge:'#ffe6b5',count:4,height:1.1,adultHeight:3.5,faceHeight:4.5,bow:3},
 21:{color:'#9cb23c',edge:'#f99058',count:7,height:1,adultHeight:3,faceHeight:4,bow:7},
 22:{color:'#d3a838',edge:'#da77a2',count:5,height:1.2,adultHeight:3.6,faceHeight:4.5,bow:3},
 23:{color:'#bc7b83',edge:'#f5d6b3',count:7,height:1.1,adultHeight:3.2,faceHeight:4.3,bow:5},
 24:{color:'#a32d66',edge:'#f6a546',count:6,height:1,adultHeight:3.2,faceHeight:3.9,bow:4},
 25:{color:'#dbeaf2',edge:'#a6dded',count:6,height:1.1,adultHeight:3.4,faceHeight:4.5,bow:4},
 26:{color:'#c83432',edge:'#ffcf66',count:5,height:1.2,adultHeight:3.8,faceHeight:5,bow:5},
 27:{color:'#db912d',edge:'#f5c968',count:6,height:1.1,adultHeight:3.3,faceHeight:4.4,bow:4},
 28:{color:'#62374d',edge:'#eee0ba',count:5,height:1.1,adultHeight:3.5,faceHeight:4.3,bow:2},
 29:{color:'#e0a72a',edge:'#dc5932',count:8,height:1,adultHeight:3.2,faceHeight:4.3,bow:5},
 30:{color:'#7667a1',edge:'#ecb578',count:8,height:1,adultHeight:3.7,faceHeight:4.3,bow:3},
 31:{color:'#9148b8',edge:'#ffd9aa',count:15,height:1,adultHeight:3.4,faceHeight:4.5,bow:3}
};
export const normalizeSpecies=n=>Number.isInteger(n)?((n%speciesSlugs.length)+speciesSlugs.length)%speciesSlugs.length:0;
const wordName=w=>String(w).normalize('NFKC').replace(/^sd2:/,'').trim().toLowerCase();
// Stable across reloads and between client words and dictionary keys. No saved
// progression or word choice is changed. Unmarked saves use the original 30-species shuffle.
export function speciesForRound(words=[],size=speciesSlugs.length){
 let seed=2166136261;
 for(const c of words.map(wordName).join('|'))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const pool=Array.from({length:(size===30?30:speciesSlugs.length)-1},(_,i)=>i+1);
 for(let i=pool.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}
 return [0,...pool].slice(0,Math.min(10,words.length));
}
export const defaultGardenSpecies=[0,10,11,12,13,14,1,2,5,9];
export const speciesInRound=(words,index)=>speciesForRound(words)[index]??0;
