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
 const delta={...discoveries(before,after,120),owner:'origin'};
 const feed=advance(baseline('demo',[before]),[delta],123);
 const own=packet(feed,125,'origin'),peer=packet(feed,125,'peer');
 assert.deepEqual(own.events.map(e=>e.type).sort(),['interception','species']);
 assert.ok(own.events.every(e=>e.mine));
 assert.deepEqual(peer.events.map(e=>e.type),['species']);
 assert.ok(!peer.events[0].mine);
 assert.ok(!JSON.stringify([own,peer]).includes('owner'));
 assert.equal(own.events.find(e=>e.type==='interception').milestone,20);
});

test('existing journals catch up once per newly earned seed, including duplicate colours',()=>{
 const saved={flowers:Array.from({length:43},(_,i)=>i%32+'-'+(i>=32?'blue':'original')),seeds:48};
 const next={...saved,seeds:49};
 assert.equal(discoveries(saved,saved,1).milestone,0);
 assert.equal(discoveries(saved,next,2).milestone,20);
 assert.equal(discoveries(next,{...next,seeds:50},3,20).milestone,40);
 assert.equal(discoveries(next,{...next,seeds:50},4,40).milestone,0);
});

test('distinct colour combinations unlock the right recording and caption in order',async()=>{
 const {announcement,transmission}=await import('../docs/herald-display.mjs');
 const garden=n=>track(Array.from({length:n},(_,i)=>i%32+'-'+['original','blue','violet','rose','gold'][Math.floor(i/32)]));
 let last=0;
 for(let n=1;n<=160;n++){
  const before=garden(n-1),after=garden(n);
  const change={...discoveries(before,after,120,last),owner:'bee'};
  const index=[20,40,60,80,120,140].indexOf(n);
  if(index<0){assert.equal(change.milestone,0);continue}
  last=change.milestone;
  const feed=advance(baseline('x',[before]),[change],121);
  const event=packet(feed,122,'bee').events.find(e=>e.type==='interception');
  assert.equal(event.milestone,n);
  const take=transmission(n);
  assert.equal(take.id,'HH0'+(index+1));
  assert.equal(announcement({...event,take}).slice(1).join(''),take.text);
  assert.doesNotMatch(take.text,/\[|\b(she|her|hers)\b/i);
  if(n===20)assert.equal(take.speaker,'sizzle');
  if(n===40)assert.match(take.text,/Forty flowers.*consequences of your actions\./);
 }
});
