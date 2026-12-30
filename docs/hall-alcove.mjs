import {scholarsDebris} from './forgotten-scholars.mjs?v=grand-1';
import {caveIn} from './vestibule-grit.mjs?v=grand-1';
import * as T from 'three';
import {instanceBays} from './hall-bay-geometry.mjs';

// The modest, apparently complete vestibule. The grand Hall is not loaded behind it.
export function createAlcove(m){
 const root=new T.Group(),box=new T.BoxGeometry(1,1,1),column=new T.CylinderGeometry(1,1,1,12);
 const stone=m.stone,wood=m.wood,earth=m.soil;
 const rubble=m.purple;
 const add=(g,mat,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;};
 const block=(mat,x,y,z,w,h,d)=>add(box,mat,x,y,z,w,h,d);
 // Continuous packed earth, gently rutted at the edges, without tile seams.
 const ground=new T.PlaneGeometry(13,25,32,48);ground.rotateX(-Math.PI/2);const points=ground.attributes.position;
 for(let i=0;i<points.count;i++){const x=points.getX(i),z=points.getZ(i);points.setY(i,-.06+Math.sin(x*4+z)*Math.cos(z*3)*.025*Math.min(1,Math.abs(x)/3));}
 ground.computeVertexNormals();add(ground,earth,0,0,-7.5);
 // Limewash covers plain masonry. Shallow remnants of pilasters are almost buried in it.
 for(const side of [-1,1]){
  if(side<0)block(stone,side*6.5,3.65,-7.5,.5,7.3,25);
  else{
   block(stone,6.5,3.65,-17,.5,7.3,6);
   block(stone,6.5,3.65,-1,.5,7.3,12);
   // The damaged face exposes old masonry, not a view of the concealed Hall.
   block(rubble,6.67,3.65,-10.5,.3,7.3,7);
   for(let row=0;row<10;row++)for(let col=0;col<7;col++){
    const z=-13.5+col+(row%2)*.12,y=.35+row*.7;
    const loose=block(rubble,6.35-(row<3?.15:0),y,z,.45,.56+(col%3)*.04,.83);
    loose.rotation.x=Math.sin(row*7+col)*.07;loose.rotation.z=Math.sin(col+row)*.035;
   }
   for(let i=0;i<7;i++){
    block(stone,6.13,.55+(i%3)*.18,-13.5+i,.13,1.1+(i%3)*.36,.92);
    block(stone,6.13,6.95-(i%3)*.08,-13.5+i,.13,.7+(i%3)*.16,.92);
   }
  }
  for(const z of [-17,-3,3]){
   block(stone,side*6.18,2.9,z,.16,5.8,.46);
   block(stone,side*6.12,5.8,z,.2,.15,.72);
  }
  // Rough foundation stones exposed where the whitewash has worn away.
  for(let i=0;i<25;i++){const o=block(rubble,side*6.19,.16+(i%3)*.07,-19+i*.95,.18,.3+(i%4)*.06,.65+(i%3)*.08);o.rotation.y=(i%3-1)*.08;}
 }
 for(const side of [-1,1])block(stone,side*4.75,3.65,-20,3.5,7.3,.5);
 block(stone,0,7.025,-20,6,.55,.5);


 block(stone,-5.15,3.3,-19.67,.16,5.1,.14);
 // A plain plank door returns toward the grand exterior.
 block(stone,0,3.65,5,13,7.3,.5);
 for(let i=0;i<7;i++)block(wood,-1.5+i*.5,2.5,4.68,.47,5,.16);
 for(const x of [-1.9,1.9])block(wood,x,2.7,4.4,.25,5.6,.3);
 block(wood,0,5.5,4.4,4.2,.3,.3);
 // Rough joists and thin roof laths replace all decorative coffers and gold medallions.
 const roofShape=new T.Shape();roofShape.moveTo(-6.5,-20);roofShape.lineTo(6.5,-20);roofShape.lineTo(6.5,5);roofShape.lineTo(-6.5,5);roofShape.closePath();
 const breach=new T.Path();[[1.1,-12.8],[1.7,-13.3],[3,-13],[3.7,-13.4],[4.9,-12.7],[4.6,-11.5],[5,-10.7],[4.6,-8.5],[3.5,-8.8],[2.8,-8.2],[1.4,-8.6],[1.6,-9.7],[.9,-10.6]].forEach(([x,z],i)=>i?breach.lineTo(x,z):breach.moveTo(x,z));breach.closePath();roofShape.holes.push(breach);
 const roof=add(new T.ExtrudeGeometry(roofShape,{depth:.18,bevelEnabled:false}),earth,0,7.34,0);roof.rotation.x=Math.PI/2;
 for(let x=-6.3;x<=6.3;x+=.32){
  if(x>.85&&x<5.05){const edge=-13.35+Math.sin(x*8)*.22;block(wood,x,7.06,(-20+edge)/2,.19,.1,edge+20);const near=-8.15+Math.cos(x*9)*.24;block(wood,x,7.06,(near+5)/2,.19,.1,5-near);}
  else block(wood,x,7.06,-7.5,.19,.1,25);
 }
 for(let z=-18;z<=4;z+=4.4){
  if(z>-13.5&&z<-8){block(wood,-2.7,6.85,z,7.4,.34,.36);const broken=block(wood,5.65,6.8,z,1.5,.34,.36);broken.rotation.z=-.13;}
  else{const beam=block(wood,0,6.85,z,12.8,.34,.36);beam.rotation.z=Math.sin(z)*.009;}
 }
 // Cheap sky and a fixed pool of light: the opening is real geometry, not painted onto the roof.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=skyCanvas.height=256;const skyCtx=skyCanvas.getContext('2d'),skyGradient=skyCtx.createLinearGradient(0,0,256,256);
 skyGradient.addColorStop(0,'#59647e');skyGradient.addColorStop(1,'#b5b0bc');skyCtx.fillStyle=skyGradient;skyCtx.fillRect(0,0,256,256);skyCtx.fillStyle='#e2d8d1';skyCtx.beginPath();skyCtx.arc(150,120,34,0,Math.PI*2);skyCtx.fill();
 const skyTexture=new T.CanvasTexture(skyCanvas);skyTexture.colorSpace=T.SRGBColorSpace;
 const skyMat=new T.MeshBasicMaterial({map:skyTexture,side:T.DoubleSide});const sky=add(new T.PlaneGeometry(40,16),skyMat,3,11,-11);sky.rotation.x=Math.PI/2;
 const lightMat=new T.MeshBasicMaterial({map:m.sunlight,color:'#cad8ef',transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending});const pool=add(new T.PlaneGeometry(4,6),lightMat,3,.012,-10.5);pool.rotation.x=-Math.PI/2;
 function timber(a,b,width=.24){const start=new T.Vector3(...a),end=new T.Vector3(...b),o=add(box,wood,...start.clone().add(end).multiplyScalar(.5).toArray(),width,start.distanceTo(end),width);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());return o;}
 block(wood,6.02,5.35,-10.5,.35,.35,7.3);
 for(const z of [-13.3,-7.7]){timber([4.65,.1,z],[6.02,5.35,z],.3);block(wood,4.65,.12,z,.65,.22,.6);}
 timber([6,.65,-13.3],[6,5.35,-7.7],.2);timber([6,.65,-7.7],[6,5.35,-13.3],.2);
 // A small abandoned reading desk, rather than the later Hall's grand library.
 block(wood,-4.5,1.35,-4.5,2.2,.15,1.1);
 for(const x of [-5.35,-3.65])for(const z of [-4.85,-4.15])block(wood,x,.67,z,.14,1.3,.14);
 for(let i=0;i<4;i++){const book=block(i%2?rubble:wood,-4.6,1.48+i*.12,-4.5,.85,.1,.6);book.rotation.y=i*.12;}
 add(column,wood,-4.3,.7,-2.9,.45,.13,.45);block(wood,-4.3,.34,-2.9,.22,.65,.22);
 // A few settled fragments and fine corner webs, kept out of the walking aisle.
 const chip=new T.DodecahedronGeometry(1,0);caveIn(add,chip,stone,rubble);
 for(let i=0;i<20;i++){const side=i%2?1:-1,o=add(chip,rubble,side*(5.2+(i%3)*.2),.1,-18+(i*3.17)%21,.12+(i%3)*.06,.1,.18);o.rotation.set(i,.3*i,.7*i);}
 for(let i=0;i<24;i++){const o=add(chip,i%4?rubble:stone,4.95+(i%4)*.27,.12+(i%3)*.08,-13.7+(i*1.31)%6.8,.22+(i%3)*.08,.13+(i%3)*.06,.32);o.rotation.set(i,i*.8,.2*i);}
 for(let i=0;i<5;i++){const o=block(wood,4.9+(i%2)*.4,.13,-11+i*.55,.09,.07,.8);o.rotation.y=i*.8;}
 const green=new T.MeshStandardMaterial({color:'#59683b',roughness:1,side:T.DoubleSide}),dry=new T.MeshStandardMaterial({color:'#89805a',roughness:1,side:T.DoubleSide});
 const leafPositions=[];for(let i=0;i<5;i++){const t=i/5,u=(i+1)/5;for(const [v,s] of [[t,-1],[t,1],[u,-1],[t,1],[u,1],[u,-1]])leafPositions.push(s*Math.sin(v*Math.PI)*.09,v*.75,v*v*.3);}
 const leaf=new T.BufferGeometry();leaf.setAttribute('position',new T.Float32BufferAttribute(leafPositions,3));leaf.computeVertexNormals();
 for(let i=0;i<54;i++){
  const side=i%2?1:-1,x=side*(5.45+(i%3)*.19),z=-18.7+(i*1.37)%22;
  for(let j=0;j<5;j++){const o=add(leaf,i%5===0?dry:green,x,-.03,z);o.rotation.y=j*Math.PI*.4+i;o.scale.setScalar(.55+(i%6)*.14);o.rotation.z=Math.sin(i+j)*.2;}
 }
 // Old reading lamp and the remains of a timber dado.
 const lantern=new T.MeshBasicMaterial({color:'#ffe297'});
 const brass=new T.MeshStandardMaterial({color:'#99632d',metalness:.64,roughness:.43});
 const facet=new T.CylinderGeometry(1,1,1,6);
 const lamp=(y,r,h,m)=>add(facet,m,-3.78,y,-4.43,r,h,r);
 lamp(1.49,.24,.11,brass);lamp(1.81,.17,.55,lantern);lamp(2.1,.22,.09,brass);lamp(2.2,.11,.11,brass);
 for(let i=0;i<6;i++)block(brass,-3.78+.18*Math.cos(i*Math.PI/3),1.81,-4.43+.18*Math.sin(i*Math.PI/3),.025,.55,.025);
 for(const side of [-1,1]){
  for(const [z,length] of side<0?[[-7.5,25]]:[[-17,6],[-1,12]]){
   for(const y of [.5,1.7,5.9])block(wood,side*6.13,y,z,.18,.13,length);
   for(let i=0;i<length;i++)block(wood,side*6.17,1.09,z-length/2+i+.5,.09,1.12,.97);
  }
  for(const z of [-17,-6.2,1.7]){
   block(wood,side*6.,3.5,z,.35,7,.39);
   timber([side*5.96,4.8,z],[side*4.0,6.96,z],.28);
   for(const y of [.45,1.69,4.7,5.86])block(brass,side*6,y,z,.42,.075,.46);
  }
 }
 const threads=[],webMat=new T.LineBasicMaterial({color:'#d9cbbb',transparent:true,opacity:.28});
 for(const side of [-1,1]){
  const origin=new T.Vector3(side*6.15,6.8,-19.65),ends=[];
  for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;ends.push(new T.Vector3(origin.x-side*Math.cos(a)*1.9,origin.y-Math.sin(a)*1.7,origin.z+.02));}
  for(const e of ends)threads.push(origin,e);
  for(const t of [.25,.5,.75,1])for(let i=1;i<ends.length;i++)threads.push(origin.clone().lerp(ends[i-1],t),origin.clone().lerp(ends[i],t));
 }
 const relics=scholarsDebris({m,add,block,leaf,column,brass,green});
 const mesh=instanceBays(root,1),web=new T.LineSegments(new T.BufferGeometry().setFromPoints(threads),webMat);mesh.add(web,relics.split);
 return {source:root,mesh,dispose(){relics.dispose();web.geometry.dispose();webMat.dispose();skyTexture.dispose();},constrain(position){position.x=T.MathUtils.clamp(position.x,-5.35,5.35);position.z=T.MathUtils.clamp(position.z,-19,3.8);if(position.x<-3.1&&position.z>-5.3&&position.z<-2.2)position.x=-3.1;if(position.x>4.15&&position.z>-14&&position.z<-7)position.x=4.15;}};
}
