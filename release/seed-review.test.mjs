import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {emptyStudy,requiredClues,recallAttempt} from '../docs/flower-study.mjs';

for(const file of ['flower-garden.mjs','pilot/flower-garden.mjs']){
 test(file+' keeps earned seeds through misses, leaving and successful review',()=>{
  const source=readFileSync(new URL('../docs/'+file,import.meta.url),'utf8');
  const profile={balance:8,collection:{bee:{at:10}},studies:{bee:{shown:true,settled:true,streak:3,listened:['show','human']}}};
  const earned=structuredClone(profile);
  const ctx=vm.createContext({profile,current:'bee',emptyStudy,requiredClues,recallAttempt,
   memory:true,mode:'memory',word:()=>({}),$:()=>({classList:{remove(){}}}),
   updatePetals(){},showWord(){},save(){assert.fail('Review must not save over the original')}});
  const run=code=>vm.runInContext(code,ctx);
  run(source.slice(source.indexOf('let review=null;'),source.indexOf('function save(){')));
  for(const results of [[true,true,false],[true],[true,true,true]]){
   run('reviewWord();recordStudy({...study(),shown:true})');
   for(const hit of results)run('recordStudy(recallAttempt(study(),'+hit+'))');
   assert.equal(run('study().streak'),results.at(-1)?results.length:0);
   assert.deepEqual(profile,earned);
   run('review=null');
   assert.equal(run('study().streak'),3);
  }
  assert.match(source,/stop\(\);review=null;current=null/);
  assert.match(source,/recordStudy\(recallAttempt\(study\(\),correct\)\)/);
  assert.match(source,/if\(review\|\|memory\|\|!ready/);
 });
}
