import {snap,fracture,breach,drive} from './sacrifice-timing.mjs?v=grand-1';
import * as T from 'three';

import {colony} from "./mycelium.mjs";

// The castings share the actual rotor geometry and its worn surface.
export function lastTurn(dais,grit,wall){
 const {root,rotor}=dais, smooth=T.MathUtils.smoothstep;
 const rig=new T.Group();root.add(rig);
 const hot=new T.PointLight(0xff4a13,0,6);hot.position.set(.3,2.95,1);rig.add(hot);
 const seam=new T.MeshBasicMaterial({color:0xffb133,toneMapped:false});
 const rock=new T.MeshStandardMaterial({color:0x40332e,roughness:1,flatShading:true});
 const shard=new T.DodecahedronGeometry(1);
 let seed=414;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const threads=colony(root,wall,rand);
 const angle0=rotor.rotation.y;
 const breaks=[-.56,.49,2.04,2.99,4.51,Math.PI*2-.56];
 const split=Array.from({length:5},(_,i)=>{
  const a=(breaks[i]+breaks[i+1])/2,span=a-breaks[i];
  const pivot=new T.Group(),half=rotor.clone();
  const faces=[-1,1].map(sign=>{
   const b=a+sign*span;
   return new T.Plane(new T.Vector3(sign*Math.sin(b),0,-sign*Math.cos(b)),0);
  });
  const planes=faces.map(p=>p.clone());
  const mats=new Map();
  half.traverse(o=>{
   if(!o.material)return;
   if(!mats.has(o.material)){
    const m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;m.clippingPlanes=planes;mats.set(o.material,m);
   }
   o.material=mats.get(o.material);
  });
  pivot.add(half);rig.add(pivot);
  // Fresh fractured faces and chipped lips hide the planar section.
  const edges=[];
  for(const b of [a-span,a+span]){
   const edge=new T.InstancedMesh(shard,rock,24),pose=new T.Object3D();
   for(let j=0;j<24;j++){
    const radius=.06+j*.122;
    pose.position.set(radius*Math.cos(b),1.76,radius*Math.sin(b));
    pose.scale.set(.15+rand()*.23,.5+rand()*.24,.14+rand()*.16);
    pose.rotation.set(rand()*.16,rand(),rand()*.14);pose.updateMatrix();edge.setMatrixAt(j,pose.matrix);
   }
   pivot.add(edge);edges.push(edge);
  }
  return {a,span,i,pivot,half,planes,faces,edges,mats};
 });
 const vent=new T.Group();rig.add(vent);
 const cracks=split.map(({a,span})=>{
  const path=[];
  for(let i=0;i<=20;i++){
   const b=a+span+(rand()-.5)*.13;
   path.push(new T.Vector3(Math.cos(b)*i*.148,2.355,Math.sin(b)*i*.148));
  }
  const end=path.at(-1);
  path.push(new T.Vector3(end.x,1.84,end.z),new T.Vector3(end.x*1.01,1.23,end.z*1.01));
  const crack=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),48,.036,5),seam);
  vent.add(crack);return crack;
 });
 const ring=new T.Mesh(new T.TorusGeometry(2.95,.05,6,80),seam);
 ring.position.y=1.25;ring.rotation.x=Math.PI/2;vent.add(ring);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');
 for(let i=0;i<70;i++){
  const x=64+rand()*58-29,y=64+rand()*58-29;
  const grad=ctx.createRadialGradient(x,y,0,x,y,12+rand()*22);
  grad.addColorStop(0,'#ffffff42');grad.addColorStop(1,'#ffffff00');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 }
 const map=new T.CanvasTexture(canvas);
 const smoke=Array.from({length:46},(_,i)=>{
  const puff=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,rotation:rand()*6,color:i%3?0x756974:0xb9aa9d}));
  rig.add(puff);
  return {puff,delay:i<32?4.4+10.3*Math.sqrt(i/32):fracture+rand()*.55,x:rand()*2-1,z:rand()*3-.5};
 });
 const flying=Array.from({length:92},(_,i)=>{
  const piece=new T.Mesh(shard,i%2?seam:rock);rig.add(piece);
  return {piece,dx:rand()*7-3,dz:rand()*6-3,dy:rand()*4+1,r:i%2?.022:.065+rand()*.205};
 });
 let broken=false,landed=false;
 const endAngle=angle0-drive(fracture).angle;
 function frame(t,{angle,shudder,speed}){
  rig.visible=t<breach+4.5;
  threads.frame(t);
  if(!rig.visible)return;
  const heat=smooth(t,1.3,fracture),slide=smooth(t,snap+.4,fracture),u=Math.max(0,t-fracture);
  const xOffset=1.08*slide;
  hot.position.x=xOffset;
  hot.intensity=heat*(12+4*Math.sin(t*15))*(1-smooth(t,fracture,fracture+1.2))+(u>0?150*Math.exp(-u*6):0);
  vent.visible=t>1.3&&!u;
  seam.color.setRGB(heat*2,heat**3*.66,.026*heat);
  cracks.forEach((crack,i)=>crack.geometry.setDrawRange(0,30*Math.floor(48*smooth(t,4.3+i*1.54,9.1+i*1.36))));
  if(!broken){
   rotor.rotation.y=angle0-angle;
   rotor.position.x=xOffset+shudder*.76+.048*speed*Math.sin(t*54);
   rotor.position.z=.052*speed*Math.cos(angle);
   vent.position.copy(rotor.position);
   vent.rotation.y=rotor.rotation.y-endAngle;
   if(u){
    broken=true;rotor.visible=false;grit.burst();
    for(const part of split)part.half.rotation.y=rotor.rotation.y;
   }
  }
  if(!landed&&u>1.46){landed=true;grit.impact()}
  for(const {a,i,pivot,planes,faces} of split){
   pivot.visible=broken;
   if(!broken)continue;
   const k=1-(1-Math.min(1,u/1.52))**3;
   const drop=smooth(u,.45,1.42),bounce=Math.abs(Math.sin((u-1.42)*14))*.12*drop*(1-smooth(u,1.42,2));
   const x=Math.cos(a),z=Math.sin(a),r=[1.97,2.95,2.48,2.09,2.28][i];
   pivot.position.set(xOffset*(1-k)+x*r*k,Math.max(0,2.2*u-3.7*u*u)-[.12,.77,.53,.38,.39][i]*drop+bounce,z*r*k);
   pivot.rotation.set((.29*z+.16*Math.sin(i*12))*drop,[.37,-.19,.46,-.28,.14][i]*k,(-.36*x+.16*Math.cos(i*5))*drop);
   pivot.updateWorldMatrix(true,false);
   planes.forEach((p,i)=>p.copy(faces[i]).applyMatrix4(pivot.matrixWorld));
  }
  for(const {puff,delay,x,z} of smoke){
   const a=t-delay;
   puff.visible=a>0&&a<3.35;
   if(!puff.visible)continue;
   puff.position.set(x*(.95+a*.55)+a*.32+xOffset,2.26+a*(.84+x*.19),z+.23*a);
   puff.scale.setScalar((delay<fracture?.38:1.08)+a*.8);
   puff.material.opacity=(delay<fracture?.38+.27*speed:.67)*smooth(a,0,.23)*(1-smooth(a,.5,3.35));
  }
  for(const {piece,dx,dy,dz,r} of flying){
   const y=2.38+dy*u-6*u*u;
   const stone=r>.05,travel=Math.min(u,1.08);
   piece.visible=u>0&&(stone||y>0);
   const px=dx*travel+xOffset,pz=1+dz*travel;
   const floor=Math.hypot(px,pz)<3.28?1.27:.1;

   piece.position.set(px,Math.max(floor+r,y),pz);
   piece.scale.set(r*1.3,r*.78,r<.05?r*3:r);
   if(stone&&u>1&&Math.hypot(px,pz)<2.2)piece.scale.multiplyScalar(1-.86*smooth(u,1,1.4));
   piece.rotation.set(travel*8,dx,travel*5);
  }
 }
 return {frame,dispose(){
  rig.removeFromParent();map.dispose();hot.dispose();rock.dispose();shard.dispose();seam.dispose();
  threads.dispose();ring.geometry.dispose();cracks.forEach(c=>c.geometry.dispose());
  for(const {puff} of smoke)puff.material.dispose();
  for(const {half,edges,mats} of split){
   half.traverse(o=>{if(o.isInstancedMesh)o.dispose()});edges.forEach(e=>e.dispose());
   mats.forEach(m=>m.dispose());
  }
 }};
}
