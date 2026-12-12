import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs/promises';
test('round audio is fetched once, reused locally, and excludes foreign URLs',async()=>{
 const handlers={},items=new Map(),fetched=[];const cache={match:async u=>items.get(u),put:async(u,r)=>items.set(u,r),keys:async()=>[...items.keys()],delete:async u=>items.delete(u)};
 const context={URL,self:{location:{origin:'https://example.test'},addEventListener:(n,f)=>handlers[n]=f},caches:{open:async()=>cache},fetch:async u=>{fetched.push(u);return {ok:true,status:200,clone(){return this;}};}};
 vm.runInNewContext(await fs.readFile('release/sw.js','utf8'),context);
 const urls=Array.from({length:50},(_,i)=>'https://example.test/spelling-bee/media/'+i+'.mp3');let pending;handlers.message({data:{type:'CACHE_ROUND',urls:[...urls,urls[0],'https://other.test/audio.mp3']},waitUntil:p=>pending=p});await pending;assert.equal(fetched.length,50);
 handlers.message({data:{type:'CACHE_ROUND',urls},waitUntil:p=>pending=p});await pending;assert.equal(fetched.length,50);
 handlers.fetch({request:{url:urls[0],method:'GET'},respondWith:p=>pending=p});await pending;assert.equal(fetched.length,50);
});
