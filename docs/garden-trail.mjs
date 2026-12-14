import {bearing,navigationObstacles,navigable} from './garden-exploration.mjs';
import {shedWalkable} from './tutorial-collector.mjs';

// Use the same collision boundaries as flight. Allow a little steering room near stone edges.
function clear(from,to){
 const dx=to.x-from.x,dz=to.z-from.z;
 for(const o of navigationObstacles){
  const t=Math.min(1,Math.max(0,((o.x-from.x)*dx+(o.z-from.z)*dz)/(dx*dx+dz*dz||1)));
  const margin=Math.min(o.r+.85,Math.hypot(from.x-o.x,from.z-o.z)-.001);
  if(Math.hypot(from.x+t*dx-o.x,from.z+t*dz-o.z)<margin)return false;
 }
 if(Math.max(from.z,to.z)>40){
  for(let t=0;t<1;t+=.02)if(!shedWalkable(from.x+t*dx,from.z+t*dz))return false;
 }
 return true;
}
let nodes;
function waypoints(){
 if(nodes)return nodes;
 nodes=[];
 for(const o of navigationObstacles){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,r=(o.r+1.2)/Math.cos(Math.PI/8);
   const x=o.x+r*Math.sin(a),z=o.z+r*Math.cos(a);
   if(navigable(x,z)&&shedWalkable(x,z))nodes.push({x,z});
  }
 }
 return nodes;
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

// Compute distances back from the destination once per detour, never in the render loop.
function detours(goal){
 const pending=new Set(waypoints());
 const costs=new Map([[goal,0]]);
 let next=goal;
 while(next){
  pending.delete(next);
  let best=Infinity,chosen;
  for(const p of pending){
   const d=costs.get(next)+distance(p,next);
   if(d<(costs.get(p)??Infinity)&&clear(p,next))costs.set(p,d);
   if(costs.get(p)<best){best=costs.get(p);chosen=p;}
  }
  next=chosen;
 }
 costs.delete(goal);
 return costs;
}
export function makeTrail(goal){
 let costs,waypoint;
 return player=>{
  if(clear(player,goal))waypoint=goal;
  else if(!waypoint||distance(player,waypoint)<.8||!clear(player,waypoint)){
   costs??=detours(goal);
   let best=Infinity;
   waypoint=goal;
   for(const [p,cost] of costs){
    const d=distance(player,p);
    if(d>.75&&d+cost<best&&clear(player,p)){best=d+cost;waypoint=p;}
   }
  }
  const angle=bearing(player,waypoint)-player.yaw;
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
  return {turn,instruction:Math.abs(turn)<.18?'Fly ahead':turn>0?'Turn right':'Turn left'};
 };
}
