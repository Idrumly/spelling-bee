import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wordDifficulty} from './domain/word-difficulty.mjs';

test('report separates bees and retakes, hides individual answers and excludes pending tests',()=>{
 const words=[{word:'december',profile:{minGrade:2,maxGrade:4}}];
 const attempt=(number,submitted,status='needs-practice')=>({status,number,words:[{word:'december',correct:submitted==='December',submitted}]});
 const report=wordDifficulty(words,[
  {attempts:[attempt(1,'december'),attempt(2,'Decembr'),attempt(3,'Decembr'),attempt(4,'Decamber')]},
  {attempts:[attempt(1,'Decembr'),attempt(2,'private text')]},
  {attempts:[attempt(1,'December','perfect')]},
  {attempts:[attempt(1,null,'reserved')]}
 ]);
 assert.deepEqual(report,{players:3,tests:7,sets:{first:1,second:0,later:0,open:2},rows:[{word:'December',min:2,max:4,tested:3,missed:2,retries:4,errors:6,capitals:1,common:[['decembr',2]],frequent:true,flagged:true}]});
});
test('one bee retrying cannot create a shared spelling or frequent first miss',()=>{
 const {rows:[r]}=wordDifficulty([{word:'hum'}],[{attempts:[1,2].map(number=>({status:'needs-practice',number,words:[{word:'hum',submitted:'humm',correct:false}]}))}]);
 assert.equal(r.flagged,false);
 assert.equal(r.retries,1);
});

test('one result per garden per bee, ignoring pending submissions',()=>{
 const save=(...results)=>({attempts:results.flatMap((n,i)=>Array.from({length:Math.abs(n)},(_,j)=>({
  gardenId:i,number:j+1,status:n===j+1?'perfect':'needs-practice',words:[]
 }))).concat({gardenId:99,status:'reserved'})});
 const {sets}=wordDifficulty([],[save(1,2,4,-2),save(1,3,5)]);
 assert.deepEqual(sets,{first:2,second:1,later:3,open:1});
});
