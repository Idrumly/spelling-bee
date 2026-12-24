import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPracticeCard} from '../docs/practice-card.mjs';
import {firstWordAction, freshFirstWord} from '../docs/tutorial-first-word-state.mjs';
import {clueKeys} from '../docs/seed-tutorial-state.mjs';

function practiceSurface(t){
 const cells=[{},{},{}], message={}, count={}, feedback={
  dataset:{}, querySelector:sel=>({'.practice-result':message,'.practice-count':count})[sel],
  querySelectorAll:()=>cells
 };
 const card={style:{setProperty(){}},querySelector:()=>({}),setAttribute(){},removeAttribute(){},getBoundingClientRect:()=>({})};
 const host={classList:{add(){},remove(){}},querySelector:sel=>({
  '.practice-feedback':feedback,'.word-card':card,'.card-ember':{style:{}}
 })[sel]};
 for(const [key,fn] of Object.entries({cancelAnimationFrame(){},requestAnimationFrame:()=>1,matchMedia:()=>({matches:true})})){
  const old=globalThis[key];
  globalThis[key]=fn;
  t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old});
 }
 const view=createPracticeCard(host);
 assert.match(host.innerHTML,/role="status" aria-atomic="true"/);
 function check(expected,streak){
  assert.match(message.textContent,expected);
  assert.equal(count.textContent,streak+' of 3 in a row');
  assert.equal(cells.filter(c=>c.textContent==='✓').length,streak);
 }
 return {view,check};
}

test('a missed spelling resets both the practice streak and the feedback on the collector',async t=>{
 const {view,check}=practiceSurface(t);
 let state=freshFirstWord();
 const step=action=>state=firstWordAction(state,action);
 for(const key of clueKeys)step({type:'clue',key});
 step({type:'learn'});
 view.show('hive');
 check(/Study/,0);
 for(const [answer,expected] of [['hive',1],['hive',2],['hiv',0],['hiv',0],['hive',1],['hive',2],['hive',3]]){
  step({type:'hide'});
  view.hide(state.study.streak);
  check(/Spell/,state.study.streak);
  step({type:'answer',answer});
  assert.equal(state.study.streak,expected);
  if(state.phase==='collect'){
   const burn=view.finish('hive');
   check(/Correct!/,3);
   view.clear();
   assert.equal(await burn,false);
  }else{
   view.show('hive',state.study.streak,state.study.streak>0);
   check(expected?/Correct!/:/Incorrect.*Try again/,expected);
  }
 }
 assert.equal(state.phase,'collect');
 view.show('next');
 check(/Study/,0);
});

test('capital-only feedback clears for the next recall and other errors',t=>{
 const {view,check}=practiceSurface(t);
 view.show('December',0,false,true);check(/Almost! Check capitals/,0);
 view.hide();check(/Spell it/,0);
 view.show('December',0,false);check(/Incorrect/,0);
 view.show('December',1,true);check(/Correct/,1);
});
