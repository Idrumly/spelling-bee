import test from 'node:test';
import assert from 'node:assert/strict';
import {chapters,loreProgress,seals} from '../docs/lore-catalog.mjs';
import {discoveries} from '../google-backend/domain/hive-herald.mjs';
import {announcement} from '../docs/herald-display.mjs';

const hallPass={id:'pass',status:'perfect',words:Array.from({length:30},(_,i)=>({word:'passed'+i,correct:true}))};
test('Herald names the public bee for a golden flower and the eighth seal',()=>{
 const delta={owner:'private',at:10,seeds:1,flowers:['0-gold'],alias:'Spyder6',mastered:[8],privateMastered:['secret']};
 const feed=advance(baseline('h',[]),[delta],12);
 const messages=packet(feed,15,'another').events;
 assert.ok(messages.every(e=>!e.owner&&!e.word&&!e.privateWord));
 const lines=messages.map(e=>announcement(e).slice(1).join(''));
 assert.ok(lines.includes('Spyder6 has found a Golden Lumen Frond!'));
 assert.ok(lines.includes('Spyder6 has earned the title “Acolyte”!'));
 assert.ok(packet(feed,15,'private').events.every(e=>announcement(e)[1].startsWith('Your ')));
});

test('eight pairs per chapter, two variants illuminate only one seal',()=>{
 const words=chapters.flatMap(c=>c.pairs.flat());
 assert.equal(new Set(words).size,48);
 for(const c of chapters){assert.equal(c.pairs.length,8);assert.ok(c.pairs.every(p=>p.length===2))}
 const progress=loreProgress({garden:{collection:{'sd2:Ruin':{},devastation:{},courage:{}}},attempts:[hallPass,
  {status:'needs-practice',words:[{word:'ruin',correct:true},{word:'devastation',correct:false}]},
  {status:'reserved',words:[{word:'devastation',correct:true}]}
 ]});
 assert.deepEqual(progress,{hallOpen:true,librarySeen:false,found:['ruin','devastation'],mastered:['ruin']});
 assert.equal(seals(0,progress).filter(row=>row.length).length,1);
 assert.equal(seals(1,progress).flat().length,0);
 const snapshot={lore:progress,flowers:[],seeds:3};
 assert.deepEqual(discoveries(snapshot,snapshot,100).mastered,[]);
 assert.deepEqual(discoveries(snapshot,snapshot,100).foundWords,[]);
});
test('old seeds wait for the Hall and the final seal requires seven distinct mastered pairs',()=>{
 const words=['ruin','devastation','injustice','cheat','secret','reminiscing','evil','hope','acolyte'];
 const attempt={status:'needs-practice',words:words.slice(0,-1).map(word=>({word,correct:word!=='hope'}))};
 const state={garden:{collection:Object.fromEntries(words.map(word=>[word,{}]))},attempts:[attempt]};
 assert.deepEqual(loreProgress(state).found,[]);
 state.attempts.push(hallPass);
 assert.equal(loreProgress(state).mastered.length,7);
 assert.ok(!loreProgress(state).found.includes('acolyte'));
 state.attempts.push({status:'perfect',words:[{word:'hope',correct:true}]});
 assert.ok(loreProgress(state).found.includes('acolyte'));
 assert.ok(!loreProgress(state).mastered.includes('acolyte'));
});
test('Herald speaks directly to the owner and anonymously to the hive',()=>{
 for(const type of ['lore-found','lore-mastered']){
  const event={type,ordinal:2,classCode:'5F'};
  assert.match(announcement(event).slice(1).join(''),/^A 5F bee has (mastered|discovered) their second Word of the Apprentice!/);
  assert.match(announcement({...event,mine:true,word:'unfair'}).slice(1).join(''),/^Your (discovery|mastery) of “unfair” has been announced across the realm!$/);
 }
});

import {packet} from '../google-backend/domain/hive-herald.mjs';
import {createGameService} from '../google-backend/game-service.mjs';
test('only a completed library scene opens treachery in assignments and journal',()=>{
 const words=['hive','cheat','treachery',...Array.from({length:22},(_,i)=>'other'+i)].map(word=>({word}));
 const game=createGameService({words,uuid:()=>crypto.randomUUID(),random:()=>.4});
 const s=game.fresh('bee',{assigned:['sd2:treachery','sd2:cheat']});
 assert.ok(!s.garden.round.includes('cheat'));
 assert.ok(!s.garden.round.includes('treachery'));
 s.garden.collection.treachery={at:1};
 s.attempts.push(hallPass);
 s.library.startedAt=1;
 assert.ok(!loreProgress(s).found.includes('treachery'));
 const feed={id:'a',events:['cheat','treachery'].map(word=>({word,expires:1000,type:'lore-mastered'}))};
 assert.deepEqual(packet(feed,1,'bee').events,[]);
 s.library.completedAt=2;
 assert.deepEqual(loreProgress(s).found,['treachery']);

 delete s.garden.collection.treachery;
 s.attempts.push({id:'a',gardenId:s.gardens[0].id,status:'perfect',words:[]});
 const next=game.handle(s,'player-progress',{action:'next-garden',attemptId:'a'});
 assert.ok(next.garden.round.includes('treachery'));
});

import {advance,collection,baseline} from '../google-backend/domain/hive-herald.mjs';
test('5F announcement counts seals in order, conceals spellings and ignores second variants',()=>{
 const snapshot=words=>collection({handle:()=>({entries:[],lore:{found:words,mastered:words}})},
  {beeId:'5f-01',garden:{collection:{}}});
 const before=snapshot(['evil']),after=snapshot(['evil','villainous','treachery']);
 const change=discoveries(before,after,100);
 assert.deepEqual(change.mastered,[2]);
 change.owner='owner';
 const feed=advance(baseline('test',[]),[change],101);
 const messages=packet(feed,102,'another').events;
 assert.deepEqual(packet(feed,102,'owner').events.map(e=>e.word),['treachery','treachery']);
 assert.equal(announcement({type:'gold',species:0,mine:true}).slice(1).join(''),'Your discovery of Golden Lumen Frond has been announced across the realm!');
 assert.equal(messages.length,2);
 assert.equal(announcement(messages[1]).slice(1).join(''),'A 5F bee has mastered their second Word of the Apprentice!');
 assert.doesNotMatch(JSON.stringify(messages),/evil|treachery|villainous|5f-01/i);
});
