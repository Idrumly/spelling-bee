import test from 'node:test';import assert from 'node:assert/strict';
import {createGameService} from './game-service.mjs';import {transact} from './transaction.mjs';
const names=['hive',...Array.from({length:90},(_,i)=>'word'+i)];
const words=names.map(word=>({word,sentence:'A sentence',definition:'A definition',partOfSpeech:'noun',wordHistory:'A history',audio:Object.fromEntries(['flowerPrompt','sentence','definition','partOfSpeech','wordHistory'].map(k=>[k,{url:'/media/'+word+'-'+k+'.mp3'}]))}));
function fixture(wordsForTest=words,existing){let id=existing?existing.gardens.length*1000:0,time=1000000;const service=createGameService({words:wordsForTest,uuid:()=> 'id-'+(++id),now:()=>time,random:()=>.3});let state=existing||service.fresh('pilot-bee');return {service,get state(){return state;},tick(){time+=240000;},call(route,data,id='request-'+String(++idCounter).padStart(16,'0')){const result=transact(service,state,{route,data,requestId:id,payloadHash:JSON.stringify({route,data})});state=result.state;return result.result;}};}
let idCounter=0;
function collect(f){const g=structuredClone(f.state.garden);for(const word of g.round){g.studies[word]={listened:['human','sentence','definition','partOfSpeech','wordHistory','show'],shown:true,streak:3,settled:true};g.collection[word]={at:1};}return f.call('player-progress',{action:'save',channel:'garden',revision:f.state.revision,writeId:'collected',value:g});}
function complete(f,wrong=false){const scan=f.call('hall-entrance',{action:'scan'});const a=f.state.attempts.find(a=>a.id===scan.attempt.id);for(let i=0;i<a.words.length;i++)f.call('hall-question',{action:'submit',attemptId:a.id,position:i,answer:wrong&&i===0?'wrong':a.words[i].word});return f.call('hall-question',{action:'current',attemptId:a.id});}
test('garden ownership, immutable round and server-owned rewards',()=>{const f=fixture();assert.equal(f.state.garden.round[0],'hive');assert.equal(new Set(f.state.garden.round).size,10);assert.throws(()=>f.call('player-progress',{action:'save',channel:'garden',revision:0,value:{...f.state.garden,round:['hive']}}),/Keep this garden/);const g=structuredClone(f.state.garden);g.collection[g.round[1]]={at:1};assert.throws(()=>f.call('player-progress',{action:'save',channel:'garden',revision:0,value:g}),/Finish the clues/);const saved=collect(f);assert.equal(saved.garden.balance,80);assert.equal(Object.keys(saved.garden.collection).length,10);});
test('duplicate writes do not duplicate prizes and stale writes cannot overwrite',()=>{const f=fixture();collect(f);const data={action:'save',channel:'garden',revision:f.state.revision,value:{...f.state.garden,balance:99999},writeId:'same'};f.call('player-progress',data,'long-request-id-001');f.call('player-progress',data,'long-request-id-001');assert.equal(f.state.garden.balance,80);assert.throws(()=>f.call('player-progress',{...data,writeId:'stale'}),/another tab/);assert.throws(()=>f.call('player-progress',{...data,value:{}},'long-request-id-001'),/reused/);});
test('scanner fee, perfect prize and next garden happen once',()=>{const f=fixture();collect(f);const s=f.call('hall-entrance',{action:'scan'},'scanner-request-001');f.call('hall-entrance',{action:'scan'},'scanner-request-001');f.call('hall-entrance',{action:'scan'});assert.equal(f.state.garden.balance,70);const done=complete(f);assert.equal(done.score,10);assert.equal(done.prizeHalfHexes,60);assert.equal(done.balanceHalfHexes,130);f.call('hall-question',{action:'current',attemptId:s.attempt.id});assert.equal(f.state.garden.balance,130);const next=f.call('player-progress',{action:'next-garden',attemptId:s.attempt.id});assert.equal(next.restorationWins,1);assert.equal(f.state.garden.roundNumber,2);assert.ok(f.state.garden.round.every(w=>!f.state.gardens[0].words.includes(w)));});
test('failed answers retain all ten words, no prize and practice shows only missed words',()=>{const f=fixture();collect(f);const done=complete(f,true);assert.equal(done.status,'needs-practice');assert.equal(done.prizeHalfHexes,0);assert.deepEqual(done.missed,[0]);assert.ok(f.call('hall-question',{action:'practice',attemptId:done.attemptId,position:0}).word);assert.throws(()=>f.call('hall-question',{action:'practice',attemptId:done.attemptId,position:1}),/between tests/);const old=f.state.attempts[0].words.map(w=>w.word).sort();const retry=f.call('hall-entrance',{action:'scan'});assert.deepEqual(f.state.attempts.find(a=>a.id===retry.attempt.id).words.map(w=>w.word).sort(),old);});
test('question response has no spelling or clue text; first submitted answer wins',()=>{const f=fixture();collect(f);const scan=f.call('hall-entrance',{action:'scan'}),id=scan.attempt.id;const q=f.call('hall-question',{action:'current',attemptId:id});assert.deepEqual(Object.keys(q).sort(),['attemptId','audio','colour','complete','position','species','wordCount','trackClues'].sort());f.call('hall-question',{action:'submit',attemptId:id,position:0,answer:'wrong'});f.call('hall-question',{action:'submit',attemptId:id,position:0,answer:f.state.attempts[0].words[0].word});assert.equal(f.state.attempts[0].words[0].correct,false);});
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
  if(round>=3){
   const last=f.state.attempts.at(-1),position=last.words.findIndex(w=>w.word===hard);
   assert.throws(()=>f.call('hall-entrance',{action:'scan'}),/Ritual/);
   for(let turn=0;turn<3;turn++)f.call('hall-question',{action:'recall',position,turn,attemptId:last.id,sentence:true,answer:hard});
  }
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

