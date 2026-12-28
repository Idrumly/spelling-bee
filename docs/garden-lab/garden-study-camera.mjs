import {moveThroughGarden,heightAt} from './garden-exploration.mjs';
// Frame the conversation without changing the bee's saved walking position.
export function studyCameraPosition(player,flower){
 let p={...player,yaw:Math.atan2(player.x-flower.x,flower.z-player.z)};
 for(let i=0;i<32&&Math.hypot(p.x-flower.x,p.z-flower.z)<7;i++){
  const next=moveThroughGarden(p,1,0,.05);
  if(Math.hypot(next.x-p.x,next.z-p.z)<.001)break;
  p=next;
 }
 return {x:p.x,y:heightAt(flower.x,flower.z)+3.8,z:p.z};
}
