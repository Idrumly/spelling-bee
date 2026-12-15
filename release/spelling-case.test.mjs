import test from 'node:test';
import assert from 'node:assert/strict';
import {correctSpelling,caseOnly,spelling} from './spelling-case.mjs';
import {createGameService} from '../google-backend/game-service.mjs';
import {readFileSync} from 'node:fs';
test('place names, weekdays, months, Yuletide and Sabe need the correct case',()=>{
 for(const name of 'Arctic China Egypt Greece Persia Rome Sabe Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February August November December Yuletide'.split(' ')){
  const key=name.toLowerCase();
  assert.equal(spelling(key),name);assert.ok(correctSpelling(' '+name+' ',key));
  assert.ok(!correctSpelling(key,key));assert.ok(caseOnly(key,key));assert.ok(!correctSpelling(name.toUpperCase(),key));
 }
 assert.ok(correctSpelling('Garden','garden'));assert.ok(correctSpelling('grizzly   bear','grizzly bear'));
 assert.equal(spelling('march'),'march');
 assert.equal(readFileSync('docs/spelling-case.mjs','utf8'),readFileSync('release/spelling-case.mjs','utf8'));
});
test('Hall records a missing capital as a miss while preserving the existing word ID',()=>{
 const words=['hive','egypt','arctic','frog','hat','pond','fast','gate','cat','bee'].map(word=>({word,audio:{flowerPrompt:{url:'/word'}}}));
 const game=createGameService({words,uuid:()=>crypto.randomUUID()});
 const s=game.fresh('fixture');
 const a={id:'test',gardenId:s.gardens[0].id,status:'reserved',words:['egypt','arctic','frog'].map(word=>({word,submitted:null}))};
 s.attempts.push(a);
 for(const [position,answer] of ['egypt','Arctic','Frog'].entries())game.handle(s,'hall-question',{action:'submit',position,answer,attemptId:a.id});
 assert.equal(a.score,2);assert.equal(a.status,'needs-practice');assert.equal(a.words[0].word,'egypt');
});
