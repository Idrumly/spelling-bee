import {chapters} from './lore-catalog.mjs';

const legends=[
 'Beneath the ivy, one arch of the old garden still stands.',
 'Smoke rises through the shattered dome of the Grand Hall.',
 'The guard kept every jar of honey and left the hive hungry.',
 'On FireBee’s scales, a crown outweighs a whole hive.',
 'A card slips beneath a wing while the other bees look away.',
 'Tansy heard whispers in the shadows. Could she trust the challengers?',
 'In the hollow of a tree, a memory seed waits for a bee.',
 'Three hoods bend over a map. One claw points to the garden.',
 'A single seed can bring back the sight of the Hall in its glory.',
 'One old photograph brings back afternoons of study and laughter.',
 'A wave of FireBee’s claw set the spelling gardens ablaze.',
 'FireBee ordered the doors sealed so no bee could study there.',
 'Among the ashes of the garden, one flower opens to the sun.',
 'FireBee may break the stairs. The little bee keeps climbing.',
 'The young bee practises each word her teacher gives her.',
 'With a lantern and a promise to learn, a bee may enter the depths.'
];
const numerals=['I','II','III','IV','V','VI','VII','VIII'];
export function folios(rows){
 const primary=[],extra=[];
 rows.forEach((row,index)=>{
  const entries=row.map(w=>({...w,index,art:index*2+chapters[0].pairs[index].indexOf(w.word)}));
  entries.sort((a,b)=>Number(b.gold)-Number(a.gold));
  primary.push(entries[0]||{index});
  extra.push(...entries.slice(1));
 });
 return primary.concat(extra);
}
function wheel(rows){
 const count=rows.filter(row=>row.some(w=>w.gold)).length;
 return `<svg class="seal-wheel" viewBox="-52 -52 104 104" role="img" aria-label="${count} of 8 segments mastered">
 <defs><linearGradient id="leaf"><stop stop-color="#ad6517"/><stop offset=".55" stop-color="#fff483"/><stop offset="1" stop-color="#eca329"/></linearGradient></defs>
 <circle r="50" fill="#62222a" stroke="#be8020" stroke-width="3"/>
 ${rows.map((row,i)=>{
  const lit=row.some(w=>w.gold);
  return `<g transform="rotate(${45*i})"><title>${numerals[i]} · ${lit?'Mastered':row.length?'Found':'Undiscovered'}</title>
  <path d="M0 0 L-17.6 -42.5 A46 46 0 0 1 17.6 -42.5Z" stroke="#935925" stroke-width="2" fill="${lit?'url(#leaf)':row.length?'#f8dfac':'#4b4041'}"/>
  <text transform="translate(0 -33) rotate(${-45*i})" text-anchor="middle" y="4" font-size="11" font-weight="bold" fill="${row.length?'#502020':'#f2daa0'}">${numerals[i]}</text></g>`;
 }).join('')}
 <circle r="20" fill="#173e4b" stroke="#edbc59" stroke-width="3"/><text y="7" text-anchor="middle" font-size="21" fill="#ffdc88">${count}</text></svg>`;
}
function panel({word,index,art,gold}){
 const mark=`<small>Seal ${numerals[index]}</small>`;
 if(!word)return `<div class="folio blank">${mark}<b>❦</b>Undiscovered</div>`;
 return `<button type="button" class="folio ${gold?'gilded':'faint-ink'}" data-recall="${word}">
 <span class="illumination" style="background-position:${art%4*100/3}% ${Math.floor(art/4)*100/3}%"></span>
 <span class="rubric"><small>Seal ${numerals[index]} · ${gold?'✦ Mastered':'Found'}</small><strong><span class="scribe">${word[0]}</span>${word.slice(1)}</strong>
 <span>${legends[art]}</span><em>♫ Hear clues</em></span></button>`;
}
export function manuscript(host,rows,page){
 const single=matchMedia('(max-width:940px)').matches,size=single?2:4;
 const slots=folios(rows),total=Math.ceil(slots.length/size);
 page=Math.min(page,total-1);
 const leaf=start=>slots.slice(page*size+start,page*size+start+2).map(panel).join('');
 host.innerHTML=`<section><div class="folio-heading">${single?wheel(rows):''}<h2 id="lore-title">Words of the <strong>Apprentice</strong></h2></div>${leaf(0)}</section>
 ${single?'':`<section><div class="folio-heading">${wheel(rows)}<div><b>${rows.filter(r=>r.some(w=>w.gold)).length} of 8 illuminated</b><span>Words with the same numeral share a seal segment.</span></div></div>${leaf(2)}</section>`}
 <div class="folio-turn"><button type="button" data-turn="-1" ${page?'':'disabled'}>‹ Previous</button>
 <span aria-live="polite">${single?'Page':'Spread'} ${page+1} of ${total}</span>
 <button type="button" data-turn="1" ${page+1<total?'':'disabled'}>Next ›</button></div>`;
 return page;
}
