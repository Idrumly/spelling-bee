import {speciesSlugs,speciesNames,speciesForRound} from './plant-catalog.mjs';
import {coloursForGardens,flowerColours,colouredName} from './flower-colours.mjs';

// Reconstruct the flowers actually assigned to saved gardens, not a new roll.
export function flowerCollection(gardens=[],owned=[],sizes=[]){
 const key=w=>String(w).normalize('NFKC').replace(/^sd2:/,'').trim().toLowerCase();
 const seeds=new Set(owned.map(key));
 const entries=speciesSlugs.map((slug,index)=>({slug,index,name:speciesNames[index],words:[],colours:[]}));
 const palettes=coloursForGardens(gardens,sizes);
 for(const [r,round] of gardens.entries()){
  const species=speciesForRound(round,sizes[r]);
  round.forEach((word,i)=>{const name=key(word),entry=entries[species[i]];if(entry&&seeds.has(name)){if(!entry.words.includes(name))entry.words.push(name);const colour=palettes[r][i];if(!entry.colours.includes(colour))entry.colours.push(colour);}});
 }
 return entries;
}

// Each species has one slot per palette, including its original bloom.
export function journalScore(entries){
 const species=new Set(),variants=new Set();
 for(const entry of entries){
  if(!entry.words.length||!speciesSlugs.includes(entry.slug))continue;
  species.add(entry.slug);
  for(const {id} of flowerColours){
   if(entry.colours?.includes(id))variants.add(entry.slug+'/'+id);
  }
 }
 return {species:species.size,totalSpecies:speciesSlugs.length,variants:variants.size,totalVariants:speciesSlugs.length*flowerColours.length};
}

export function matchesJournalFilter(entry,filter){
 if(filter==='missing')return !entry.words.length;
 if(filter==='collected')return entry.words.length>0;
 if(filter==='colours')return entry.words.length>0&&flowerColours.some(p=>!entry.colours?.includes(p.id));
 return true;
}

export function renderFlowerJournal(host,entries,{filter='all',current=[],size}={}){
 const here=new Set(speciesForRound(current,size));
 host.replaceChildren();
 for(const entry of entries){
  const earned=entry.words.length>0;
  if(!matchesJournalFilter(entry,filter))continue;
  const card=document.createElement('article');card.className='flower-entry'+(earned?' earned':' unknown');
  const image=document.createElement('img');image.src='/spelling-bee/assets/plants/'+entry.slug+'.png';image.alt='';image.loading='lazy';image.width=210;image.height=235;
  const displayName=entry.name.replace(/^Lumenfrond$/i,'Lumen Frond');const name=document.createElement('h2');name.textContent=earned?displayName:'Unknown flower';
  const note=document.createElement('p');note.textContent=earned?'Memory seed received':here.has(entry.index)?'Waiting in this garden':'Still to be collected';
  card.append(image,name,note);
  if(earned){
   const swatches=document.createElement('div');swatches.className='flower-colour-swatches';swatches.setAttribute('aria-label','Collected colours of '+entry.name);
   for(const palette of flowerColours){
    const button=document.createElement('button'),owned=entry.colours?.includes(palette.id);button.type='button';button.disabled=!owned;button.textContent=owned?palette.name:'?';button.title=owned?palette.name+' collected':palette.name+' not yet collected';button.setAttribute('aria-label',button.title);button.style.setProperty('--swatch',palette.hex);
    button.onclick=()=>{name.textContent=colouredName(displayName,palette.id);for(const b of swatches.children)b.setAttribute('aria-pressed',String(b===button));image.dataset.colour=palette.id;import('./flower-colour-image.mjs').then(({colouredFlowerImage})=>colouredFlowerImage('/spelling-bee/assets/plants/'+entry.slug+'.png',palette.id)).then(src=>{if(image.dataset.colour===palette.id)image.src=src;}).catch(()=>{});};
    swatches.append(button);
   }
   card.append(swatches);const first=[...swatches.children].find(b=>!b.disabled);first?.click();
   const words=document.createElement('p');words.className='flower-words';words.textContent=entry.words.join(' · ');card.append(words);
  }
  host.append(card);
 }
 if(!host.childElementCount){const empty=document.createElement('p');empty.textContent=filter==='colours'?'No missing colours for the flowers you’ve collected.':filter==='missing'?'Every Moonbloom flower is in your journal!':'Earn a memory seed to reveal your first flower.';host.append(empty);}
}
