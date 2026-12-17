import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,baseline,discoveries,packet} from '../google-backend/domain/hive-herald.mjs';
import {inbox,startHerald} from '../docs/hive-herald.mjs';
import {createGameClient} from '../docs/client.mjs';
const empty={flowers:[],seeds:0};
const track=flowers=>({flowers,seeds:flowers.length});
test('silent baseline, parallel firsts, colour and hundred-seed crossing',()=>{
 const base=baseline('a',[{seeds:98,flowers:['0-original']}]);
 assert.deepEqual(base.events,[]);
 const same=discoveries(empty,track(['0-original','1-original','1-blue']),100);
 const result=advance(base,[same,same],110);
 assert.deepEqual(result.events.map(e=>e.type),['species','colour','seeds']);
 assert.equal(result.events.at(-1).total,100);
 assert.equal(result.total,104);
 assert.equal(packet(result,300100).events.length,0);
 assert.equal(advance(base,[same],300100).events.length,0);
});
test('gold is personal, two collectors can both celebrate but repeats cannot',()=>{
 const gold=track(['2-original','2-gold']);
 const delta=discoveries(track(['2-original']),gold,100);
 const feed=advance(baseline('x',[]),[delta,delta,discoveries(gold,gold,101)],102);
 assert.deepEqual(feed.events.map(e=>[e.type,e.classFirst]),[['gold',true],['gold',false]]);
});
test('32 and 160 completions fire on the crossing only',()=>{
 const all=Array.from({length:32},(_,i)=>['original','blue','rose','violet','gold'].map(c=>i+'-'+c)).flat();
 const last=track(all),almost=track(all.slice(0,-5));
 const delta=discoveries(almost,last,200);
 const feed=advance(baseline('h',[almost]),[delta,discoveries(last,last,201)],202);
 for(const t of ['species-complete','journal-complete'])assert.equal(feed.events.filter(e=>e.type===t).length,1);
});
test('inbox survives refresh, prioritizes gold, isolates classes and expires offline',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 let now=1;
 const p=packet(advance(baseline('x',[]),[discoveries(empty,track(['2-original','2-gold']),10)],10),10);
 const first=inbox(storage,()=>now);first.receive(p);assert.equal(first.take().type,'gold');
 const next=inbox(storage,()=>now);next.receive(p);assert.equal(next.take().type,'species');
 next.receive(p);assert.equal(next.take(),undefined);
 next.receive({...p,hive:'y'});assert.equal(next.take().type,'gold');now+=300001;assert.equal(next.take(),undefined);
});
test('failed feed callback cannot invalidate a game response',async()=>{
 const c=createGameClient({token:'fake',onHerald:()=>{throw Error()},fetcher:async()=>Response.json({ok:true,herald:{events:[]},data:{revision:9}})});
 assert.equal((await c.request('session')).revision,9);
});
test('hidden tabs stop polling and failures back off independently',async t=>{
 const handlers={},jobs=new Map();let id=0,calls=0;
 const host={addEventListener:(name,f)=>handlers[name]=f,removeEventListener:name=>delete handlers[name],hidden:false};
 globalThis.window=globalThis.document=host;
 t.after(()=>{delete globalThis.document;delete globalThis.window});
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{jobs.set(++id,{fn,ms});return id});
 t.mock.method(globalThis,'clearTimeout',key=>jobs.delete(key));
 const h=startHerald({async request(){calls++;throw Error()}});
 assert.ok(jobs.get(id).ms<=13500);
 host.hidden=true;handlers.visibilitychange();assert.equal(jobs.size,0);
 host.hidden=false;handlers.visibilitychange();await jobs.get(id).fn();
 assert.equal(calls,1);assert.ok(jobs.get(id).ms>=57000);h.stop();assert.equal(jobs.size,0);
});

test('only the discovering bee hears Sizzle and receives personal credit',()=>{
 const garden=n=>track(Array.from({length:n},(_,i)=>i+'-original'));
 const before=garden(19),after=garden(20);
 const delta={...discoveries(before,after,120,27),owner:'origin'};
 const feed=advance(baseline('demo',[before]),[delta],123);
 const own=packet(feed,125,'origin'),peer=packet(feed,125,'peer');
 assert.deepEqual(own.events.map(e=>e.type).sort(),['interception','species']);
 assert.ok(own.events.every(e=>e.mine));
 assert.deepEqual(peer.events.map(e=>e.type),['species']);
 assert.ok(!peer.events[0].mine);
 assert.ok(!JSON.stringify([own,peer]).includes('owner'));
 assert.equal(discoveries(after,after,124,27).warning,false);
 assert.equal(discoveries(garden(26),garden(27),125,27).warning,true);
 assert.equal(discoveries(garden(27),garden(28),126,27).warning,false);
});

test('journal milestones select separate captioned takes for both villains',async()=>{
 const {announcement,transmission}=await import('../docs/herald-display.mjs');
 const ids=new Set();
 for(const late of [false,true]){
  const n=late?26:19;
  const garden=n=>track(Array.from({length:n},(_,i)=>i+'-original'));
  const change={...discoveries(garden(n),garden(n+1),120,27),owner:'bee'};
  const feed=advance(baseline('x',[garden(n)]),[change],121);
  const event=packet(feed,122,'bee').events.find(e=>e.type==='interception');
  assert.equal(event.late,late);
  const speakers=new Set();
  for(const roll of [0,.5,.999]){
   const take=transmission(event.late,()=>roll);
   speakers.add(take.speaker);ids.add(take.id);
   assert.equal(announcement({...event,take}).slice(1).join(''),take.text);
   assert.doesNotMatch(take.text,/\[|\b(she|her|hers)\b/i);
   if(late)assert.doesNotMatch(take.text,/Twenty/);
  }
  assert.equal(speakers.size,2);
 }
 assert.equal(ids.size,6);
});