test('ritual saves partial streaks, resets only one word and charges only at scan',()=>{
 const f=fixture();collect(f);complete(f,true);
 const id=f.call('hall-entrance',{action:'scan'}).attempt.id;
 const words=f.state.attempts.at(-1).words.map(w=>w.word);
 const call=(action,data={})=>f.call('hall-question',{action,attemptId:id,...data});
 words.forEach((word,position)=>call('submit',{position,answer:position<2?'wrong':word,clues:position?[]:['flowerPrompt','sentence','sentence','fake']}));
 assert.deepEqual(f.state.attempts.at(-1).words[0].clues,['sentence']);
 assert.equal(call('current').usedClues,true);
 assert.deepEqual(call('current').required,[0,1]);
 const ledger=structuredClone(f.state.ledger),seeds=structuredClone(f.state.garden.collection);
 const recall=(position,turn,answer=words[position])=>call('recall',{position,turn,answer,sentence:true});
 assert.throws(()=>call('recall',{position:0,turn:0,answer:words[0]}),/sentence/);
 assert.throws(()=>recall(2,0),/practice/);
 assert.equal(recall(0,0).streak,1);
 assert.equal(recall(0,0).streak,1);
 assert.equal(recall(0,1).streak,2);
 assert.equal(call('practice',{position:0}).streak,2);
 assert.equal(recall(0,2,'oops').streak,0);
 for(let i=3;i<6;i++)recall(0,i);
 assert.deepEqual(call('current').required,[1]);
 assert.throws(()=>f.call('hall-entrance',{action:'scan'}),/Ritual/);
 for(let i=0;i<3;i++)recall(1,i);
 assert.deepEqual(call('current').required,[]);
 assert.deepEqual(f.state.ledger,ledger);
 assert.deepEqual(f.state.garden.collection,seeds);
 assert.equal(f.call('hall-entrance',{action:'scan'}).attempt.number,3);
});

test('first garden reserves a playable pair and teaches only the first encounter',()=>{
 const pair=['vile','vial'].map(word=>({...words[1],word}));
 assert.ok(!fixture([...words,pair[0]]).state.garden.round.includes('vile'));
 const f=fixture([...words,...pair]);
 const list=f.state.garden.round;
 assert.equal(new Set(list).size,10);
 assert.deepEqual([list[0],list[3],list[7]],['hive','vile','vial']);
 collect(f);
 const attemptId=f.call('hall-entrance',{action:'scan'}).attempt.id;
 const order=f.state.attempts[0].words.map(w=>w.word);
 for(const [position,answer] of order.entries()){
  const q=f.call('hall-question',{action:'current',attemptId});
  assert.equal(!!q.memoryLesson,position===Math.min(order.indexOf('vile'),order.indexOf('vial')));
  assert.equal(q.word,undefined);
  f.call('hall-question',{action:'submit',attemptId,position,answer});
 }
});

