import test from 'node:test';import assert from 'node:assert/strict';
import {createGameService} from './game-service.mjs';import {transact} from './transaction.mjs';
const names=['hive',...Array.from({length:90},(_,i)=>'word'+i)];
const words=names.map(word=>({word,sentence:'A sentence',definition:'A definition',partOfSpeech:'noun',wordHistory:'A history',audio:Object.fromEntries(['flowerPrompt','sentence','definition','partOfSpeech','wordHistory'].map(k=>[k,{url:'/media/'+word+'-'+k+'.mp3'}]))}));
function fixture(){let id=0,time=1000000;const service=createGameService({words,uuid:()=> 'id-'+(++id),now:()=>time,random:()=>.3});let state=service.fresh('pilot-bee');return {service,get state(){return state;},tick(){time+=240000;},call(route,data,id='request-'+String(++idCounter).padStart(16,'0')){const result=transact(service,state,{route,data,requestId:id,payloadHash:JSON.stringify({route,data})});state=result.state;return result.result;}};}
let idCounter=0;
function collect(f){const g=structuredClone(f.state.garden);for(const word of g.round){g.studies[word]={listened:['human','sentence','definition','partOfSpeech','wordHistory','show'],shown:true,streak:3,settled:true};g.collection[word]={at:1};}return f.call('player-progress',{action:'save',channel:'garden',revision:f.state.revision,writeId:'collected',value:g});}
function complete(f,wrong=false){const scan=f.call('hall-entrance',{action:'scan'});const a=f.state.attempts.find(a=>a.id===scan.attempt.id);for(let i=0;i<a.words.length;i++)f.call('hall-question',{action:'submit',attemptId:a.id,position:i,answer:wrong&&i===0?'wrong':a.words[i].word});return f.call('hall-question',{action:'current',attemptId:a.id});}
test('garden ownership, immutable round and server-owned rewards',()=>{const f=fixture();assert.equal(f.state.garden.round[0],'hive');assert.equal(new Set(f.state.garden.round).size,10);assert.throws(()=>f.call('player-progress',{action:'save',channel:'garden',revision:0,value:{...f.state.garden,round:['hive']}}),/Keep this garden/);const g=structuredClone(f.state.garden);g.collection[g.round[1]]={at:1};assert.throws(()=>f.call('player-progress',{action:'save',channel:'garden',revision:0,value:g}),/Finish the clues/);const saved=collect(f);assert.equal(saved.garden.balance,80);assert.equal(Object.keys(saved.garden.collection).length,10);});
test('duplicate writes do not duplicate prizes and stale writes cannot overwrite',()=>{const f=fixture();collect(f);const data={action:'save',channel:'garden',revision:f.state.revision,value:{...f.state.garden,balance:99999},writeId:'same'};f.call('player-progress',data,'long-request-id-001');f.call('player-progress',data,'long-request-id-001');assert.equal(f.state.garden.balance,80);assert.throws(()=>f.call('player-progress',{...data,writeId:'stale'}),/another tab/);assert.throws(()=>f.call('player-progress',{...data,value:{}},'long-request-id-001'),/reused/);});
test('scanner fee, perfect prize and next garden happen once',()=>{const f=fixture();collect(f);const s=f.call('hall-entrance',{action:'scan'},'scanner-request-001');f.call('hall-entrance',{action:'scan'},'scanner-request-001');f.call('hall-entrance',{action:'scan'});assert.equal(f.state.garden.balance,70);const done=complete(f);assert.equal(done.score,10);assert.equal(done.prizeHalfHexes,60);assert.equal(done.balanceHalfHexes,130);f.call('hall-question',{action:'current',attemptId:s.attempt.id});assert.equal(f.state.garden.balance,130);f.call('player-progress',{action:'next-garden',attemptId:s.attempt.id});assert.equal(f.state.garden.roundNumber,2);assert.ok(f.state.garden.round.every(w=>!f.state.gardens[0].words.includes(w)));});
test('failed answers retain all ten words, no prize and practice shows only missed words',()=>{const f=fixture();collect(f);const done=complete(f,true);assert.equal(done.status,'needs-practice');assert.equal(done.prizeHalfHexes,0);assert.deepEqual(done.missed,[0]);assert.ok(f.call('hall-question',{action:'practice',attemptId:done.attemptId,position:0}).word);assert.throws(()=>f.call('hall-question',{action:'practice',attemptId:done.attemptId,position:1}),/between tests/);const old=f.state.attempts[0].words.map(w=>w.word).sort();const retry=f.call('hall-entrance',{action:'scan'});assert.deepEqual(f.state.attempts.find(a=>a.id===retry.attempt.id).words.map(w=>w.word).sort(),old);});
test('question response has no spelling or clue text; first submitted answer wins',()=>{const f=fixture();collect(f);const scan=f.call('hall-entrance',{action:'scan'}),id=scan.attempt.id;const q=f.call('hall-question',{action:'current',attemptId:id});assert.deepEqual(Object.keys(q).sort(),['attemptId','audio','colour','complete','position','species','wordCount'].sort());f.call('hall-question',{action:'submit',attemptId:id,position:0,answer:'wrong'});f.call('hall-question',{action:'submit',attemptId:id,position:0,answer:f.state.attempts[0].words[0].word});assert.equal(f.state.attempts[0].words[0].correct,false);});
test('30 mastered words open the hall but the library movie must finish before another scan',()=>{const f=fixture();for(let i=0;i<3;i++){collect(f);const result=complete(f);f.call('player-progress',{action:'next-garden',attemptId:result.attemptId});}assert.equal(f.service.milestones(f.state).completedWords,30);collect(f);assert.throws(()=>f.call('hall-entrance',{action:'scan'}),/library/);f.call('library-memory',{action:'start'});assert.throws(()=>f.call('library-memory',{action:'complete'}),/finish/);f.tick();f.call('library-memory',{action:'complete'});assert.ok(f.call('hall-entrance',{action:'scan'}).attempt);});
test('opening checkpoint saves do not invalidate an in-progress garden save',()=>{const f=fixture();f.call('aux',{action:'save',channel:'opening',revision:0,value:{stage:'weeds',weeds:[0]}});assert.equal(f.state.revision,0);assert.equal(f.state.auxRevision,1);collect(f);assert.equal(f.state.aux.opening.stage,'weeds');});

