import {firstMemorySeed} from './hall-mosaic.mjs?v=grand-1';
import {proclamation} from './hall-proclamation.mjs?v=grand-1';
import {columnBees} from './hall-bees.mjs?v=grand-1';
import * as T from 'three';
import {galleries} from './grand-galleries.mjs?v=grand-1';
import {createBay,instanceBays} from './hall-bay-geometry.mjs';
// A 28 × 48 metre shell. No gameplay state or competition machinery lives here.
export function createHall(m,repaint){
 const root=new T.Group(),box=new T.BoxGeometry(1,1,1),hex=new T.CylinderGeometry(.71,.71,.05,6);
 hex.rotateY(Math.PI/6);
 const p=hex.attributes.position,n=hex.attributes.normal,u=hex.attributes.uv;
 for(let i=0;i<p.count;i++)if(Math.abs(n.getY(i))>.9)u.setXY(i,.5+p.getX(i)/1.42,.5+p.getZ(i)/1.42);
 const add=(g,mat,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;};
 const block=(mat,x,y,z,w,h,d)=>add(box,mat,x,y,z,w,h,d);
 const panel=createBay(m,{panelOnly:true});
 for(const side of [-1,1])for(let bay=0;bay<6;bay++){
  const part=panel.clone(true);part.rotation.y=side*Math.PI/2;
  part.position.set(-side*10.5,0,-20+bay*8);root.add(part);
 }
 block(m.stone,0,-.19,0,28,.3,48);
 const step=Math.sqrt(3)*.71;
 for(let col=-12;col<=12;col++)for(let row=-19;row<=19;row++){
  const x=col*1.065,z=row*step+(Math.abs(col)%2)*step/2;
  // One continuous grid; the aisle is a colour change, never an overlay.
  const aisle=Math.abs(col)<=2, border=Math.abs(col)===3;
  const mat=border?m.ivory:aisle?m.tile:(col+row)%4===0?m.ivory:m.tile;
  const tile=add(hex,mat,x,0,z);tile.rotation.y=((col+row)%3)*Math.PI*2/3;
 }
 for(const x of [-3.66,3.66])block(m.gold,x,.032,0,.045,.015,47.8);
 // Ceremonial end: shallow steps and a pediment establish the future dais location.
 for(let i=0;i<3;i++)block(m.stone,0,.12+i*.22,-21-i*.65,13-i,.24,5-i*1.3);
 block(m.purple,0,4.4,-24.15,28,8.8,.4);
 for(const x of [-8,-6,6,8]){
  block(m.stone,x,4.2,-23.7,.7,8.4,.6);
  block(m.gold,x,7.9,-23.3,1,.22,.8);
 }
 block(m.stone,0,7.5,-23.3,13,.35,.8);
 const ped=new T.Shape();ped.moveTo(-6.7,0);ped.lineTo(0,1.2);ped.lineTo(6.7,0);ped.closePath();
 add(new T.ExtrudeGeometry(ped,{depth:.3,bevelEnabled:false}),m.stone,0,7.7,-23.2);
 const emblem=new T.TorusGeometry(1.5,.06,8,48);add(emblem,m.gold,0,5.5,-23.85);
 const seal=new T.CylinderGeometry(1.3,1.3,.08,6);const sealMesh=add(seal,m.gold,0,5.5,-23.84);sealMesh.rotation.x=Math.PI/2;
 // Entry portal remains a physical opening, not a teleport to the playable vestibule.
 for(const x of [-8.5,8.5])block(m.stone,x,4.25,24,11,8.5,.6);
 block(m.stone,0,7.55,24,6,1.5,.6);
 for(const x of [-3.1,3.1])block(m.gold,x,3.4,23.65,.1,6.8,.12);
 block(m.gold,0,6.85,23.65,6.3,.12,.12);
 const plane=new T.PlaneGeometry(1,1),lightMat=new T.MeshBasicMaterial({map:m.sunlight,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 // A roof light marks the future dais; the wax walls cast no window patterns.
 const patch=add(plane,lightMat,0,.045,-16,8,8,1);patch.rotation.x=-Math.PI/2;
 const gallery=galleries(root,m,add,block,repaint);
 const mesh=instanceBays(root,1),bees=columnBees();
 const banner=proclamation();const mosaic=firstMemorySeed(m.stone,repaint);mesh.add(gallery.root,bees.root,banner.root,mosaic.root);
 return {source:root,mesh,bees,banner,mosaic,gallery,dispose(){gallery.dispose();mosaic.dispose();bees.dispose();banner.dispose()}};
}
