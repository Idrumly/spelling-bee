import test from 'node:test';
import assert from 'node:assert/strict';
import {adaptiveChallenge} from './domain/adaptive-challenge.mjs';
const path={enabled:true,automatic:true,adaptiveSince:1,currentGrade:5,maxGrade:6,stage:'confidence'};
function history(scores){
 return scores.flatMap((score,i)=>{
  const tries=Array.isArray(score)?score:score===10?[10]:[score,10];
  return tries.map((n,j)=>({garden_id:'g'+i,created_at:i+1,number:j+1,total:10,correct_count:n,status:n===10?'perfect':'needs-practice',challengeRule:2}));
 });
}
const level=(scores,extra={})=>{
 const p=adaptiveChallenge({...path,...extra},history(scores)).profile;
 return [p.currentGrade,p.stage];
};
test('single perfect, paired nines, holds and resets',()=>{
 for(const scores of [[10],[9,9],[9,9,9],[9,10]])assert.deepEqual(level(scores),[5,'growing']);
 for(const scores of [[9],[7],[8],[9,8,9],[9,7,9],[[9]]])assert.deepEqual(level(scores),[5,'confidence']);
 assert.deepEqual(level([9,9,9,9]),[5,'challenge']);
});
test('support wins over a high score, capped one grade down with recovery',()=>{
 for(const scores of [[6],[0],[[9,9,10]],[9,[9,8,10]],[5,4,3]])assert.deepEqual(level(scores),[4,'confidence']);
 assert.deepEqual(level([10,6]),[5,'confidence']);
 assert.deepEqual(level([6,10]),[5,'confidence']);
 assert.deepEqual(level([6,9,9]),[5,'confidence']);
 assert.deepEqual(level([6],{currentGrade:1}),[1,'confidence']);
 assert.deepEqual(level([10,10,10,10,10,10]),[6,'challenge']);
 assert.deepEqual(level([10],{automatic:false}),[5,'confidence']);
 assert.deepEqual(level([10],{adaptiveSince:2}),[5,'confidence']);
});
test('legacy results keep their original progression and never count twice',()=>{
 const a=history([10,10,10]);for(const r of a.slice(0,2))delete r.challengeRule;
 assert.equal(adaptiveChallenge(path,a.slice(0,1)).profile.stage,'confidence');
 assert.equal(adaptiveChallenge(path,a.slice(0,2)).profile.stage,'growing');
 assert.equal(adaptiveChallenge(path,a).profile.stage,'challenge');
 assert.deepEqual(adaptiveChallenge(path,a),adaptiveChallenge(path,a.slice().reverse()));
});
