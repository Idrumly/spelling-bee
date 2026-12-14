import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs/promises';
import {prepareGarden} from './garden-preload.mjs';
const bridge=(await fs.readFile('release/bridge.mjs','utf8')).replace(/^import .*;\r?\n/,'');
async function boot(storage,fail=false,page='play.html'){
 let sessions=0;
 const handlers={},writes=[];let timer=0;
 const context={URL,URLSearchParams,Response,structuredClone,crypto,console,Promise,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('Full');storage.set(k,v);},removeItem:k=>storage.delete(k)},sessionStorage:{getItem:()=>null,setItem(){}},location:{href:'https://example.test/spelling-bee/play.html#code=test',origin:'https://example.test',pathname:'/spelling-bee/'+page,search:'',hash:'#code=test'},history:{replaceState(){}},navigator:{},document:{createElement:()=>({style:{},setAttribute(){}}),body:{append(){}},addEventListener(){}},setTimeout:(fn,ms)=>ms===100?setTimeout(fn,0):++timer,clearTimeout(){},createGameClient:()=>({request:async(route,data,id)=>{if(route==='session')return{revision:++sessions,bee:'beta',auxRevision:0,aux:{},garden:{round:[]}};writes.push({data,id});return{revision:1};}})};
 context.window={fetch:async()=>({ok:true,json:async()=>({words:[]})}),addEventListener:(n,f)=>handlers[n]=f};
 vm.createContext(context);await vm.runInContext('(async()=>{'+bridge+'})()',context);
 return{cloud:context.window.planetTenCloud,handlers,writes,fetch:context.window.fetch};
}
test('a story survives page navigation, retries with its write ID, and does not warn when backed up',async()=>{
 const disk=new Map(),first=await boot(disk);first.cloud.saveAux('story',{started:true,phase:'credits'});
 let warned=false;first.handlers.beforeunload({preventDefault(){warned=true;}});assert.equal(warned,false);
 assert.equal(JSON.parse(disk.get('planetTen.googleAux.v1:beta')).queued.story.started,true);
 const next=await boot(disk);await next.cloud.whenSaved();assert.equal(next.writes.length,1);assert.equal(next.writes[0].data.value.phase,'credits');assert.ok(next.writes[0].id);assert.equal(disk.has('planetTen.googleAux.v1:beta'),false);
});
test('storage failure retains the leave warning for unsaved checkpoints',async()=>{
 const app=await boot(new Map(),true);app.cloud.saveAux('story',{started:true});let warned=false;
 app.handlers.beforeunload({preventDefault(){warned=true;}});assert.equal(warned,true);assert.equal(app.cloud.checkpoint(),false);
});
test('garden preloading waits for buffered playback, uses low priority, and reuses cache',async()=>{
 const saved={};for(const key of ['navigator','window','document','location','caches','fetch'])saved[key]=Object.getOwnPropertyDescriptor(globalThis,key);
 const handlers={},items=new Map(),requests=[];
 const video={paused:false,seeking:false,currentTime:0,buffered:{length:1,start:()=>0,end:()=>5},addEventListener:(n,f)=>handlers[n]=f,removeEventListener(){}};
 try{
  for(const [key,value]of Object.entries({navigator:{},window:{addEventListener(){}},document:{hidden:false},location:{href:'https://example.test/spelling-bee/adventure.html'},caches:{open:async()=>({match:async u=>items.get(u),put:async(u,r)=>items.set(u,r)})},fetch:async(u,o)=>{requests.push({u,o});return{ok:true};}}))Object.defineProperty(globalThis,key,{value,configurable:true});
  prepareGarden(video);await handlers.timeupdate();assert.equal(requests.length,0);
  video.buffered.end=()=>30;await handlers.timeupdate();assert.equal(requests.length,1);assert.equal(requests[0].o.priority,'low');
  prepareGarden(video);await handlers.timeupdate();assert.equal(requests.length,1);
  video.paused=true;await handlers.timeupdate();assert.equal(requests.length,1);
 }finally{for(const [key,descriptor]of Object.entries(saved))if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
});

test('Only the immediate matching garden open reuses the session read',async()=>{
 const app=await boot(new Map(),false,'flower-garden.html');
 const open=async bee=>(await (await app.fetch('/api/player-progress',{body:JSON.stringify({action:'open',bee})})).json()).revision;
 assert.equal(await open('beta'),1);
 assert.equal(await open('beta'),2);
 const tutorial=await boot(new Map(),false,'tutorial-opening.html');
 const result=await tutorial.fetch('/api/player-progress',{body:JSON.stringify({action:'open',bee:'beta'})});
 assert.equal((await result.json()).revision,2);
});
