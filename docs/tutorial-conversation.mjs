/** One active line. Discard callbacks from old play attempts and interrupted lines. */
export function conversationControls({advance,skip}){
 const el=id=>document.getElementById(id);
 const bar=el('line-controls'),pause=el('line-pause'),next=el('next'),hold=el('line-skip');
 let current=null,last=null,holding=null;
 const suspended=()=>document.hidden||el('menu').open||el('movement').open;
 function release(){
  clearTimeout(holding);holding=null;hold.classList.remove('holding');
  if(current?.waiting){current.waiting=false;sync();}
 }
 function stop(){
  const c=current;current=null;release();
  if(c){
   clearTimeout(c.timer);c.audio.onended=c.audio.onerror=null;c.audio.pause();
  }
  bar.hidden=true;next.hidden=true;next.onclick=null;
 }
 function finish(c){
  if(current!==c)return;
  if(holding!==null){c.waiting=true;return;}
  stop();
  if(c.review)el('speech').hidden=true;
  else if(c.line.waitForAction)el('speech').hidden=false;
  else advance();
 }
 function failed(c){
  if(current!==c)return;
  c.phase='failed';release();clearTimeout(c.timer);c.audio.pause();
  pause.hidden=true;hold.hidden=true;
  next.hidden=c.line.waitForAction&&!c.review;
  next.textContent=c.review?'Back':'Continue';
  next.onclick=()=>finish(c);
 }
 function sync(){
  const c=current;if(!c||c.phase==='failed')return;
  const attempt=++c.attempt;
  clearTimeout(c.timer);
  pause.textContent=c.paused?'▶ Resume':'Ⅱ Pause';
  if(suspended()||c.paused){release();c.audio.pause();return;}
  if(c.phase==='gap'){c.timer=setTimeout(()=>finish(c),380);return;}
  // Keep a stalled download from trapping the player in a conversation.
  function watch(position){
   c.timer=setTimeout(()=>{
    if(current!==c||c.attempt!==attempt||c.phase!=='playing')return;
    if(c.audio.currentTime===position)failed(c);
    else watch(c.audio.currentTime);
   },12000);
  }
  watch(c.audio.currentTime);
  c.audio.play().catch(()=>{if(c.attempt===attempt)failed(c);});
 }
 function play(line,review=false){
  stop();last=line;
  const audio=new Audio();
  const c=current={line,audio,review,phase:'playing',paused:false,attempt:0};
  el('speech').hidden=false;el('speaker').textContent=line.speaker;el('caption').textContent=line.text;
  bar.hidden=false;pause.hidden=false;hold.hidden=line.waitForAction||review;
  if(!line.url){failed(c);return;}
  audio.onended=()=>{if(current===c&&c.phase==='playing'){c.phase='gap';sync();}};
  audio.onerror=()=>failed(c);
  audio.src=line.url;audio.playbackRate=line.rate;sync();
 }
 function replay(){if(last)play(last,current?.review??true);}
 function toggle(){
  if(!current||pause.hidden||suspended())return;
  current.paused=!current.paused;sync();
 }
 function beginHold(){
  if(!current||holding!==null||hold.hidden||suspended())return;
  hold.classList.add('holding');
  holding=setTimeout(()=>{stop();skip();},1100);
 }
 pause.onclick=toggle;el('line-replay').onclick=replay;
 hold.onpointerdown=e=>{if(e.button===0){hold.setPointerCapture(e.pointerId);beginHold();}};
 hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=release;
 hold.oncontextmenu=e=>e.preventDefault();
 document.addEventListener('keydown',e=>{
  if(!current||suspended()||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'||(e.target===hold&&['Enter',' '].includes(e.key))){
   if(!e.repeat)beginHold();
  }else if(e.code==='Space'&&!pause.hidden&&(bar.contains(e.target)||!e.target.closest('input,select,textarea,button'))){
   e.preventDefault();if(!e.repeat)toggle();
  }
 },true);
 document.addEventListener('keyup',e=>{if(['Escape','Enter',' '].includes(e.key))release();},true);
 window.addEventListener('blur',release);
 return {stop,play,replay,sync};
}
