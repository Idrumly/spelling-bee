import * as T from 'three';

// The two castings share the actual rotor geometry and its worn surface.
export function lastTurn(dais,grit){
 const {root,rotor}=dais, smooth=T.MathUtils.smoothstep;
 const rig=new T.Group();root.add(rig);
 const hot=new T.PointLight(0xff4a13,0,6);hot.position.set(.3,2.95,1);rig.add(hot);
 const seam=new T.MeshBasicMaterial({color:0xffb133,toneMapped:false});
 const rock=new T.MeshStandardMaterial({color:0x40332e,roughness:1,flatShading:true});
 const shard=new T.DodecahedronGeometry(1);
 let seed=414;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const split=[-1,1].map(side=>{
  const pivot=new T.Group(),half=rotor.clone(),plane=new T.Plane();
  const face=new T.Plane(new T.Vector3(side,0,0),0);
  const mats=new Map();
  half.traverse(o=>{
   if(!o.material)return;
   if(!mats.has(o.material)){
    const m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;m.clippingPlanes=[plane];mats.set(o.material,m);
   }
   o.material=mats.get(o.material);
  });
  pivot.add(half);rig.add(pivot);
  // Fresh fractured faces and chipped lips hide the planar section.
  const core=new T.Mesh(new T.BoxGeometry(.09,1.06,5.64),rock);
  core.position.set(side*.045,1.78,0);pivot.add(core);
  const edge=new T.InstancedMesh(shard,rock,42),pose=new T.Object3D();
  for(let i=0;i<42;i++){
   pose.position.set(0,1.75,(i/41-.5)*5.52);
   pose.scale.set(.06+rand()*.14,.53+rand()*.12,.14+rand()*.22);
   pose.rotation.set(rand()*.2,rand(),rand()*.18-.09);pose.updateMatrix();edge.setMatrixAt(i,pose.matrix);
  }
  pivot.add(edge);
  return {side,pivot,half,plane,face,edge,core,mats};
 });
 const vent=new T.Group();rig.add(vent);
 const fissure=[];
 for(let i=0;i<=30;i++)fissure.push(new T.Vector3((rand()-.5)*.18,2.35,-2.89+i*.192));
 fissure.push(new T.Vector3(.09,1.97,2.98),new T.Vector3(-.08,1.62,2.99),new T.Vector3(.05,1.23,2.99));
 const crack=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(fissure),72,.033,5,false),seam);vent.add(crack);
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
 const smoke=Array.from({length:30},(_,i)=>{
  const puff=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,rotation:rand()*6,color:i%3?0x756974:0xb9aa9d}));
  rig.add(puff);
  return {puff,delay:i<10?.55+i*.2:2.65+rand()*1.25,x:rand()*2-1,z:rand()*3-.5};
 });
 const flying=Array.from({length:42},(_,i)=>{
  const piece=new T.Mesh(shard,i%3?seam:rock);rig.add(piece);
  return {piece,dx:rand()*7-3,dz:rand()*6-3,dy:rand()*4+1,r:i%3?.022:.055+rand()*.095};
 });
 let broken=false,landed=false;
 function frame(t){
  rig.visible=t<16.5;
  if(!rig.visible)return;
  const u=Math.max(0,t-2.65),heat=smooth(t,.35,2.65),blast=Math.exp(-u*6);
  hot.intensity=heat*(8+4*Math.sin(t*21))*(1-smooth(t,2.65,4))+(u>0?150*blast:0);
  vent.visible=t>.36&&!u;
  seam.color.setRGB(heat*2,heat**3*.66,.026*heat);
  crack.geometry.setDrawRange(0,30*Math.floor(72*smooth(t,1.45,2.57)));
  if(!broken){
   rotor.rotation.y-=1.72*heat**4;
   rotor.position.x=.037*heat*Math.sin(t*54);
   if(u){
    broken=true;rotor.visible=false;grit.burst();
    for(const part of split)part.half.rotation.y=rotor.rotation.y;
   }
  }
  if(!landed&&u>.93){landed=true;grit.impact()}
  for(const {side,pivot,plane,face} of split){
   pivot.visible=broken;
   if(!broken)continue;
   const loose=side>0,k=1-(1-Math.min(1,u/1.15))**3;
   const drop=smooth(u,.46,.98),bounce=Math.abs(Math.sin((u-.98)*13))*.11*drop*(1-smooth(u,.98,1.65));
   pivot.position.set(loose?1.82*k:-.4*k,Math.max(0,2.1*u-3.7*u*u)+(loose?.14*k:0)+bounce,(loose?.29:-.42)*k);
   pivot.rotation.set(.055*k,(loose?-.34:.19)*k,loose?-.37*drop:.035*k,'ZXY');
   pivot.updateWorldMatrix(true,false);plane.copy(face).applyMatrix4(pivot.matrixWorld);
  }
  for(const {puff,delay,x,z} of smoke){
   const a=t-delay;
   puff.visible=a>0&&a<4.8;
   if(!puff.visible)continue;
   puff.position.set(x*(.25+a*.55)+a*.32,2.26+a*(.84+x*.19),z+.23*a);
   puff.scale.setScalar((delay<2.6?.38:1.08)+a*.8);
   puff.material.opacity=(delay<2.6?.38:.67)*smooth(a,0,.23)*(1-smooth(a,.5,4.8));
  }
  for(const {piece,dx,dy,dz,r} of flying){
   const y=2.38+dy*u-6*u*u;
   piece.visible=u>0&&y>0;
   piece.position.set(dx*u,y,1+dz*u);
   piece.scale.set(r,r,r<.05?r*3:r);piece.rotation.set(u*8,dx,u*5);
  }
 }
 return {frame,dispose(){
  rig.removeFromParent();map.dispose();hot.dispose();rock.dispose();shard.dispose();seam.dispose();
  ring.geometry.dispose();crack.geometry.dispose();
  for(const {puff} of smoke)puff.material.dispose();
  for(const {half,core,edge,mats} of split){
   half.traverse(o=>{if(o.isInstancedMesh)o.dispose()});core.geometry.dispose();edge.dispose();
   mats.forEach(m=>m.dispose());
  }
 }};
}
