import test from 'node:test';import assert from 'node:assert/strict';
import {prepareWords,prepareAssignments,backendWords} from './prepare-words.mjs';
const audio=Object.fromEntries(['flowerPrompt','sentence','definition','partOfSpeech','wordHistory'].map(k=>[k,{url:'/api/elevenlabs?id=one',bytes:3,voice:'v'}]));
const packet={format:'planet-ten-word-publication',version:1,words:[{word:'new',audio,profile:{maxGrade:2},levelApproved:true}]};
test('Google catalog keeps level metadata missing from the static catalog',()=>{const p=backendWords([{word:'old',definition:'Keep'}],[{key:'sd2:old',profile:{maxGrade:3},levelApproved:true}],[]);assert.equal(p[0].profile.maxGrade,3);assert.equal(p[0].definition,'Keep');assert(p[0].levelApproved);});
test('new words reuse shared audio and preserve the old catalog and movies',async()=>{let calls=0;const existing={words:[{word:'old',audio:{},definition:'Keep me'}],scenes:[{id:'movie'}]};const p=await prepareWords({packet:{...packet,words:[...packet.words,{word:'old',definition:'Replace me'}]},existing,encode:bytes=>Buffer.concat([bytes,Buffer.from('64')]),download:async()=>{calls++;return {bytes:Buffer.from('abc'),type:'audio/mpeg'};}});assert.equal(calls,1);assert.equal(p.media.size,1);assert.equal([...p.media.values()][0].toString(),'abc64');assert.deepEqual(p.content.words[0],existing.words[0]);assert.deepEqual(p.content.scenes,existing.scenes);assert.equal(p.content.words.length,2);assert(!('assignments'in p.content));});
test('failed or non-audio downloads cannot produce a publishable result',async()=>{for(const result of [{bytes:Buffer.from('html'),type:'text/html'},{bytes:Buffer.from('x'),type:'audio/mpeg'}])await assert.rejects(prepareWords({packet,existing:{words:[]},download:async()=>result}),/Invalid or incomplete/);});
test('live assignments require explicit mapping and preserve existing settings',()=>{const a={beeId:'workspace',path:{enabled:false},assigned:[],needs:[{key:'sd2:new',occurrences:1}]},s={beeId:'live',settings:{name:'Private',starter:['sd2:hive']},revision:5,garden:{roundNumber:1,round:['hive'],collection:{}}};const p=prepareAssignments([a],{workspace:'live'},[s],[]);assert.equal(p.updates[0].expectedSaveRevision,5);assert.deepEqual(p.updates[0].settings.starter,['sd2:hive']);assert.equal(s.settings.needs,undefined);assert.equal(prepareAssignments([a],{},[s],[]).unmapped.length,1);assert.throws(()=>prepareAssignments([a],{workspace:'unknown'},[s],[]),/No live save/);});

test('repair adds only missing audio and rejects mismatched text or voice',async()=>{
 const original={word:'new',partOfSpeech:'noun',audio:{...audio}};
 delete original.audio.partOfSpeech;
 const run=(partOfSpeech,voice='v')=>prepareWords({packet:{...packet,words:[{word:'new',partOfSpeech,audio:{partOfSpeech:{...audio.partOfSpeech,voice}}}]},existing:{words:[original]},download:async()=>({bytes:Buffer.from('abc'),type:'audio/mpeg'}),encode:x=>x});
 const result=await run('noun');
 assert.deepEqual(result.report.repaired,[{word:'new',fields:['partOfSpeech']}]);
 assert.equal(result.content.words.length,1);
 assert.deepEqual(result.content.words[0].audio.sentence,original.audio.sentence);
 assert.ok(result.content.words[0].audio.partOfSpeech.url.endsWith('.mp3'));
 assert.equal(original.audio.partOfSpeech,undefined);
 await assert.rejects(run('verb'),/Review changed/);
 await assert.rejects(run('noun','other'),/Review changed/);
});
