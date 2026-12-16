import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs/promises';

async function harness(){
 const handlers=[],stored=new Map(),origin='https://example.test';
 let downloads=0;
 const cache={
  match:async request=>stored.get(request.url)?.clone(),
  put:async(request,response)=>stored.set(request.url,response),
  keys:async()=>[...stored.keys()],delete:async url=>stored.delete(url)
 };
 const context={URL,self:{location:{origin},addEventListener:(event,f)=>{if(event==='fetch')handlers.push(f)}},
  caches:{open:async()=>cache},fetch:async()=>new Response('asset '+(++downloads))};
 const source=await fs.readFile('release/sw.js','utf8');
 assert.equal(source,await fs.readFile('docs/sw.js','utf8'));
 vm.runInNewContext(source,context);
 return async (file,options={})=>{
  const request=new Request(new URL(file,origin+'/spelling-bee/'),options);
  let pending,reply;
  for(const fn of handlers)fn({request,respondWith:p=>reply=p,waitUntil:p=>pending=p});
  await pending;
  return (await reply)?.text();
 };
}

test('Garden art is reusable, version-sensitive and bounded',async()=>{
 const get=await harness(),file='assets/plants/test.glb?v=1';
 assert.equal(await get(file),'asset 1');
 assert.equal(await get(file),'asset 1');
 assert.equal(await get(file+'2'),'asset 2');
 await get('assets/lanternwhorl/lanternwhorl-botanical.glb?v=2');
 await get('assets/lumenfrond/lumenfrond.glb?v=1');
 for(let i=0;i<28;i++)await get('assets/plants/'+i+'.glb');
 assert.equal(await get(file),'asset 1');
 await get('assets/plants/extra.glb');
 assert.equal(await get(file),'asset 34');
});
test('Game code, API, movies, partial data and private requests bypass the art cache',async()=>{
 const get=await harness(),file='assets/good-bees/clover-v1.glb';
 for(const u of ['play.html','client.mjs','student-content.json','/api/player-progress','movies/prologue.mp4','https://other.test/spelling-bee/'+file])assert.equal(await get(u),undefined);
 for(const o of [{method:'POST'},{headers:{Range:'bytes=0-1'}},{cache:'no-store'}])assert.equal(await get(file,o),undefined);
});
