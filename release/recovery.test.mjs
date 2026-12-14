import test from 'node:test';
import assert from 'node:assert/strict';
import {continueDestination,availableReplays} from './landing-state.mjs';
test('an interrupted opening resumes the film until it is skipped or completed',()=>{
 const bee={bee:'fixture',started:true};
 for(const phase of ['credits','prologue']){
  assert.match(continueDestination(bee,null,{started:true,phase,time:11}),/adventure.html/);
 }
 assert.match(continueDestination(bee,null,{introPassed:true}),/tutorial-opening.html/);
 assert.equal(availableReplays(bee,{introPassed:true}).introduction,false);
 assert.match(continueDestination(bee,{stage:'weeds'}),/tutorial-opening.html/);
 assert.match(continueDestination({...bee,chapterOne:true},null,{}),/flower-garden.html/);
});
