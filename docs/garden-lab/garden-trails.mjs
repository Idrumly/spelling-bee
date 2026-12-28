import {placeEmberheart} from './emberheart.mjs';
import {placeMoonPool} from './moon-pool.mjs';
import {placeWillow} from './moon-willow.mjs';
import {placeWarden} from './hollow-warden.mjs';
import {placePathkeepers} from './pathkeepers.mjs';
import {hallRestoration} from './hall-restoration.mjs';
import {reclaimPaths} from './garden-reclamation.mjs';
import * as T from 'three';
import {routeSegments,segmentDistance,trailLandmarks} from './garden-routes.mjs';
import {moonPool} from './garden-layout.mjs';
import {heightAt} from './garden-exploration.mjs';

export function createGardenTrails(scene,wins=0,wake){
 const {restored}=hallRestoration(wins);
 const root=new T.Group();root.name='Moonbloom walking trails';scene.add(root);
 // A common lattice across all branches prevents overlapping stones at intersections.
 const map=new T.TextureLoader().load('/spelling-bee/assets/sanctuary/weathered-stone.webp');map.colorSpace=T.SRGBColorSpace;
 const atlas=new T.TextureLoader().load('/spelling-bee/garden-lab/assets/garden/moonbloom-paving.webp');
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const material=new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.91,bumpMap:atlas,bumpScale:.035});
 const radius=.54,dx=Math.sqrt(3)*radius,dz=radius*1.5;
 const cells=new Map();
 for(const {a,b,route} of routeSegments){
   const half=route.width/2;
   for(let j=Math.floor((Math.min(a.z,b.z)-half-.3)/dz);j<=Math.ceil((Math.max(a.z,b.z)+half+.3)/dz);j++){
     const offset=(j&1)*.5;
     for(let i=Math.floor((Math.min(a.x,b.x)-half-.3)/dx-offset);i<=Math.ceil((Math.max(a.x,b.x)+half+.3)/dx-offset);i++){
       const x=(i+offset)*dx,z=j*dz,d=segmentDistance(x,z,a,b);
       if(d>half+.22||Math.hypot(x-moonPool.x,z-moonPool.z)<4.06)continue;
       const key=j*256+i,margin=half-d;
       if(!cells.has(key)||margin>cells.get(key).margin)cells.set(key,{x,z,margin,key});
     }
   }
 }
 const crests=[],laid=new Map();
 const pos=[],uv=[],colors=[],indices=[];
 for(const {x,z,margin,key} of cells.values()){
   let seed=Math.imul(key+101,2654435761);
   seed=Math.imul(seed^(seed>>>16),2246822507);
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   if(margin<.14&&random()>(margin+.22)*2.6)continue;

   const edge=margin<.25;
   const motif=random();
   const signature=Math.abs(x-7)<.25&&Math.abs(z-36.45)<.1;
   const bee=signature||(margin>.41&&motif<.09&&Math.hypot(x-7,z-36.45)>3&&!crests.some(c=>Math.hypot(c.x-x,c.z-z)<3.5));
   if(bee)crests.push({x,z});
   const worn=signature?1:bee?Math.floor(random()*3):
     motif<.125&&!edge?3+Math.floor(random()*3):6+Math.floor(random()*10);
   // Each slab keeps its own repair order. Nearby stones recover a little sooner.
   const distance=Math.min(1,Math.hypot(x-7,z-37)/55);
   const order=signature?.01:((1+(Math.imul(key,1971533)>>>0)%997)/998)**(1.4-.76*distance);
   const repaired=restored>0&&restored>=order;
   laid.set(key,{x,z,key,repaired,order});
   const tile=repaired?(worn<3?16:worn<6?17:worn<10?18:19):worn;
   const theta=signature?Math.PI:Math.floor(random()*6)*Math.PI/3;
   const lift=repaired?.067:.049+random()*.034-(edge?.019:0),tint=(repaired?.88:.68)+random()*.32;
   const tilt=repaired?.005:.052,sx=(random()-.5)*tilt,sz=(random()-.5)*tilt;
   function vertex(u,v,h,shade){
     const px=x+u*radius,pz=z+v*radius;
     pos.push(px,heightAt(px,pz)+h+sx*u+sz*v,pz);
     if(h<0){u*=.78;v*=.78;}
     uv.push(((tile%4)+.5+.487*(u*Math.cos(theta)-v*Math.sin(theta)))/4,
         1-(Math.floor(tile/4)+.5+.487*(v*Math.cos(theta)+u*Math.sin(theta)))/5);
     colors.push(tint*shade,tint*shade*.95,tint*shade);
   }
   const start=pos.length/3;
   vertex(0,0,lift+.005,1);
   for(let k=0;k<6;k++){
     const angle=k*Math.PI/3,u=Math.sin(angle),v=Math.cos(angle);
     const r=repaired?.99:.982-.033*random()-(random()<.11?.115:0);
     const top=repaired?.95:r-.039-random()*.046;
     vertex(u*top,v*top,lift,.88+random()*.13);
     vertex(u*r,v*r,lift-.025-random()*.012,.57);
     vertex(u*(r+.012),v*(r+.012),-.052,.14);
     const a=start+1+k*3,b=start+1+((k+1)%6)*3;
     indices.push(start,a,b,a,a+1,b,b,a+1,b+1,a+1,a+2,b+1,b+1,a+2,b+2);
   }
 }
 const geo=new T.BufferGeometry();
 for(const [key,data,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
   geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
 geo.setIndex(indices);geo.computeVertexNormals();
 const paving=new T.Mesh(geo,material);
 paving.name='Forgotten honeycomb paving';paving.raycast=()=>{};root.add(paving);
 reclaimPaths(root,laid,radius,restored);
 // Each junction has a distinct stationary silhouette and a softly luminous stone.
 for(const [i,p]of trailLandmarks.entries()){
  const group=new T.Group();group.position.set(p.x+1.8,heightAt(p.x+1.8,p.z),p.z);root.add(group);
  const base=new T.Mesh(new T.CylinderGeometry(.2,.4,1.4,7),new T.MeshStandardMaterial({map,color:'#85788f',roughness:1}));base.position.y=.7;group.add(base);
  const m=new T.MeshBasicMaterial({color:p.color});const crown=new T.Mesh(i===0?new T.TorusGeometry(.34,.045,6,24):i===1?new T.OctahedronGeometry(.3):i===2?new T.IcosahedronGeometry(.3,0):new T.TorusKnotGeometry(.22,.035,32,5),m);crown.position.y=1.65;group.add(crown);
 }
 placePathkeepers(root,wins,wake);
 root.ember=placeEmberheart(root,restored);
 root.pool=placeMoonPool(root,restored,wake);
 root.willow=placeWillow(root,restored);
 root.warden=placeWarden(root,restored,wake);
 return root;
}
