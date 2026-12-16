// Memory-only measurements. Only known pages and numeric counters leave the tab.
export function createRecorder(page,clock=()=>performance.now()){
 const scenes={'adventure.html':'Movie','tutorial-opening.html':'Tutorial','flower-garden.html':'Garden',
  'spelling-hall.html':'Entrance','hall-shell.html':'Hall'};
 const scene=scenes[page];
 if(typeof scene!=='string')return;
 let prev=null,frames=0,elapsed=0,load=0,save=0,failures=0,errors=0,graphics=0;
 function ready(){if(!load)load=Math.max(1,Math.round(clock()))}
 let generation=0,stalls=0,slowest=0,flower=null,question=null;
 function idle(){prev=null}
 function reset(){idle();generation++}
 // Timers crossing a hidden tab cannot represent the wait a player experienced.
 function timer(kind,species){
  const start=clock(),ticket=generation;
  if(document.hidden)return;
  return (fallback=false)=>{
   if(document.hidden||ticket!==generation)return;
   const ms=Math.max(1,Math.round(clock()-start));
   if(kind==='question')question={ms};
   if(kind==='flower'&&Number.isInteger(species)&&species>=0&&species<32&&ms>=(flower?.ms||0))
    flower={ms,species:species+1,fallback:Number(!!fallback)};
  };
 }
 function frame(active=true){
  if(document.hidden){reset();return}
  const t=clock();
  if(scene==='Hall'||scene==='Entrance')ready();
  // A voluntary sleep ends a run. An unexpected long frame stays in it.
  if(!active)return;
  if(prev!==null&&t>prev){
   const dt=t-prev;
   frames++;elapsed+=dt;
   if(dt>100)stalls++;
   slowest=Math.max(slowest,dt);
  }
  prev=t;
 }
 // Writes are serialized. Retain unacknowledged peaks across a failed request.
 let pending;
 function measure(){
  if(pending){
   slowest=Math.max(slowest,pending.slowest);
   if((pending.flower?.ms||0)>(flower?.ms||0))flower=pending.flower;
   question??=pending.question;
  }
  const packet={scene,load,save,failures,errors,graphics,fps:elapsed>=1000?Math.round(frames*1000/elapsed):0};
  Object.assign(packet,{v:2,activeMs:Math.round(elapsed),frames,stalls,worstMs:Math.round(slowest),
   flowerMs:flower?.ms||0,species:flower?.species||0,fallback:flower?.fallback||0,questionMs:question?.ms||0});
  const before={frames,elapsed,stalls,flower,question,slowest};
  pending=before;slowest=0;flower=question=null;
  return {packet,commit(ms){
   frames-=before.frames;elapsed-=before.elapsed;stalls-=before.stalls;
   pending=null;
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
 return {frame,idle,timer,ready,measure,failed(){failures++},graphicsError};
}

export function isWrite(route,action){
 return ((route==='aux'||route==='player-progress')&&action==='save')||
  (route==='player-progress'&&action==='next-garden')||
  (route==='hall-question'&&['submit','submit-first'].includes(action))||
  (route==='hall-entrance'&&action==='scan');
}
