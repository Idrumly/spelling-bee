import {vineSurface} from './stone-vine-surface.mjs';
import * as T from 'three';
import {heightAt} from './garden-exploration.mjs';
import {innerGateways,standingStones} from './garden-stones-layout.mjs';

// Static instancing: eight batches for the complete henge, carvings and vegetation.
export function createGardenStones(scene,stone){
 const root=new T.Group();root.name='Carved Moonbloom henge';scene.add(root);
 const block=new T.BoxGeometry(1,1,1,8,10,6),p=block.attributes.position;
 const v=new T.Vector3(),core=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);core.copy(v).clampScalar(-.39,.39);v.sub(core).normalize().multiplyScalar(.11).add(core);
  // Keep the central front/back panels intact for their inlaid carvings.
  const edge=Math.max(Math.abs(v.x),Math.abs(v.y));
  if(edge>.35){v.x+=.018*Math.sin(v.y*29+v.z*17);v.y+=.012*Math.sin(v.x*23-v.z*31);}
  p.setXYZ(i,v.x,v.y,v.z);
 }block.computeVertexNormals();
 const rock=stone.clone();rock.color.set('#d4c5d2');rock.roughness=1;rock.bumpScale=.12;
 const solids=new T.InstancedMesh(block,rock,160);solids.receiveShadow=true;root.add(solids);
 const leafGeo=new T.SphereGeometry(1,7,5),foliage=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.82}),6500);
 const blossoms=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.6,emissive:'#6a8176',emissiveIntensity:.18}),5000);
 const vines=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshStandardMaterial({color:'#53694b',roughness:1}),4000);
 root.add(foliage,blossoms,vines);let sc=0,lc=0,bc=0,vc=0;
 const d=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0);
 function stamp(batch,index,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,tint='#ffffff'){
  d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.set(sx,sy,sz);d.updateMatrix();batch.setMatrixAt(index,d.matrix);batch.setColorAt(index,color.set(tint));
 }
 function slab(x,y,z,w,h,depth,angle=0,roll=0,tint='#ffffff'){stamp(solids,sc++,x,y,z,w,h,depth,0,angle,roll,tint);}
 function link(a,b){d.position.copy(a).add(b).multiplyScalar(.5);v.subVectors(b,a);d.quaternion.setFromUnitVectors(up,v.clone().normalize());d.scale.set(.045,v.length(),.045);d.updateMatrix();vines.setMatrixAt(vc++,d.matrix);}
 function flower(x,y,z,n,yaw=0){const colors=['#eac8db','#c1e9ed','#f0dba8'];for(let k=0;k<5;k++){const a=k*Math.PI*2/5,side=Math.sin(a)*.12;stamp(blossoms,bc++,x+side*Math.cos(yaw),y+Math.cos(a)*.12,z-side*Math.sin(yaw),.065,.14,.045,0,yaw,-a,colors[n%3]);}stamp(blossoms,bc++,x+Math.sin(yaw)*.05,y,z+Math.cos(yaw)*.05,.045,.045,.045,0,yaw,0,'#fff0bd');}
 // Four original glyph dialects, with a dark cut edge and a restrained luminous centre.
 const runes=[];
 for(let dialect=0;dialect<4;dialect++){
  const c=document.createElement('canvas');c.width=128;c.height=512;const ctx=c.getContext('2d');ctx.lineJoin='round';ctx.lineCap='round';
  function marks(){for(let n=0;n<6;n++){const y=40+n*76,s=(n+dialect)%2?1:-1;ctx.moveTo(64,y-20);ctx.lineTo(64+s*25,y);ctx.lineTo(64,y+22);ctx.lineTo(64,y-20);ctx.moveTo(64,y);ctx.lineTo(64-s*30,y+13);if((n+dialect)%3===0){ctx.moveTo(38,y-27);ctx.lineTo(90,y-27);}else{ctx.moveTo(64,y+22);ctx.lineTo(64,y+34);}}}
  for(const [width,tint]of [[12,'#151a26'],[7,'#246466'],[2.8,['#9de8d3','#bddcee','#d7c0ef','#e6d6a6'][dialect]]]){ctx.strokeStyle=tint;ctx.lineWidth=width;ctx.beginPath();marks();ctx.stroke();}
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,40);batch.userData.count=0;root.add(batch);runes.push(batch);
 }
 function inscription(x,y,z,w,h,depth,angle,dialect){for(const sign of [-1,1]){const a=angle+(sign===1?0:Math.PI),batch=runes[dialect%4];stamp(batch,batch.userData.count++,x+Math.sin(a)*(depth/2+.012),y,z+Math.cos(a)*(depth/2+.012),w*.48,h*.65,1,0,a,0);}}
 function climber(x,z,y,h,w,depth,angle,n,clearRune=false){
  const transform=(lx,ly,lz)=>new T.Vector3(x+lx*Math.cos(angle)+lz*Math.sin(angle),y+ly,z-lx*Math.sin(angle)+lz*Math.cos(angle));
  let previous;
  for(let k=0;k<=34;k++){const t=k/34,a=t*Math.PI*3+n,surface=vineSurface(a,w,depth),yaw=surface.yaw+angle,ly=.55+t*Math.max(.1,h-1.4),sx=clearRune&&ly>.85&&ly<2.95?(n%2?-1:1)*(w/2+.22):surface.x,point=transform(sx,ly,surface.z);if(previous)link(previous,point);previous=point;
   stamp(foliage,lc++,point.x,point.y,point.z,.12,.28,.055,0,yaw,Math.sin(a)*.35,['#66845b','#7e9a73','#426d68'][k%3]);
   if(k%7===n%7)flower(point.x+Math.sin(yaw)*.07,point.y,point.z+Math.cos(yaw)*.07,n+k,yaw);
  }
 }
 function garland(x,y,z,width,angle,n,depth=2.05){
  // Hang down the visible face, never through the top surface of the lintel.
  const face=x*Math.sin(angle)+z*Math.cos(angle)>0?-1:1,yaw=angle+(face<0?Math.PI:0),offset=depth/2+.24;
  let previous;for(let k=0;k<24;k++){const t=k/23,lx=(t-.5)*width,ly=-Math.sin(t*Math.PI)*.35,point=new T.Vector3(x+lx*Math.cos(angle)+Math.sin(yaw)*offset,y+ly,z-lx*Math.sin(angle)+Math.cos(yaw)*offset);if(previous)link(previous,point);previous=point;
   stamp(foliage,lc++,point.x,point.y,point.z,.20,.13,.055,0,yaw,Math.sin(t*4)*.4,'#607b56');if(k%5===0)flower(point.x+Math.sin(yaw)*.06,point.y-.15,point.z+Math.cos(yaw)*.06,n+k,yaw);
  }
 }
 standingStones.forEach((s,i)=>{
  const y=heightAt(s.x,s.z),depth=1.8;
  slab(s.x,y+s.height/2,s.z,s.width,s.height,depth,s.angle,0,i%3?'#c3b7c5':'#a5aeb4');
  slab(s.x,y+.12,s.z,s.width+ .55,.45,2.3,s.angle,0,'#818c80');
  inscription(s.x,y+s.height*.53,s.z,s.width,s.height,depth,s.angle,i);
  climber(s.x,s.z,y,s.height,s.width,depth,s.angle,i);
  climber(s.x,s.z,y,s.height*.82,s.width,depth,s.angle,i+3);
  if(i<standingStones.length-1){const next=standingStones[i+1],x=(s.x+next.x)/2,z=(s.z+next.z)/2,top=(y+s.height+heightAt(next.x,next.z)+next.height)/2,angle=Math.atan2(-(next.z-s.z),next.x-s.x),span=Math.hypot(next.x-s.x,next.z-s.z)+s.width*.65;
   // A few missing lintels give the old ring an irregular silhouette.
   if(i%7!==4){slab(x,top+.22,z,span,1.4,2.05,angle,0,'#b6b1b8');garland(x,top+.99,z,span,angle,i);}
  }
 });
 innerGateways.forEach((g,i)=>{
  const y=Math.max(heightAt(g.x-3,g.z),heightAt(g.x+3,g.z));
  for(const side of [-1,1]){const x=g.x+side*3,ground=heightAt(x,g.z),h=y+3.5-ground;
   slab(x,ground+h/2,g.z,1.75,h,1.8,0,0,'#c2b8ba');slab(x,ground+.1,g.z,2.05,.4,2.1);
   inscription(x,ground+h*.52,g.z,1.75,h,1.8,0,i+1);climber(x,g.z,ground,h,1.75,1.8,0,i+2,true);climber(x,g.z,ground,h*.8,1.75,1.8,0,i+5,true);
  }
  // Radial voussoirs form a real arch with open sky visible through it.
  for(let k=0;k<9;k++){const a=(k+.5)*Math.PI/9,x=g.x+Math.cos(a)*3,yy=y+3.5+Math.sin(a)*2.4;slab(x,yy,g.z,1.13,.95,1.95,0,a-Math.PI/2,k===4?'#dbd0bf':'#bfb3c0');}
  garland(g.x,y+6.25,g.z,3.8,0,i,1.95);
 });
 solids.count=sc;foliage.count=lc;blossoms.count=bc;vines.count=vc;runes.forEach(b=>b.count=b.userData.count);
 for(const batch of [solids,foliage,blossoms,vines,...runes]){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();}
 return root;
}
