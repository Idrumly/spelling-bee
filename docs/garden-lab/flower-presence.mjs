export const BLOOM_DISTANCE=7.5;
export function shouldBloom(index,awake,distance,scannerReady=false){return index===0||awake||(scannerReady&&distance<=BLOOM_DISTANCE);}
export function facePlayer(angle,dx,dz,dt,motion=true){
 if(Math.hypot(dx,dz)<.3)return angle;
 const target=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(target-angle),Math.cos(target-angle));
 return angle+delta*(motion?1-Math.exp(-3*Math.max(0,Math.min(dt,.1))):1);
}

// The scanner still controls discovery. Art downloads must never gate practice.
export function createBloomDeadline(){
 const since=new Map(),illustrated=new Set();
 return {
  available:i=>illustrated.has(i),
  update(i,time,distance,eligible,complete){
   if(complete)illustrated.delete(i);
   if(complete||!eligible||distance>BLOOM_DISTANCE){since.delete(i);return false;}
   if(!since.has(i))since.set(i,time);
   if(time-since.get(i)<5)return false;
   illustrated.add(i);
   return true;
  }
 };
}
