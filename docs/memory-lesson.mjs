import {glyphs} from './flower-art.mjs';
const script=[
 {
  "id": "twins-0",
  "text": "Wait! I learned two words that sound just like that. How do I know which one the flower means?",
  "speaker": "hero",
  "volumePct": 100,
  "pauseMs": 0,
  "voiceSpeed": 100,
  "voicePitch": 0
 },
 {
  "id": "twins-1",
  "text": "You brought the answer with you, little bee. See the memory buttons on the testing stone? You are allowed to use the clues you have learned from the seeds when you do your test.",
  "speaker": "elder",
  "volumePct": 100,
  "pauseMs": 1100,
  "voiceSpeed": 112,
  "voicePitch": 0
 },
 {
  "id": "twins-2",
  "text": "Two of the memories are especially useful for sound alike words. Choose Sentence to hear the word in the flower’s story. Or choose Meaning to hear what it means. Both of those can help you to figure out which word the flower wants you to spell. And all the other clues work as well, including Origins, which can give you hints and reminders about the word, the part of speech, which can remind you if it is a proper noun and needs a capital letter at the start, and you can hear a human from earth say the word, so you can hear all of the sounds.",
  "speaker": "elder",
  "volumePct": 100,
  "pauseMs": 700,
  "voiceSpeed": 113,
  "voicePitch": 0
 },
 {
  "id": "twins-3",
  "text": "Oh! I can ask my seed. I will try a sentence or a definition first!",
  "speaker": "hero",
  "volumePct": 100,
  "pauseMs": 0,
  "voiceSpeed": 100,
  "voicePitch": 0
 }
];
const icon=k=>'<svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2">'+glyphs[k]+'</svg>';

export function showMemoryLesson(done){
 const box=document.createElement('dialog');
 box.className='seed-lesson';
 box.setAttribute('aria-label','Ask your memory seed');
 box.innerHTML=`<style>
 .seed-lesson{box-sizing:border-box;width:min(670px,95vw);padding:0;border:1px solid #dcb876;border-radius:24px;background:radial-gradient(ellipse at top,#244941,#102529 75%);color:#fff7df;text-align:center;box-shadow:0 18px 80px #000a,inset 0 0 0 5px #101e21;font:18px system-ui}
 .seed-lesson::backdrop{background:#0708179e}
 .seed-lesson header{display:flex;justify-content:space-between;align-items:center;margin:0 5%;padding-top:15px;color:#edcc89;font:bold 13px system-ui;letter-spacing:2px}
 .seed-lesson article>div{flex:1;min-width:0}.seed-lesson article{display:flex;align-items:center;padding:10px 4%;gap:4%;text-align:left}
 .seed-lesson img{width:30%;max-height:35vh;object-fit:contain;filter:drop-shadow(0 0 16px #facc7444)}
 .seed-lesson strong{color:#ffdb94;font:bold clamp(22px,4vw,33px) Georgia}
 .seed-lesson p{max-height:43vh;overflow:auto;margin:9px 0;font-size:clamp(16px,2.4vw,21px);line-height:1.45}
 .seed-lesson footer{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:16px;margin:0 4%;border-top:1px solid #debf7544}
 .seed-lesson button{display:inline-flex;align-items:center;gap:9px;justify-content:center;border:1px solid #f7d98d;background:#f7d98d;color:#182823;font:bold 17px system-ui;padding:10px 22px;min-height:48px;border-radius:28px;cursor:pointer}
 .seed-lesson button[data-kind]{background:#22534b;color:#cbffe6;border-color:#99edcd}
 .seed-lesson button:is(:hover,:focus-visible){outline:3px solid white;outline-offset:3px}
 @media(prefers-reduced-motion:no-preference){.seed-lesson img{animation:seed-hover 2s ease-in-out infinite alternate}@keyframes seed-hover{to{transform:translateY(-7px) rotate(-3deg)}}}
 </style><header>MEMORY SEEDS <span></span></header><article><img alt=""><div aria-live="polite"><strong></strong><p></p></div></article><footer></footer>`;
 document.body.append(box);
 const get=k=>box.querySelector(k);
 let index=0, audio, rows=[], closed=false;
 function hide(){closed=true;audio?.pause();document.removeEventListener('visibilitychange',pause);box.close();box.remove();}
 function finish(kind){if(closed)return;hide();done(kind);}
 function pause(){if(document.hidden)audio?.pause();}
 document.addEventListener('visibilitychange',pause);
 box.oncancel=e=>{e.preventDefault();finish();};
 box.onkeydown=e=>{e.stopPropagation();if(e.repeat)e.preventDefault();};
 function render(){
  audio?.pause();
  const base=script[index],row=rows.find(r=>r.id===base.id)||base;
  const elder=base.speaker==='elder';
  get('img').src=new URL('./assets/good-bees/'+(elder?'clover':'splling')+'.webp',import.meta.url);
  get('strong').textContent=elder?'Elder Clover':'Sp’lling Bee';
  get('span').textContent=(index+1)+' / '+script.length;
  get('p').scrollTop=0;
  get('p').textContent=row.text.replace(/\[[^\]]*\]/g,'');
  const last=index===script.length-1;
  get('footer').innerHTML=last?`<button data-kind="sentence">${icon('sentence')}Sentence</button><button data-kind="definition">${icon('definition')}Meaning</button>`:'<button>Continue →</button>';
  for(const button of box.querySelectorAll('button'))button.onclick=()=>{if(last)finish(button.dataset.kind);else{index++;render();}};
  get('button').focus();
  if(row.clip?.url&&!document.hidden){audio=new Audio(row.clip.url);
   const playing=audio;
   const words=row.text.split(/(?<=[.!?])\s+|, (?=which can remind|the part of speech|and you can hear)/);
   if(words.length>2){
    const caption=get('p');
    playing.onplaying=()=>{caption.textContent=words[0];};
    playing.onpause=()=>{if(playing===audio)caption.textContent=row.text};
    playing.ontimeupdate=()=>{
     if(playing!==audio||playing.paused||!playing.duration)return;
     const offset=playing.currentTime/playing.duration*row.text.length;
     let end=0;
     const next=words.find(w=>(end+=w.length+1)>offset)||words.at(-1);
     if(caption.textContent!==next)caption.textContent=next;
    };
    playing.onended=()=>{if(playing===audio)caption.textContent=row.text};
   }
   playing.volume=Math.min(1,(row.volumePct??100)/100);
   playing.play().catch(()=>{});}
 }
 box.showModal();
 render();
 fetch('/api/tutorial-audio?scene=twins').then(r=>r.json()).then(data=>{
  if(closed||!Array.isArray(data.rows))return;
  rows=data.rows;
  if(!index&&rows.length)render();
 }).catch(()=>{});
 return hide;
}
