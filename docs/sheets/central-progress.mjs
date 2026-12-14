// One revision stream per bee. A retry always uses the original write ID.
const storageKey=(scope,bee)=>'planetTen.sheets.centralOutbox.v1:'+scope+':'+bee;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function disk(key){
 let last=null,available=true;
 try{last=localStorage.getItem(key)}catch{available=false}
 return {
  read:()=>last?JSON.parse(last):{},
  put(value){
   try{
    const current=localStorage.getItem(key);
    if(available&&current!==last)return false; // Another page took over.
    if(value)localStorage.setItem(key,JSON.stringify(value));else localStorage.removeItem(key);
    last=value?JSON.stringify(value):null;available=true;return true;
   }catch{return false}
  }
 };
}
function makePacket(server,queued){
 return {...queued,action:'save',revision:server.revision,writeId:crypto.randomUUID()};
}
export async function recoverProgress(bee,scope,server,send){
 const key=storageKey(scope,bee),store=disk(key);
 let {packet,queued,baseRevision}=store.read();
 if(!packet&&!queued)return server;
 const changed=packet?server.writeId!==packet.writeId&&server.revision!==packet.revision:
  baseRevision!=null&&server.revision!==baseRevision;
 if(changed){
  localStorage.setItem(key+'.conflict-backup',JSON.stringify({packet,queued,baseRevision}));
  store.put(null);
  throw Error('A newer save exists. An older copy was set aside on this device. Reload to continue.');
 }
 const commit=value=>{if(!store.put(value))throw Error('Could not update this device’s pending save. Check other game tabs and reload.')};
 if(packet&&server.writeId!==packet.writeId)server={...server,...await send(packet)};
 if(queued){
  packet=makePacket(server,queued);
  commit({packet,queued:null,baseRevision:server.revision});
  server={...server,...await send(packet)};
 }
 commit(null);
 return server;
}
export async function openProgress({bee,scope,legacy,onSaved=()=>{}}){
 const key=storageKey(scope,bee);
 const banner=document.createElement('div');banner.id='central-save';banner.setAttribute('role','status');document.body.append(banner);
 const status=text=>{banner.textContent=text};
 let packet=null,queued=null,busy=false,blocked=false,timer=null,batchTimer=null,disposed=false;
 const request=async body=>{
  const response=await fetch('/api/player-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bee,...body})});
  const result=await response.json();
  if(!response.ok)throw Object.assign(Error(result.error||'Could not save progress.'),{status:response.status});
  return result;
 };
 let server=await recoverProgress(bee,scope,await request({action:'open',legacy}),request);
 const store=disk(key);
 const pending=()=>!!(packet||queued||busy);
 const persist=()=>store.put(packet||queued?{packet,queued,baseRevision:server.revision}:null);
 const backup=()=>{if(!persist())status('Device backup unavailable. Keep this tab open until saved.')};
 function schedule(ms){
  if(timer||batchTimer||busy||disposed||blocked)return;
  batchTimer=setTimeout(()=>{batchTimer=null;void flush()},ms);
 }
 async function flush(){
  if(busy||blocked||disposed||(!packet&&!queued))return;
  clearTimeout(batchTimer);batchTimer=null;clearTimeout(timer);timer=null;
  if(!packet){packet=makePacket(server,queued);queued=null;backup()}
  busy=true;status('Saving garden…');
  try{
   const saved=await request(packet);
   if(disposed)return;
   server=saved;packet=null;backup();
   if(!queued){onSaved(server);status('Garden saved ✓')}
  }catch(error){
   if(disposed)return;
   if(error.status&&error.status<500&&error.status!==429){
    blocked=true;status(error.message+' Reload before continuing.');
   }else{
    status(persist()?'Waiting to sync. Reopen on this device if you close.':'Keep this tab open. Waiting for a connection.');
    timer=setTimeout(()=>{timer=null;void flush()},5000+Math.random()*15000);
   }
  }finally{busy=false}
  if(queued&&!packet)schedule(15000+Math.random()*40000);
 }
 async function finish(){
  const deadline=Date.now()+90000;
  while(pending()){
   if(blocked)throw Error('Progress changed. Reload before travelling.');
   if(Date.now()>deadline||navigator.onLine===false)throw Error('Waiting for a connection. Stay here and retry.');
   if(!busy)await flush();
   if(timer&&packet)throw Error('Garden save still pending. Wait a moment and retry.');
   if(busy)await delay(100);
  }
  return server;
 }
 function wake(){if(pending()&&!busy){clearTimeout(timer);timer=null;clearTimeout(batchTimer);batchTimer=null;schedule(500+Math.random()*12000)}}
 function leave(){if(pending()){backup();if(!timer)void flush()}}
 function visibility(){if(document.hidden)leave()}
 function warn(e){if(pending()&&!persist()){e.preventDefault();e.returnValue=''}}
 window.addEventListener('online',wake);window.addEventListener('pagehide',leave);
 window.addEventListener('beforeunload',warn);document.addEventListener('visibilitychange',visibility);
 const unregister=window.planetTenCloud?.registerGarden?.({finish,pending});
 status('Garden saved ✓');
 return {initial:server,save(channel,value){
  window.planetTenCloud?.changed?.();queued={channel,value:structuredClone(value)};
  status('Garden changes pending');backup();
  schedule(15000+Math.random()*40000);
 },flush,async whenSaved(){await window.planetTenCloud?.whenSaved();return finish()},dispose(){
  leave();disposed=true;unregister?.();clearTimeout(timer);clearTimeout(batchTimer);
  window.removeEventListener('online',wake);window.removeEventListener('pagehide',leave);
  window.removeEventListener('beforeunload',warn);document.removeEventListener('visibilitychange',visibility);
 }};
}
