import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {createRecorder,isWrite} from './recorder.mjs';
import {createGameClient} from '../google-backend/client.mjs';
import {performanceSummary,exportSamples} from '../docs/teacher/performance.mjs';
const ctx={};
vm.runInNewContext(fs.readFileSync('google-backend/record.gs','utf8'),ctx);
const encode=ctx.encodeGameSave_;
test('diagnostics are bounded, ignore free text, and yield space to the game',()=>{
 let state={aux:{opening:{stage:'weeds'}}};
 const packet={scene:'Tutorial',fps:28,load:5210,errors:'a name',save:-1,device:'secret',url:'secret'};
 for(let i=0;i<60;i++)state=JSON.parse(encode(state,packet));
 assert.equal(state.samples.length,48);
 assert.equal(state.samples[0].milestone,'weeds');
 assert.equal(state.samples[0].errors,0);assert.equal(state.samples[0].save,0);
 assert.ok(!JSON.stringify(state).includes('secret'));
 state.large='x'.repeat(239800);
 assert.equal(JSON.parse(encode(state,packet)).samples,undefined);
 assert.ok(encode(state,packet).length<=240000);
 assert.deepEqual(JSON.parse(encode({seed:1},{scene:'secret'})),{seed:1});
});
test('only visible rendered frames count and in-flight errors survive the next acknowledgement',t=>{
 const handlers={};let time=1200;
 globalThis.window=globalThis.document={hidden:false,addEventListener:(name,cb)=>handlers[name]=cb};
 t.after(()=>{delete globalThis.window;delete globalThis.document});
 const rec=createRecorder('flower-garden.html',()=>time);
 rec.ready();rec.frame();
 for(let i=0;i<25;i++){time+=40;rec.frame()}
 handlers.visibilitychange();time+=9000;rec.frame();
 const batch=rec.measure();assert.equal(batch.packet.fps,25);assert.equal(batch.packet.load,1200);
 rec.failed();handlers.error({message:'secret'});handlers.webglcontextlost();batch.commit(3400);
 const next=rec.measure().packet;
 assert.equal(next.fps,0);assert.equal(next.save,3400);assert.equal(next.errors,1);
 assert.equal(next.graphics,1);assert.equal(next.failures,1);
 assert.equal(createRecorder('teacher.html'),undefined);
});
test('measurements leave the game transaction and retry identity unchanged',async()=>{
 const requests=[];
 const c=createGameClient({token:'fake',fetcher:async(u,o)=>{requests.push(JSON.parse(o.body));return Response.json({ok:true,data:{}})}});
 const d={action:'save',value:{n:42}};
 assert.ok(isWrite('aux',d.action));assert.ok(!isWrite('hall-question','current'));
 await c.request('aux',d,'same',{fps:28});
 await c.request('aux',d,'same',{fps:17});
 for(const r of requests){assert.deepEqual(r.data,d);assert.equal(r.requestId,'same')}
 assert.equal(requests[0].metrics.fps,28);
});
test('teacher view shows fresh samples only and export excludes class labels and secrets',()=>{
 const now=Date.now();
 const row={scene:'Garden',at:now,save:5500,fps:18,failures:1,errors:2,graphics:1,load:4000,milestone:''};
 const bees=[{id:'5f-01',label:'XX',code:'secret',samples:[{...row,at:now-310000},row]}];
 const data=performanceSummary(bees,now);
 assert.equal(data.groups.get('5f-01').watch,true);
 assert.equal(data.numbers[4][0],3);
 const report=exportSamples(bees);assert.equal(report.split('\n').length,3);
 assert.doesNotMatch(report,/XX|secret/);
});
test('Pages ships the recorder and counts real render calls',()=>{
 assert.equal(fs.readFileSync('docs/recorder.mjs','utf8'),fs.readFileSync('release/recorder.mjs','utf8'));
 for(const f of ['exploration-world','hall-shell','hall-entrance-world'])assert.match(fs.readFileSync('docs/'+f+'.mjs','utf8'),/renderer\.render\(scene,camera\);[^\n]*beeMetrics\?\.frame/);
});
