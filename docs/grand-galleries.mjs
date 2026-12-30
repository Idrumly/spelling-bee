import {galleryDetails} from './gallery-details.mjs?v=grand-1';
import * as T from 'three';
import {createDome} from './hall-dome.mjs?v=grand-1';

export const landing=8.4;
export function flightHeight(x,z){
 const a=Math.abs(x);
 if(z>16||z<-21)return 0;
 // Bees may cut across a turn. Blend onto the nearest tread and
 // taper the lift at the aisle, keeping the centre at test height.
 const lift=T.MathUtils.smoothstep(a,2.3,5.15-1.05*Math.sin(Math.PI*T.MathUtils.clamp((z-8)/8,0,1)));
 if(z>8){
  const t=Math.acos(T.MathUtils.clamp((z-12)/4,-1,1))/Math.PI;
  return landing*lift*t;
 }
 return landing*lift*T.MathUtils.smoothstep(z,-21,-17);
}

export function galleries(root,m,add,block,repaint){
 const detail=galleryDetails(repaint);
 const column=new T.CylinderGeometry(.96,1,1,16);
 const arch=new T.TorusGeometry(1,.053,6,28,Math.PI);
 const bar=new T.BoxGeometry(1,1,1);
 const rod=(mat,a,b,w,h=w)=>{
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
  const o=add(bar,mat,...start.lerp(end,.5).toArray(),w,h,v.length()+.016);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize());
 };
 function pillar(x,z,y,height,r){
  add(column,m.purple,x,y+height/2,z,r,height,r);
  for(const [dy,s,d] of [[.27,1.43,.54],[.61,1.26,.15],[height-.65,1.13,.14],[height-.36,1.37,.4],[height-.08,1.57,.16]])
   add(column,dy===.27?m.stone:m.gold,x,y+dy,z,r*s,d,r*s);
 }
 // Recessed shelves are painted once and shared across the two galleries.
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d');g.fillStyle='#1c1218';g.fillRect(0,0,512,512);
 let seed=8;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=64;y<=512;y+=64){
  for(let x=0;x<510;){
   const w=5+rand()*12,h=31+rand()*25;
   g.fillStyle=['#512f37','#764329','#383144','#30403d','#9d6335'][Math.floor(rand()*5)];
   g.fillRect(x,y-h,w,h);g.fillStyle='#c19352';g.fillRect(x+1,y-h+7,w-2,1.7);g.fillRect(x+1,y-12,w-2,1);
   x+=w+2;
  }
  g.fillStyle='#301c19';g.fillRect(0,y-7,512,7);g.fillStyle='#ae7940';g.fillRect(0,y-6,512,2);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;m.textures.push(map);
 const books=new T.MeshStandardMaterial({map,roughness:1});
 const panel=new T.PlaneGeometry(1,1);
 const edge=(z,y)=>9.25+.78*Math.cos((z-12)*Math.PI/8)+(y===landing?.05:.38);
 for(const s of [-1,1]){
  if(s<0)block(m.purple,s*13.9,14.6,0,.5,12,48);
  else for(const z of [-16,20])block(m.purple,13.9,14.6,z,.5,12,z<0?16:8);
  for(const y of [landing,14.9]){
   for(let z=-20;z<24;z+=8){
    if(s<0||z<-8||z>16)add(panel,books,s*13.59,y+2.97,z,7.6,5.9,1).rotation.y=-s*Math.PI/2;
    const vault=add(arch,m.stone,s*10.52,y+3.3,z,3.95,2.52,3.2);
    vault.rotation.y=Math.PI/2;
   }
   for(let z=-24;z<=24;z+=8)pillar(s*10.52,z,y,6.1,.36);
   for(let i=0;i<96;i++){
    const z=i*.5-24,a=edge(z,y),b=edge(z+.5,y),x=(a+b)*.5;
    block(m.purple,s*(x+14)*.5,y-.31,z+.25,14-x,.6,.51);
    if(y===landing&&z>=0&&z<9)continue;
    for(const h of [-.55,-.08])rod(m.gold,[s*a,y+h,z],[s*b,y+h,z+.5],.115,.095);
    detail.rail([s*a,y,z],[s*b,y,z+.5],i%4===0,false);
   }
  }
  for(let i=0;i<32;i++){
   const a=i*Math.PI/32,b=(i+1)*Math.PI/32;
   const rim=(t,y)=>[s*(9.94-4.47*Math.sin(t)),landing+y,4+4.47*Math.cos(t)];
   if(i<5||i>26||(i>=12&&i<20))continue;
   detail.rail(rim(a,0),rim(b,0),[5,9,20,24].includes(i),i===9||i===20);
   if(i===11||i===26)detail.endPost(rim(b,0));
  }
  for(let z=-24;z<=24;z+=8)pillar(s*9.4,z,0,7.92,.59);
  // Each staircase sweeps through half a turn, rising to the reading gallery.
  const point=(t,r,h)=>[s*(8.2-r*Math.sin(t*Math.PI)),t*landing+h,12+r*Math.cos(t*Math.PI)];
  for(let i=0;i<42;i++){
   const t=i/42,u=(i+1)/42,mid=(t+u)*.5;
   const tread=add(bar,m.stone,...point(mid,4,-.17),.42,.48,2.54);
   tread.rotation.y=-s*Math.PI*mid;
   detail.step(point,mid,s,i);
   for(const r of [2.78,5.22]){
    rod(m.gold,point(t,r,-.3),point(u,r,-.3),.092);
    detail.rail(point(t,r,0),point(u,r,0),i%7===0,i===35||i===0);
   }
  }
  block(m.stone,s*9,landing-.24,7.4,4,.47,1.45);
  // A rounded apron brings the study out into the light.
  add(column,m.purple,s*9.94,landing-.32,4,4.45,.59,4.5);
  add(column,m.gold,s*9.94,landing-.57,4,4.53,.12,4.58);
  add(column,m.stone,s*9.94,landing-.05,4,4.53,.1,4.58);
 }
 for(const z of [-24,24]){
  block(m.purple,0,14.9,z,28,13.2,.52);
  for(let x=-12;x<=12;x+=6)pillar(x,z*.981,8.5,12.4,.46);
  for(let x=-9;x<=9;x+=6){
   add(arch,m.gold,x,15.8,z*.978,3,4.2,3);
   block(m.stone,x,14.5,z*.984,5.3,.22,.48);
  }
 }
 // A high coffered roof fitted tightly round the central lantern.
 const dome=createDome(m);dome.scale.set(1.5,2,1.5);dome.position.set(0,4.2,-4);root.add(dome);
 root.userData.restoreGlass=dome.userData.restoreGlass;
 for(const s of [-1,1])block(m.purple,s*12.625,21.1,-4,2.75,.24,24);
 for(const z of [-20,14,18,22]){
  const depth=z===-20?8:4;
  for(let x=-12;x<=12;x+=4){
   block(m.purple,x,21.1,z,4,.24,depth);
   for(const s of [-1,1]){
    block(m.gold,x+s*1.83,20.9,z,.08,.13,depth-.26);
    block(m.gold,x,20.9,z+s*(depth/2-.15),3.73,.13,.08);
   }
  }
 }
 block(m.purple,0,21.1,10,28,.24,4);
 for(const x of [-5.8,5.8])pillar(x,-18,0,8.9,.3);
 add(column,m.purple,0,9.15,-18,6.22,.49,4.7);
 for(let k=0;k<12;k++){
  const angle=k*Math.PI/6;
  rod(m.gold,[0,8.87,-18],[5.96*Math.sin(angle),8.87,-18+4.59*Math.cos(angle)],.062);
 }
 // High sanctuary arch above the raised dais.
 for(const s of [-1,1])pillar(s*6.1,-21.3,0,12,.68);
 add(arch,m.gold,0,11.86,-21.3,6.12,6.12,8);
 const hoop=new T.TorusGeometry(1,.023,6,48);
 for(const [y,r] of [[8.85,6.35],[9.18,6.12],[9.42,6.38]]){

  add(hoop,m.gold,0,y,-18,r,4.8,r).rotation.x=Math.PI/2;
 }
 return detail.build();
}
