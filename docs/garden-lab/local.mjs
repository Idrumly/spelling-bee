import {createGameService} from './google-backend/game-service.mjs';
const content=await fetch('/spelling-bee/student-content.json').then(r=>r.json());
const bee='moonbloom-lab',scope='garden-lab-v1',key='planetTen.lab.v1';
const params=new URLSearchParams(location.search);params.set('bee',bee);params.set('source','teacher');history.replaceState(null,'',location.pathname+'?'+params);
const service=createGameService({words:content.words,uuid:()=>crypto.randomUUID()});
window.labWins=Number(localStorage.getItem('gardenLabAge'))||0;
window.planetTenCloud={saveAux(){},whenSaved:async()=>{},changed(){},registerGarden(){return ()=>{}}};
const original=window.fetch.bind(window);
window.fetch=async(input,options={})=>{
 const url=new URL(input.url||input,location.href);
 if(url.origin!==location.origin||!url.pathname.startsWith('/api/'))return original(input,options);
 const route=url.pathname.slice(5),d=options.body?JSON.parse(options.body):Object.fromEntries(url.searchParams);
 try{
  if(route==='tutorial-audio')return Response.json(content.scenes[d.scene||'tutorial']||{rows:[]});
  if(route==='azure-speech')return Response.json(content.alphabet);
  if(route==='garden')return Response.json({scope,words:content.words,sources:{}});
  const state=JSON.parse(localStorage.getItem(key)||'null')||service.fresh(bee);
  const result=service.handle(state,route,{...d,bee});
  if(route==='hall-entrance'&&d.action==='status'&&params.get('room')==='vestibule')result.hallUnlocked=false;
  localStorage.setItem(key,JSON.stringify(state));
  return Response.json({...result,restorationWins:window.labWins});
 }catch(e){console.error(route,e.message);return Response.json({error:e.message},{status:e.status||500})}
};
window.addEventListener('pagehide',()=>window.planetTenCloud.capturePosition?.());
