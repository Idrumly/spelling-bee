import {turnButtons,flip} from './journal-turn.mjs';
import {spelling} from './spelling-case.mjs';
import {availableAfterMemory} from './lore-catalog.mjs';

const key=w=>w.replace(/^sd2:/i,'').toLowerCase();
export function seedLeaves({collection,round,librarySeen,mastered=[]},archive=false,search=''){
 const owned=new Set(Object.keys(collection).map(key));
 const current=round.map(key),lit=new Set(mastered.map(key));
 const words=archive?[...owned].filter(w=>!current.includes(w)).sort():current;
 return words.map((word,i)=>{
  const visible=owned.has(word)&&availableAfterMemory(word,librarySeen);
  return {word:visible?word:null,number:i+1,lit:visible&&lit.has(word)};
 }).filter(row=>!search||row.word?.includes(search.toLowerCase()));
}

export function seedPages(host,data,recall){
 const {round}=data;
 let rows=seedLeaves(data);
 const archived=seedLeaves(data,true);
 host.innerHTML=`<div class="seed-head"><h2 id="seed-title">Memory Seeds</h2>
 <span>${rows.filter(e=>e.word).length} / ${round.length} this round</span></div>
 <div class="seed-tools"><button type="button">This round</button><button type="button">Earlier seeds (${archived.length})</button>
 <input type="search" placeholder="Find a collected word" aria-label="Search earlier seeds" hidden></div>
 <div class="seed-leaves"></div><div class="seed-turn"><button type="button">← Back</button><span aria-live="polite"></span><button type="button">Next →</button></div>
 <p class="seed-caption">Choose a seed to hear its clues again.</p>`;
 const [current,earlier,back,next]=host.querySelectorAll('button');
 const search=host.querySelector('input'),leaves=host.querySelector('.seed-leaves');
 turnButtons(back.parentElement);
 host.append(back.parentElement);
 const book=host.closest('dialog');
 let page=0,archive=false,size=10;
 function paint(){
  const list=archive?seedLeaves(data,true,search.value.trim()):rows;
  earlier.hidden=!archive&&!seedLeaves(data,true).length;
  current.setAttribute('aria-pressed',String(!archive));earlier.setAttribute('aria-pressed',String(archive));
  search.hidden=!archive;
  const first=page*size;
  size=matchMedia('(max-width:760px)').matches?5:10;
  page=Math.floor(first/size);
  const pages=Math.max(1,Math.ceil(list.length/size));
  page=Math.min(page,pages-1);
  back.disabled=!page;next.disabled=page>=pages-1;
  back.parentElement.hidden=pages===1;
  back.nextElementSibling.textContent=(page+1)+' / '+pages;
  leaves.replaceChildren();
  const slice=list.slice(page*size,page*size+size);
  for(const group of [slice.slice(0,5),slice.slice(5)]){
   const leaf=document.createElement('section');leaves.append(leaf);
   for(const {word,number,lit} of group){
    const row=document.createElement('button');
    row.type='button';row.disabled=!word;row.className='seed-entry'+(lit?' mastered':'');
    row.innerHTML='<b></b><span></span><small></small>';
    row.firstChild.textContent=String(number).padStart(2,'0');
    row.children[1].textContent=word?spelling(word):'Undiscovered';
    row.lastChild.textContent=word?(lit?'✦ Mastered':'Recall ›'):'◇';
    if(word)row.onclick=()=>recall(word);
    leaf.append(row);
   }
  }
  if(!list.length)leaves.firstChild.textContent=search.value?'No matching seeds.':'Seeds from completed rounds will appear here.';
 }
 function pick(value){if(value===archive)return;flip(book,value?1:-1,true);archive=value;page=0;search.value='';paint()}
 current.onclick=()=>pick(false);earlier.onclick=()=>pick(true);
 search.oninput=()=>{page=0;paint()};
 search.onkeydown=e=>{if(e.key==='Escape'&&search.value){e.preventDefault();search.value='';page=0;paint()}};
 function turn(delta){page+=delta;paint();book.scrollTop=0;flip(book,delta)}
 back.onclick=()=>turn(-1);next.onclick=()=>turn(1);
 paint();
 return updated=>{
  data=updated;
  rows=seedLeaves(data);
  host.querySelector('.seed-head span').textContent=rows.filter(e=>e.word).length+' / '+data.round.length+' this round';
  earlier.textContent='Earlier seeds ('+seedLeaves(data,true).length+')';
  paint();
 };
}
