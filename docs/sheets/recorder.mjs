// Memory-only measurements. Only known pages and numeric counters leave the tab.
export function createRecorder(page,clock=()=>performance.now()){
 const scenes={'/spelling-bee/sheets/adventure.html':'Movie','/spelling-bee/sheets/tutorial-opening.html':'Tutorial','/spelling-bee/sheets/flower-garden.html':'Garden',
  '/spelling-bee/sheets/spelling-hall.html':'Entrance','/spelling-bee/sheets/hall-shell.html':'Hall'};
 const scene=scenes[page];
 if(typeof scene!=='string')return;
 let prev=null,frames=0,elapsed=0,load=0,save=0,failures=0,errors=0,graphics=0;
 function ready(){if(!load)load=Math.max(1,Math.round(clock()))}
 function reset(){prev=null}
 function frame(){
  if(document.hidden){reset();return}
  const t=clock();
  if(scene==='Hall'||scene==='Entrance')ready();
  // Ignore suspension and on-demand rendering gaps. Count actual renders only.
  if(prev!==null&&t>prev&&t-prev<1000){frames++;elapsed+=t-prev}
  prev=t;
 }
 function measure(){
  const packet={scene,load,save,failures,errors,graphics,fps:elapsed>=1000?Math.round(frames*1000/elapsed):0};
  const before={frames,elapsed};
  return {packet,commit(ms){
   if(packet.fps){frames-=before.frames;elapsed-=before.elapsed}
   failures-=packet.failures;errors-=packet.errors;graphics-=packet.graphics;
   save=Math.max(1,Math.round(ms));
  }};
 }
 const error=()=>{errors++};
 const graphicsError=()=>{graphics++};
 document.addEventListener('visibilitychange',reset);
 document.addEventListener('webglcontextlost',graphicsError,true);
 window.addEventListener('error',error);
 window.addEventListener('unhandledrejection',error);
 if(scene==='Movie'){
  const film=document.getElementById('credits');
  film?.addEventListener('loadeddata',ready,{once:true});
  film?.addEventListener('error',error);
 }
 return {frame,ready,measure,failed(){failures++},graphicsError};
}

export function isWrite(route,action){
 return ((route==='aux'||route==='player-progress')&&action==='save')||
  (route==='player-progress'&&action==='next-garden')||
  (route==='hall-question'&&['submit','submit-first'].includes(action))||
  (route==='hall-entrance'&&action==='scan');
}
