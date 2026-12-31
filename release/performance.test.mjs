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
 for(const f of ['exploration-world','hall-shell','hall-entrance-world'])assert.match(fs.readFileSync('docs/'+f+'.mjs','utf8'),/renderer\.render\((?:secret\?\.scene\|\|)?scene,camera\);[^\n]*beeMetrics\?\.frame/);
});

test('typing and idle time are not animation, but a visible 1.2 second freeze is',t=>{
 let time=0,hide;
 globalThis.window=globalThis.document={hidden:false,addEventListener:(k,fn)=>{if(k==='visibilitychange')hide=fn}};
 t.after(()=>{delete globalThis.window;delete globalThis.document});
 const r=createRecorder('hall-shell.html',()=>time);
 r.frame();for(let i=0;i<50;i++){time+=20;r.frame()}
 r.idle();
 for(let i=0;i<8;i++){time+=450;r.frame(false)}
 time+=6000;r.frame();
 const q=r.timer('question');time+=120;q();r.idle();
 const a=r.measure();assert.equal(a.packet.fps,50);assert.equal(a.packet.stalls,0);assert.equal(a.packet.questionMs,120);
 const f=r.timer('flower',3);time+=720;f();r.frame();time+=1200;r.frame();
 a.commit(180);
 const b=r.measure();assert.equal(b.packet.stalls,1);assert.equal(b.packet.worstMs,1200);
 assert.equal(b.packet.flowerMs,720);assert.equal(b.packet.species,4);
 const next=r.timer('flower',0);time+=300;next(true);b.commit(250);
 const c=r.measure();assert.equal(c.packet.flowerMs,300);assert.equal(c.packet.fallback,1);c.commit(100);
 const hidden=r.timer('flower',22);hide();time+=9000;hide();hidden();r.frame();
 const d=r.measure().packet;assert.equal(d.frames,0);assert.equal(d.flowerMs,0);
});
test('bounded numeric metrics pass both save filters and separate the latest scene in the dashboard',()=>{
 const packet={scene:'Hall',v:2,activeMs:2000,frames:60,fps:30,stalls:1,worstMs:125,flowerMs:2600,species:1,questionMs:180,url:'secret',fallback:'secret'};
 const stored=JSON.parse(encode({},packet)).samples[0];
 if(fs.existsSync('cloud/service.mjs')){
 const source=fs.readFileSync('cloud/service.mjs','utf8');
 const state={};vm.runInNewContext(source.slice(source.indexOf('function sample('),source.indexOf('\n}',source.indexOf('function sample('))+2)+';sample(state,packet,at)',{state,packet,at:stored.at});
 assert.deepEqual(JSON.parse(JSON.stringify(state.samples[0])),stored);
 }
 assert.equal(stored.fallback,0);assert.equal(stored.url,undefined);
 const bees=[{id:'5f-01',samples:[{...stored,scene:'Garden',fps:10},{...stored,v:1,fps:12},stored]}];
 const g=performanceSummary(bees,stored.at).groups.get('5f-01');
 assert.equal(g.cells[1],30);assert.equal(g.cells.at(-1),'Flower');
 assert.match(exportSamples(bees),/lumenfrond/);
});
