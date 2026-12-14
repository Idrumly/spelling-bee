import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {recoverProgress,openProgress} from './central-progress.mjs';
import {createGameClient} from '../google-backend/client.mjs';

const key='planetTen.centralOutbox.v1:google-v1:fake';
function setup(t,value){
 const data=new Map();
 if(value)data.set(key,JSON.stringify(value));
 const localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const events={addEventListener(){},removeEventListener(){}};
 const values={localStorage,window:events,document:{...events,createElement:()=>({setAttribute(){}}),body:{append(){}}}};
 for(const [name,v] of Object.entries(values)){
  const old=Object.getOwnPropertyDescriptor(globalThis,name);
  Object.defineProperty(globalThis,name,{configurable:true,value:v});
  t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]});
 }
 return data;
}
const queued={channel:'garden',value:{seeds:4}};
const recover=(revision,send,writeId='prev')=>recoverProgress('fake','google-v1',{revision,writeId},send);
test('an accepted save with a missing reply advances only the next snapshot',async t=>{
 const disk=setup(t,{packet:{revision:2,writeId:'already'},queued});
 const sent=[];
 await recover(3,async p=>{sent.push(p);return {revision:4}},'already');
 assert.equal(sent.length,1);assert.equal(sent[0].revision,3);assert.deepEqual(sent[0].value,queued.value);
 assert.equal(disk.has(key),false);
});
test('a new tab retries an interrupted request with the same ID',async t=>{
 const disk=setup(t,{queued,baseRevision:2});
 let first;
 await assert.rejects(recover(2,async p=>{first=p;throw Error('lost')}),/lost/);
 assert.ok(first.writeId);assert.equal(JSON.parse(disk.get(key)).packet.writeId,first.writeId);
 await recover(2,async p=>{assert.deepEqual(p,first);return {revision:3}});
 assert.equal(disk.has(key),false);
});
test('stale device changes cannot replace a newer central revision',async t=>{
 const disk=setup(t,{queued,baseRevision:1});
 await assert.rejects(recover(3,assert.fail),/newer save/);
 assert.deepEqual(JSON.parse(disk.get(key+'.conflict-backup')).queued,queued);
 assert.equal(disk.has(key),false);
});
test('routine saves share one staggered timer and store the latest snapshot immediately',async t=>{
 const disk=setup(t),delays=[];
 t.mock.method(globalThis,'fetch',async()=>Response.json({revision:2}));
 t.mock.method(globalThis,'setTimeout',(_,ms)=>{delays.push(ms);return 123});
 for(const n of [0,0.5,0.999]){
  const random=t.mock.method(Math,'random',()=>n);
  const game=await openProgress({bee:'fake',scope:'google-v1'});
  game.save('garden',{seeds:1});game.save('garden',queued.value);
  assert.deepEqual(JSON.parse(disk.get(key)).queued,queued);
  await game.flush();game.dispose();random.mock.restore();
 }
 assert.deepEqual(delays,[15000,35000,54960]);
});
test('only small save requests use keepalive at the network boundary',async()=>{
 const flags=[];
 const client=createGameClient({token:'fake',fetcher:async(_,options)=>{flags.push(options.keepalive);return Response.json({ok:true,data:{}})}});
 await client.request('session');
 await client.request('player-progress',{action:'save'});
 await client.request('aux',{action:'save',value:'🌱'.repeat(16000)});
 assert.deepEqual(flags,[false,true,false]);
});
test('Pages ships the tested modules',async()=>{
 for(const f of ['release/central-progress.mjs','release/bridge.mjs','google-backend/client.mjs']){
  const source=async file=>(await readFile(file,'utf8')).replace(/\r\n/g,'\n');
  assert.equal(await source('docs/'+f.split('/')[1]),await source(f));
 }
});
