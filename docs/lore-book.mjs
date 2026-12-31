import {turnButtons,flip} from './journal-turn.mjs';
import {manuscript} from './apprentice.mjs?v=ink4';
import {seedPages} from './seed-pages.mjs?v=quill5';
import {chapters,seals} from './lore-catalog.mjs';

const inks=['#194844','#312655','#642333'];
const rubies=['#b54434','#16887e','#d66a27'];
const stars=Array.from({length:28},(_,i)=>{
 const a=i*2.4, r=78+(i%4)*10;
 return '<path transform="translate('+(150+r*Math.cos(a))+','+(138+r*Math.sin(a))+') scale('+(i%3+1)/4+')" d="M0 -8 2 -2 7 0 2 2 0 8 -2 2 -7 0 -2 -2Z"/>';
}).join('');
// Three miniature illuminations. Reflected pen strokes keep the wings and vines paired.
function miniature(i,earned,discovered){
 // Restore the pigment from the foot of the page to the jewel.
 const edge=earned/8;
 const emblem=[
 '<path d="M150 242Q107 221 57 230L62 192Q115 182 150 211Q185 182 238 192L243 230Q193 221 150 242Z" fill="#fae2a9"/><path d="M150 211V239M71 202Q110 196 138 212M71 211Q110 205 138 221M229 202Q190 196 162 212M229 211Q190 205 162 221" stroke="#79502c"/>',
 '<path d="M150 254L128 221 150 177 172 221Z M125 236L99 222 96 198 119 214Z M175 236L201 222 204 198 181 214Z" fill="#40bab1"/><path d="M150 177V254M128 221H172M96 198L125 236M204 198L175 236" fill="none"/>',
 '<path d="M113 223L96 182 131 203 150 175 169 203 204 182 187 223Z" fill="url(#leafGold)"/><path d="M116 231H184M129 239H171" stroke-width="5"/><path d="M150 198L157 209 150 220 143 209Z" fill="#a12e21"/>'
 ][i];
 return `<svg viewBox="0 0 300 274" aria-hidden="true">
 <defs>
 <linearGradient id="leafGold" x2=".8" y2=".6"><stop stop-color="#9c6021"/><stop offset=".35" stop-color="#ffe8a1"/><stop offset=".56" stop-color="#d38b27"/><stop offset=".8" stop-color="#fff2a6"/><stop offset="1" stop-color="#a16216"/></linearGradient>
 <g id="wing">
 <path d="M139 122C81 39 24 87 85 119Q112 127 139 122M133 127C51 120 79 194 133 127" fill="#f6e3ae" stroke="#622f26" stroke-width="3"/>
 <path d="M139 122L64 89M92 80L102 105 83 115M118 96L116 112 101 121M133 127L89 151M109 132L108 141 112 150" fill="none" stroke="#966535"/>
 <path d="M145 91Q126 60 116 75" fill="none" stroke-width="3"/><circle cx="116" cy="75" r="3"/>
 <path d="M145 265Q-76 199 100 38Q13 146 65 205Q28 122 69 73" fill="url(#leafGold)" stroke-width="1"/>
 ${Array.from({length:10},(_,n)=>`<g transform="rotate(${n*13-57} 150 140)"><path d="M32 140Q12 128 24 113Q37 120 32 140Q46 119 53 129Q50 142 32 140Z" fill="${n%2?rubies[i]:'#428373'}"/><circle cx="30" cy="144" r="3"/></g>`).join('')}
 </g>
 <linearGradient id="wash" x1="0" y1="1" x2="0" y2="0">
 <stop offset="${Math.max(0,edge-.06)}" stop-color="white"/>
 <stop offset="${edge+.06}" stop-color="black"/>
 </linearGradient>
 <mask id="restoredInk"><rect width="300" height="274" fill="url(#wash)"/></mask>
 <g id="pageArt" stroke="#ad7428" stroke-width="2" fill="url(#leafGold)">
 <path d="M150 2Q302 57 268 181Q248 244 150 271Q52 244 32 181Q-2 57 150 2" fill="${inks[i]}"/>
 <circle cx="150" cy="128" r="85" fill="none"/><circle cx="150" cy="128" r="79" fill="none" stroke-dasharray="1 4" stroke="#e4bc65" stroke-width="4"/>
 <g stroke="none">${stars}</g>
 <path d="M150 13L164 35 150 57 136 35Z" fill="${rubies[i]}"/><path d="M150 20L154 35 150 48 146 35Z"/>
 <use href="#wing"/><use href="#wing" transform="translate(300 0) scale(-1 1)"/>
 <g stroke="#43261a" stroke-width="3"><path d="M150 181Q108 142 150 117Q192 142 150 181Z"/><path d="M132 142Q150 151 168 142M135 157Q150 165 165 157" stroke-width="7" fill="none"/>
 <circle cx="150" cy="119" r="18"/><circle cx="150" cy="97" r="13" fill="#482b24"/><path d="M150 107L158 119 150 131 142 119Z" fill="${rubies[i]}"/></g>
 ${emblem}</g></defs>
 ${earned<8?'<use href="#pageArt" style="filter:grayscale(1) sepia(.8)" opacity="'+(discovered ? .36 : .14)+'"/>':''}
 ${earned?'<use href="#pageArt" '+(earned<8?'mask="url(#restoredInk)"':'')+'/>':''}</svg>`;
}
export function bindBook(book,progress,recall){
 const nav=document.createElement('nav'), spread=document.createElement('div');
 const rail=document.createElement('nav');
 rail.className='bookmarks';rail.setAttribute('aria-label','Journal sections');
 book.prepend(rail);
 nav.className='lore-tabs';nav.setAttribute('aria-label','Earned word chapters');
 const turns=book.querySelector('#turn-pages');
 turnButtons(turns);book.append(turns);
 book.addEventListener('close',()=>book.querySelector('.flipping')?.remove());
 spread.className='lore-spread';spread.hidden=true;
 book.querySelector('.flower-log-kicker').after(nav);book.append(spread);
 const seeds=document.createElement('div');seeds.className='seed-spread';seeds.hidden=true;book.append(seeds);
 let current=-1,refreshSeeds,page=0,chapter=0;
 function select(i){
  if(current!==i)page=0;
  current=i;book.scrollTop=0;
  book.setAttribute('aria-labelledby',i===-2?'seed-title':i===-1?'flower-log-title':'lore-title');
  book.classList.toggle('reading-lore',i!==-1);spread.hidden=i<0;seeds.hidden=i!==-2;
  if(i===-2)refreshSeeds=seedPages(seeds,progress(),recall);
  if(i!==-1)book.classList.remove('first-gift');
  nav.hidden=i<0;
  book.dataset.leaf=i===-1?'flowers':i===-2?'seeds':'words';
  [...rail.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===Math.min(i+2,2))));
  rail.children[2].hidden=progress()?.hallOpen===false;
  if(i<0)return;
  book.classList.remove('first-gift');
  const state=progress(),locked=i>(state.chapter??0);
  chapter=i;
  nav.replaceChildren();
  chapters.forEach((c,k)=>{
   if(k>(state.chapter??0))return;
   const tab=document.createElement('button');
   tab.type='button';tab.textContent=['Apprentice','Acolyte','Warden'][k];
   tab.setAttribute('aria-pressed',String(k===i));
   tab.onclick=()=>{if(k===current)return;const dir=k-current;select(k);flip(book,dir,true);nav.children[k].focus({preventScroll:true})};
   nav.append(tab);
  });
  const rows=seals(i,locked?{found:[],mastered:[]}:state), earned=rows.filter(r=>r.some(w=>w.gold)).length;
  spread.style.setProperty('--ink',inks[i]);
  spread.classList.toggle('manuscript',i===0);
  if(i===0){page=manuscript(spread,rows,page);turnButtons(spread.querySelector('.folio-turn'));return}
  spread.innerHTML=`<section class="lore-front"><small>CHAPTER　${['I','II','III'][i]}</small>
   <h2 id="lore-title">Words of the <strong>${chapters[i].title}</strong></h2>${miniature(i,earned,rows.some(row=>row.length))}
   <p>${['The first words took root in a garden.','The roots carried their whispers below.','The hive kept the words alive.'][i]}</p></section>
   <section class="lore-roll"><h3>${locked?'Chapter sealed':earned+' of 8 seals illuminated'}</h3>
   <ol>${rows.map((row,j)=>`<li class="${row.some(w=>w.gold)?'lit':''}">
    <b>${['I','II','III','IV','V','VI','VII','VIII'][j]}</b>
    ${row.map(w=>`<button type="button" data-recall="${w.word}" class="${w.gold?'gilded':'faint-ink'}"><span>${w.word}</span><small>${w.gold?'✦ Mastered':'Found'}</small></button>`).join('')||'<i aria-label="Undiscovered">❧</i>'}</li>`).join('')}</ol>
   <p>${locked?'These words await you in Chapter '+(i+1)+'.':'A seed leaves a trace of ink. Spell its word correctly and finish the test to turn the seal to gold.'}</p></section>`;
 }
 ['Seeds','Flowers','Words'].forEach((title,k)=>{
  const b=document.createElement('button');b.type='button';
  b.innerHTML='<span aria-hidden="true">'+['❧','✿','✧'][k]+'</span>'+title;
  b.onclick=()=>{
   const dest=k===2?chapter:k-2;
   if(dest===current)return;
   const dir=dest-current;
   book.querySelector('.seed-unavailable')?.remove();
   select(dest);flip(book,dir,true);
  };
  rail.append(b);
 });
 spread.onclick=e=>{
  const turn=e.target.closest('[data-turn]');
  if(turn){const dir=Number(turn.dataset.turn);
   const old=spread.children[dir>0?1:0];
   page+=dir;select(0);flip(book,dir,false,old);
   const same=spread.querySelector('[data-turn="'+dir+'"]');
   (same.disabled?spread.querySelector('.folio-turn button:enabled'):same).focus({preventScroll:true});return}
  const link=e.target.closest('[data-recall]');
  if(link)recall(link.dataset.recall);
 };
 matchMedia('(max-width:940px)').addEventListener('change',e=>{
  if(current===0&&book.open){page=e.matches?page*2:Math.floor(page/2);select(0)}
 });
 matchMedia('(max-width:760px)').addEventListener('change',()=>{
  if(current===-2&&book.open)refreshSeeds(progress());
 });
 select(-1);
 return {reset:(showSeeds=false)=>select(showSeeds?-2:-1),refresh:()=>{rail.children[2].hidden=progress().hallOpen===false;if(current===-2)refreshSeeds(progress());else if(current>=0){const scroll=book.scrollTop;select(current);book.scrollTop=scroll}}};
}