test('returning players keep their test, then get the lesson once across devices',()=>{
 const updated=[...words,...['vile','vial'].map(word=>({...words[1],word}))];
 const old=fixture();collect(old);
 const first=old.call('hall-entrance',{action:'scan'}).attempt.id;
 const f=fixture(updated,structuredClone(old.state));
 assert.deepEqual(f.state.garden.round,old.state.garden.round);
 assert.equal(complete(f).score,10);
 f.call('player-progress',{action:'next-garden',attemptId:first});
 assert.equal(new Set(f.state.garden.round).size,10);
 assert.deepEqual([f.state.garden.round[3],f.state.garden.round[7]],['vile','vial']);
 collect(f);
 const attemptId=f.call('hall-entrance',{action:'scan'}).attempt.id;
 let count=0;
 for(const [position,w] of f.state.attempts.at(-1).words.entries()){
  const q=f.call('hall-question',{action:'current',attemptId});
  if(q.memoryLesson)count++;
  f.call('hall-question',{action:'submit',attemptId,position,answer:w.word});
 }
 assert.equal(count,1);
 const resumed=fixture(updated,structuredClone(f.state));
 resumed.call('player-progress',{action:'next-garden',attemptId});
 assert.ok(!resumed.state.garden.round.some(w=>['vile','vial'].includes(w)));
});

import {chapters,isApprentice,loreProgress} from '../docs/lore-catalog.mjs';
for(const easy of [false,true])test('Hall opens before Apprentice seeds and seal VIII gets its own round '+(easy?'easy':'grade'),()=>{
 const bank=[...words,...chapters[0].pairs.flat().map(word=>({...words[1],word}))].map(w=>({...w,profile:{minGrade:1,maxGrade:3},levelApproved:true}));
 const settings={assigned:['sd2:acolyte','sd2:perseverance'],starter:['sd2:cheat'],needs:[{key:'sd2:pupil',includeNext:true}],
  path:{enabled:true,preset:easy?'low':'grade-level',classGrade:5,currentGrade:easy?4:5,automatic:false,stage:'confidence'}};
 const state=createGameService({words:bank,uuid:()=>crypto.randomUUID()}).fresh('trial',settings);
 const f=fixture(bank,state);
 const expected=chapters[0].pairs.map(pair=>pair[easy?0:1]);
 const rounds=[[],[],[],expected.slice(0,2),expected.slice(2,4),expected.slice(4,6),expected.slice(6,7),expected.slice(7),[]];
 for(const [i,targets] of rounds.entries()){
  const list=f.state.garden.round;
  assert.equal(new Set(list).size,10);
  assert.deepEqual(list.filter(isApprentice),targets);
  assert.equal(loreProgress(f.state).hallOpen,i>=3);
  if(i===3){
   f.call('library-memory',{action:'start'});f.tick();f.call('library-memory',{action:'complete'});
  }
  if(i===8)break;
  collect(f);
  const result=complete(f);
  assert.equal(result.status,'perfect');
  f.call('player-progress',{action:'next-garden',attemptId:result.attemptId});
 }
 assert.deepEqual(loreProgress(f.state).mastered,expected);
});

test('Chapter I needs 100 distinct perfect-test words and all eight Apprentice seals',()=>{
 const {state,service}=fixture();
 state.library.completedAt=1;
 const mixed=chapters[0].pairs.map((p,i)=>p[i%2]);
 function check(total,lore,expected){
  const unique=[...lore,...Array.from({length:total-lore.length},(_,i)=>'ordinary'+i)];
  state.garden.collection=Object.fromEntries(unique.map(w=>[w,{}]));
  state.attempts=[{status:'perfect',words:[...unique,...unique].map(word=>({word,correct:true}))}];
  const m=service.milestones(state);
  assert.equal(m.completedWords,total);
  assert.equal(m.finaleUnlocked,expected);
  assert.equal(m.challengeUnlocked,expected);
 }
 for(const n of [60,80,99])check(n,mixed,false);
 check(100,[...mixed.slice(0,7),chapters[0].pairs[0][1]],false);
 check(110,mixed.slice(0,7),false);
 check(100,mixed,true);
 check(120,chapters[0].pairs.map(p=>p[0]),true);
 check(100,chapters[0].pairs.map(p=>p[1]),true);
});
