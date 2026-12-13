// Serialized, revision-checked writes; the outbox survives a closed or offline tab.
export async function openProgress({bee,scope,legacy,onSaved=()=>{}}){
 const key='planetTen.pilot.centralOutbox.v1:'+scope+':'+bee;
 const banner=document.createElement('div');banner.id='central-save';banner.setAttribute('role','status');document.body.append(banner);
 const status=text=>{banner.textContent=text;};
 let server,packet=null,queued=null,busy=false,blocked=false,timer=null,batchTimer=null,lastMovement=0;
 const persist=()=>{try{if(packet||queued)localStorage.setItem(key,JSON.stringify({packet,queued}));else localStorage.removeItem(key);}catch{status('Device backup unavailable. Keep this tab open until saved.');}};
 const request=async body=>{
  const response=await fetch('/api/player-progress',{method:'POST',signal:AbortSignal.timeout(90000),headers:{'Content-Type':'application/json'},body:JSON.stringify({bee,...body}),keepalive:true});
  const result=await response.json();if(!response.ok){const error=new Error(result.error||'Could not save progress.');error.status=response.status;throw error;}return result;
 };
 try{const pending=JSON.parse(localStorage.getItem(key)||'null');packet=pending?.packet||null;queued=pending?.queued||null;}catch{}
 server=await request({action:'open',legacy});
 // Recover an acknowledged response lost in transit, or retry the exact request.
 if(packet){
  if(server.writeId===packet.writeId)packet=null;
  else if(server.revision===packet.revision){server=await request(packet);packet=null;}
  else{
   try{localStorage.setItem(key+'.conflict-backup',JSON.stringify({packet,queued}));}catch{}
   packet=null;queued=null;status('Loaded newer central progress. Unsent device changes were kept in a backup.');
  }
 }
 if(queued){packet={action:'save',revision:server.revision,writeId:crypto.randomUUID(),...queued};queued=null;persist();server=await request(packet);packet=null;}
 persist();
 async function flush(){
  if(busy||blocked)return;
  if(!packet&&queued){packet={action:'save',revision:server.revision,writeId:crypto.randomUUID(),...queued};queued=null;persist();}
  if(!packet)return;
  busy=true;status('Saving garden…');
  try{
   server=await request(packet);packet=null;persist();
   if(!queued){onSaved(server);status('Saved centrally ✓');}
  }catch(error){
   if(error.status&&error.status<500){blocked=true;status(error.message+' Your device copy is kept. Reload to use the central save.');}
   else{status('Not synced yet — device copy kept. Retrying…');clearTimeout(timer);timer=setTimeout(flush,5000+Math.random()*7000);}
  }finally{busy=false;}
  if(!packet&&queued)void flush();
 }
 const online=()=>{clearTimeout(timer);void flush();};window.addEventListener('online',online);
 const leaving=()=>{clearTimeout(timer);void flush();};window.addEventListener('pagehide',leaving);
 if(!banner.textContent)status('Saved centrally ✓');
 async function whenSaved(){
  await window.planetTenCloud?.whenSaved();clearTimeout(batchTimer);batchTimer=null;const deadline=Date.now()+90000;
  while(busy||packet||queued){
   if(blocked)throw new Error('Progress changed in another tab. Reload this garden before travelling.');
   if(Date.now()>deadline)throw new Error('Your latest progress has not synced yet. Stay in the garden and try again when it is saved centrally.');
   if(!busy)void flush();await new Promise(resolve=>setTimeout(resolve,100));
  }
  return server;
 }
 return {initial:server,save(channel,value){const snapshot=structuredClone(value);queued={channel,value:snapshot};persist();if(!batchTimer)batchTimer=setTimeout(()=>{batchTimer=null;void flush();},20000+Math.random()*10000);},flush,whenSaved,dispose(){clearTimeout(timer);clearTimeout(batchTimer);window.removeEventListener('online',online);window.removeEventListener('pagehide',leaving);}};
}


