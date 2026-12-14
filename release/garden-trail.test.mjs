import {test} from 'node:test';
import assert from 'node:assert/strict';
import {habitats,spawn,moveThroughGarden} from '../docs/garden-exploration.mjs';
import {shedPlace,shedWalkable} from '../docs/tutorial-collector.mjs';
import {makeTrail} from '../docs/garden-trail.mjs';

test('Clover gives left, right and forward cues relative to the bee',()=>{
 const direct=makeTrail({x:0,z:25});
 assert.equal(direct(spawn).instruction,'Fly ahead');
 assert.equal(direct({...spawn,yaw:1}).instruction,'Turn left');
 assert.equal(direct({...spawn,yaw:-1}).instruction,'Turn right');
});
test('Following the arrow from any flower reaches each other flower and Clover',()=>{
 const clover={x:shedPlace.x,z:shedPlace.z-5};
 for(const start of [spawn,...habitats,clover])for(const goal of [...habitats,clover]){
  const trail=makeTrail(goal);
  let p={...start,yaw:0};
  const remaining=()=>Math.hypot(p.x-goal.x,p.z-goal.z);
  for(let i=0;i<140&&remaining()>4;i++){
   p.yaw+=trail(p).turn;
   for(let j=0;j<4;j++)p=moveThroughGarden(p,1,0,.05,shedWalkable);
  }
  assert.ok(remaining()<=4,JSON.stringify({start,goal,p}));
 }
});
