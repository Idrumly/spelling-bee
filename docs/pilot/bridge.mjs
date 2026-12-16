import {createGameClient} from '/spelling-bee/pilot/client.mjs';
const nativeFetch=window.fetch.bind(window),base='/spelling-bee/',authKey='planetTen.pilot.googleCode.v1';
let client,session,bee,auxRevision=0,auxTimer,auxBusy=false,auxBlocked=false,auxPacket=null,auxQueued={},tail=Promise.resolve();
const banner=document.createElement('div');banner.style.cssText='position:fixed;bottom:8px;left:8px;z-index:99999;max-width:80vw;padding:6px 10px;background:#142e28;color:#fff;border-radius:8px;font:12px system-ui;pointer-events:none';banner.setAttribute('role','status');banner.hidden=true;document.body.append(banner);
const notice=s=>{banner.hidden=!s;banner.textContent=s;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let recorder,writeRoute;
if(typeof document.getElementById==='function')void (async()=>{
 try{
  const mod=await import('/spelling-bee/pilot/recorder.mjs');
  writeRoute=mod.isWrite;
  recorder=mod.createRecorder(location.pathname.split('/').pop());
  window.beeMetrics=recorder;
 }catch{/* Playback and saving still work without diagnostics. */}
})();
const content=await nativeFetch(base+'student-content.json').then(r=>{if(!r.ok)throw Error('The word recordings could not load.');return r.json();});
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
function request(route,data={},id,transport=client){
 const run=async()=>{
  let error,batch,start;
  if(recorder&&writeRoute(route,data.action)){
   try{start=performance.now();batch=recorder.measure()}catch{}
  }
  for(let n=0;n<5;n++){
   try{
    const result=await transport.request(route,data,id,batch?.packet);
    try{batch?.commit(performance.now()-start)}catch{}
    return result;
   }catch(e){
    recorder?.failed();
    error=e;
    if(navigator.onLine===false||e.status<500&&e.status!==429)throw e;
    if(n<4)await sleep(Math.min(15000,1500*2**n)+Math.random()*2000);
   }
  }
  throw error;
 };
 const p=tail.then(run,run);tail=p.catch(()=>{});return p;
}
const lastAuxValues={};
const auxKey=()=> 'planetTen.pilot.googleAux.v1:'+bee;
let lastDisk=null,detached=false,garden=null;
const hasAux=()=>!!(auxPacket||Object.keys(auxQueued).length);
function persistAux(){
 if(!bee||detached)return !hasAux();
 try{
  if(localStorage.getItem(auxKey())!==lastDisk)return false;
  const data=hasAux()?JSON.stringify({packet:auxPacket,queued:auxQueued,baseRevision:auxRevision}):null;
  if(data)localStorage.setItem(auxKey(),data);else localStorage.removeItem(auxKey());
  lastDisk=data;return true;
 }catch{notice('Device backup unavailable. Keep this tab open until saved.');return false}
}
function localAux(channel,value){localStorage.setItem((channel==='opening'?'planetTen.pilot.opening-preview.v1:':'planetTen.pilot.story.v1:')+bee,JSON.stringify(value))}
function scheduleAux(ms=12000+Math.random()*40000){
 if(!auxTimer&&!auxBusy&&!detached&&!auxBlocked&&hasAux())auxTimer=setTimeout(flushAux,ms);
}
async function flushAux(){
 clearTimeout(auxTimer);auxTimer=null;
 if(auxBusy||auxBlocked||!client||!hasAux()||detached)return;
 auxBusy=true;
 try{
  if(!auxPacket){
   const channel=Object.keys(auxQueued)[0];
   auxPacket={id:crypto.randomUUID(),data:{action:'save',channel,value:auxQueued[channel],revision:auxRevision}};
   delete auxQueued[channel];persistAux();
  }
  const r=await request('aux',auxPacket.data,auxPacket.id);
  if(detached)return;
  auxRevision=r.revision;auxPacket=null;
  if(!persistAux()&&hasAux())notice('Keep this tab open until saved.');
  else banner.hidden=true;
 }catch(e){
  if(detached)return;
  auxBlocked=e.status===409;
  notice(e.message+(persistAux()?' Device copy kept.':' Keep this tab open.'));
  if(!auxBlocked)auxTimer=setTimeout(flushAux,8000+Math.random()*15000);
 }finally{auxBusy=false;scheduleAux()}
}
function saveAux(channel,value){
 if(!bee||!client||detached)return;
 const encoded=JSON.stringify(value);
 if(lastAuxValues[channel]===encoded)return;
 changed();lastAuxValues[channel]=encoded;auxQueued[channel]=structuredClone(value);
 if(!persistAux())notice('Device backup unavailable. Keep this tab open until saved.');
 scheduleAux();
}
async function settled(){
 const deadline=Date.now()+90000;
 while(hasAux()||auxBusy){
  if(auxBlocked||Date.now()>deadline||navigator.onLine===false)throw Error('Your adventure is waiting to sync.');
  if(auxBusy){await sleep(100);continue}
  await flushAux();
  if(auxPacket||detached)throw Error('Adventure save still pending. Please retry.');
 }
}

// The Cloud handshake has already read this garden. Only reuse it for the
// immediate first open in this document. Later reads and recovery stay live.
let openingGarden=null;
function openGardenSession(id){
 const initial=openingGarden;
 openingGarden=null;
 if(initial&&initial.bee===id&&Date.now()<initial.expires)return initial.value;
 return request('session');
}
let cachedRoundKey='';
function cacheRound(){
 const round=session?.garden?.round||[],key=bee+':'+round.join('|');if(!round.length||key===cachedRoundKey)return;
 const wanted=new Set(round),words=content.words.filter(w=>wanted.has(w.word));
 try{localStorage.setItem('planetTen.pilot.roundCache.v1:'+bee,JSON.stringify({round,words}));}catch{}
 const urls=words.flatMap(w=>Object.values(w.audio||{}).map(c=>new URL(c.url,location.href).href));
 navigator.serviceWorker?.ready.then(reg=>{reg.active?.postMessage({type:'CACHE_ROUND',urls});cachedRoundKey=key;}).catch(()=>{});
}
let herald;
async function connect(token){
 let feed;
 const next=createGameClient({token,fetcher:nativeFetch,onHerald:packet=>{if(client===next&&herald)herald.receive(packet);else feed=packet}});
 const start=await request('session',{},undefined,next);
 if(!start.bee)throw Error('The Google game service needs its latest version.');
 herald?.stop();herald=null;
 client=next;session=start;bee=session.bee;
 void import('/spelling-bee/hive-herald.mjs').then(({startHerald})=>{
  if(client!==next)return;
  herald=startHerald(next,start.bee);
  if(feed)herald.receive(feed);
 }).catch(()=>{});
 openingGarden=location.pathname.endsWith('/flower-garden.html')?{bee,value:start,expires:Date.now()+5000}:null;
 sessionStorage.setItem(authKey,token);sessionStorage.setItem('planetTen.pilot.landingBee',bee);
 const u=new URL(location.href);u.searchParams.set('bee',bee);u.hash='';history.replaceState(null,'',u);
 auxRevision=session.auxRevision;
 let pending;
 try{lastDisk=localStorage.getItem(auxKey());pending=JSON.parse(lastDisk||'null')}catch{}
 auxPacket=pending?.packet||null;auxQueued=pending?.queued||{};
 const baseRevision=auxPacket?.data.revision??pending?.baseRevision;
 if(baseRevision!=null&&baseRevision!==auxRevision){
  if(auxPacket&&auxRevision===baseRevision+1&&JSON.stringify(session.aux[auxPacket.data.channel])===JSON.stringify(auxPacket.data.value)){
   auxPacket=null;
  }else{
   localStorage.setItem(auxKey()+'.conflict-backup',lastDisk);
   auxPacket=null;auxQueued={};notice('Loaded newer progress. An older device copy was kept separately.');
  }
 }
 for(const channel of ['opening','story']){
  const v=auxQueued[channel]||((auxPacket?.data.channel===channel)?auxPacket.data.value:session.aux[channel]);
  if(v){try{localAux(channel,v)}catch{notice('Device storage unavailable. Keep this tab open until saved.')}lastAuxValues[channel]=JSON.stringify(v)}
 }
 if(pending)persistAux();
 const scope='google-v1';
 if(location.pathname.endsWith('/play.html')&&localStorage.getItem('planetTen.pilot.centralOutbox.v1:'+scope+':'+bee)){
  const {recoverProgress}=await import('/spelling-bee/pilot/central-progress.mjs');
  session=await recoverProgress(bee,scope,session,p=>request('player-progress',{bee,...p},p.writeId));
 }
 cacheRound();
 if(hasAux())scheduleAux(1000+Math.random()*12000);
 return session;
}
window.planetTenCloud={changed,saveAux,whenSaved:settled,checkpoint:persistAux,registerGarden(handle){
 garden=handle;return ()=>{if(garden===handle)garden=null};
}};

// Test answers use the live API, never the garden queue.
const unconfirmed=new Set();
async function gameRequest(route,data,id){
 const transaction=route==='hall-question'&&!['first','current','practice'].includes(data.action)
  ||route==='hall-entrance'&&!['inspect','status','travel'].includes(data.action)
  ||route==='player-progress'&&data.action==='next-garden';
 if(!transaction)return request(route,data,id);
 changed();
 const key=route+':'+data.action;
 unconfirmed.add(key);
 const result=await request(route,data,id);
 unconfirmed.delete(key);
 return result;
}
window.fetch=async(input,options={})=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.origin!==location.origin||!u.pathname.startsWith('/api/'))return nativeFetch(input,options);try{const route=u.pathname.slice(5),data=options.body?JSON.parse(options.body):Object.fromEntries(u.searchParams);if(route==='tutorial-audio')return reply(content.scenes[data.scene||'tutorial']||{rows:[]});if(route==='azure-speech')return reply(content.alphabet);if(route==='garden')return reply({scope:'google-v1',words:content.words,sources:{}});if(route==='landing'&&data.code)await connect(data.code.trim());if(!client)return reply({error:'Open your personal bee link to continue.'},401);if(route==='player-progress'&&data.action==='open')return reply(await openGardenSession(data.bee));openingGarden=null;const id=data.writeId||crypto.randomUUID();const result=await gameRequest(route,data,id);if(result.garden){session={...session,...result};cacheRound();}return reply(result);}catch(e){return reply({error:e.message},e.status||503);}};
if('serviceWorker'in navigator)navigator.serviceWorker.register(base+'sw.js',{scope:base}).catch(()=>{});
let feedback,finishing=false;
function changed(){if(feedback&&!finishing)feedback.textContent=''}
function capture(){
 const save=window.planetTenCloud.capturePosition;
 window.planetTenCloud.capturePosition=null;
 save?.();
}
function leave(){
 capture();
 if(hasAux()){persistAux();void flushAux()}
}
window.addEventListener('online',()=>{
 clearTimeout(auxTimer);auxTimer=null;scheduleAux(500+Math.random()*12000);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
window.addEventListener('pagehide',()=>{
 leave();detached=true;clearTimeout(auxTimer);
});
window.addEventListener('pageshow',e=>{if(e.persisted&&detached)location.reload()});
window.addEventListener('beforeunload',e=>{
 if(hasAux()&&!persistAux()){e.preventDefault();e.returnValue=''}
});
function installFinish(){
 const params=new URLSearchParams(location.search);
 if(!bee||params.get('replay')==='1'||params.get('tutorial-replay')==='1')return;
 if(location.pathname.endsWith('/flower-garden.html')&&params.get('source')!=='teacher')return;
 const host=document.querySelector?.('#menu, #diagnostics, #competition, nav#controls');
 if(!host)return;
 const box=document.createElement('div'),button=document.createElement('button');
 button.type='button';button.id='save-finish';button.textContent='Save & finish';
 feedback=document.createElement('span');feedback.setAttribute('role','status');
 feedback.style.cssText='display:block;line-height:1.35;font:600 14px system-ui;max-width:28ch;white-space:normal';
 box.append(button,feedback);
 const heading=host.querySelector('h2,h1,summary');
 const panel=document.getElementById?.('save-panel');
 if(panel)panel.append(box);else if(heading)heading.after(box);else host.append(box);
 button.onclick=async()=>{
  if(finishing)return;
  finishing=true;button.disabled=true;
  feedback.textContent='Saving… Keep this tab open.';
  try{
   if(navigator.onLine===false)throw Error('Offline');
   if(location.pathname.endsWith('/flower-garden.html')&&!garden)throw Error('Loading');
   const video=document.querySelector('#credits');
   if(video&&!video.paused)document.querySelector('#pause')?.click();
   capture();
   await garden?.finish();
   await settled();
   await tail;
   if(unconfirmed.size)throw Error('Retry the last Hall action before closing.');
   if(garden?.pending()||auxBusy||hasAux()||window.planetTenCloud.capturePosition)throw Error('New changes arrived. Try again.');
   feedback.textContent='Checkpoint saved ✓ You can close this tab.';
  }catch(e){
   feedback.textContent=auxBlocked?'Another save exists. Reload to continue.':e.message.includes('Reload')||e.message.includes('Hall action')?e.message:'Keep this tab open. Check your connection and try again.';
  }finally{finishing=false;button.disabled=false}
 };
}

const hash=new URLSearchParams(location.hash.slice(1));const token=hash.get('code')||sessionStorage.getItem(authKey);if(hash.has('code'))history.replaceState(null,'',location.pathname+location.search);
if(token)await connect(token);else if(!location.pathname.endsWith('/play.html')){location.replace('/spelling-bee/pilot/play.html');throw Error('A bee code is required.');}

installFinish();