test('server assignment changes wait for the next garden and duplicates keep that garden',()=>{
 const f=fixture();collect(f);const done=complete(f),before=structuredClone(f.state),id='assignment-update-001';let counter=0;
 const latestSettings={assigned:['sd2:word89'],needs:[{key:'sd2:word89',occurrences:1}],path:{enabled:true,classGrade:3,currentGrade:3,preset:'grade-level',stage:'confidence',automatic:false,maxGrade:4}};
 const service=createGameService({words:words.map(w=>({...w,profile:{maxGrade:2},levelApproved:true})),latestSettings,uuid:()=> 'new-'+(++counter)});
 assert.deepEqual(service.handle(before,'session').garden.round,f.state.garden.round);
 const req={route:'player-progress',data:{action:'next-garden',attemptId:done.attemptId},requestId:id,payloadHash:'same'};
 const next=transact(service,before,req);assert(next.state.garden.round.includes('word89'));assert.deepEqual(before.settings,f.state.settings);assert.equal(before.garden.roundNumber,1);
 assert.equal(transact(service,next.state,req).changed,false);
 assert.deepEqual(service.handle(next.state,'player-progress',req.data).garden.round,next.state.garden.round);
});

test('opening the test on a second device resumes after the last submitted answer with no second fee',()=>{
 const f=fixture();collect(f);
 const attemptId=f.call('hall-entrance',{action:'scan'}).attempt.id;
 const balance=f.state.garden.balance;
 for(let i=0;i<4;i++)f.call('hall-question',{action:'submit',attemptId,position:i,answer:f.state.attempts[0].words[i].word});
 const restored=JSON.parse(JSON.stringify(f.state));
 const service=createGameService({words,uuid:()=> 'fresh-device',random:()=>.3});
 assert.equal(service.handle(restored,'hall-entrance',{action:'scan'}).attempt.id,attemptId);
 assert.equal(service.handle(restored,'hall-question',{action:'current',attemptId}).position,4);
 assert.equal(restored.attempts.length,1);assert.equal(restored.garden.balance,balance);
});
test('newly finished tests carry the adaptive rule for replay',()=>{
 const f=fixture();collect(f);complete(f);assert.equal(f.state.attempts.at(-1).challengeRule,2);
});

test('sentence prompt follows a twice-missed word across shuffles without revealing answers',()=>{
 const f=fixture();collect(f);
 const [hard,once]=f.state.garden.round;
 for(let round=1;round<=4;round++){
  const id=f.call('hall-entrance',{action:'scan'}).attempt.id;
  const attempt=f.state.attempts.find(a=>a.id===id);
  for(const [position,{word}] of attempt.words.entries()){
   const q=f.call('hall-question',{action:'current',attemptId:id});
   assert.equal(!!q.suggestClue,round>=3&&word===hard);
   assert.equal(q.word,undefined);
   assert.equal(q.submitted,undefined);
   f.call('hall-question',{action:'submit',attemptId:id,position,answer:word===hard||(round===1&&word===once)?'wrong':word});
  }
 }
});
