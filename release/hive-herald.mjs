// Small anonymous inbox. Separate inbox per bee on shared devices. No words or access codes.
const rank={mythic:4,legendary:3,rare:2,special:1};
export function inbox(storage,now=Date.now,scope=""){
 let hive='',key='',state={};
 const lifetime=300000;
 function read(){
  try{state=JSON.parse(storage?.getItem(key)||'null')||state}catch{}
  const t=now();
  for(const id of Object.keys(state))if(!(state[id]?.until>t))delete state[id];
 }
 function write(){try{storage?.setItem(key,JSON.stringify(state))}catch{}}
 return {
  receive(packet){
   if(!packet?.hive||!Array.isArray(packet.events)||!Number.isFinite(packet.now))return;
   if(hive!==packet.hive){hive=packet.hive;key='planetTen.herald.v2:'+hive+':'+scope;state={}}
   read();
   for(const event of packet.events){
    const left=event.expires-packet.now;
    if(!(left>0&&left<=lifetime)||!Number.isSafeInteger(event.id)||state[event.id]||!Object.hasOwn(rank,event.priority))continue;
    state[event.id]={event,until:now()+left};
   }
   write();
  },
  take(){
   if(!hive)return;
   read();
   const next=Object.values(state).filter(x=>x.event).sort((a,b)=>Number(!!b.event.mine)-Number(!!a.event.mine)||rank[b.event.priority]-rank[a.event.priority]||a.event.id-b.event.id)[0];
   if(!next)return;
   const event=next.event;
   delete next.event;
   write();
   return event;
  }
 };
}

// Poll outside the game write queue. A slow or unavailable feed never delays a save.
export function startHerald(client,scope){
 let storage;
 try{storage=window.localStorage}catch{}
 const box=inbox(storage,Date.now,scope);
 let stopped=false,busy=false,timer,failures=0;
 const visible=()=>!stopped&&!document.hidden;
 function schedule(delay){
  clearTimeout(timer);
  if(visible())timer=setTimeout(poll,delay);
 }
 function receive(packet){
  if(!visible()||!packet?.events?.length)return;
  const store=()=>{if(visible())box.receive(packet)};
  if(globalThis.navigator?.locks)navigator.locks.request('planet-ten-herald',store).catch(store);
  else store();
 }
 async function poll(){
  if(busy||!visible())return;
  busy=true;
  try{receive(await client.request('hive-herald'));failures=0}
  catch{failures=Math.min(3,failures+1)}
  finally{busy=false;schedule(30000*2**failures+Math.random()*6000-3000)}
 }
 const resume=()=>schedule(1500+Math.random()*12000);
 const pause=()=>clearTimeout(timer);
 const api={
  // Only claim an event when the garden is ready.
  async next(ready=()=>true){
   const claim=()=>visible()&&document.hasFocus()&&ready()?box.take():undefined;
   return navigator.locks? navigator.locks.request('planet-ten-herald',claim):claim();
  }
 };
 window.hiveHerald=api;
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('pagehide',pause);
 window.addEventListener('pageshow',resume);
 resume();
 return {receive,stop(){
  stopped=true;pause();
  document.removeEventListener('visibilitychange',resume);
  window.removeEventListener('pagehide',pause);
  window.removeEventListener('pageshow',resume);
  if(window.hiveHerald===api)delete window.hiveHerald;
 }};
}
