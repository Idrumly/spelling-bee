import {vineSurface} from './stone-vine-surface.mjs';
import * as T from 'three';
import {heightAt} from './garden-exploration.mjs';
import {innerGateways,standingStones} from './garden-stones-layout.mjs';

import {hallRestoration} from './hall-restoration.mjs';
export function createGardenStones(scene,stone,wins=0,wake){
 const {restored}=hallRestoration(wins);
 const tintAt=(a,b)=>new T.Color(a).lerp(new T.Color(b),restored);
 const loader=new T.TextureLoader();
 function surface(file){
  const t=loader.load('/spelling-bee/assets/'+file,()=>wake?.());t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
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
 const rock=stone.clone();rock.color.copy(tintAt('#969998','#e3d5bf'));rock.roughness=.96;
 rock.map=surface('sanctuary/weathered-stone.webp');rock.bumpMap=rock.map;rock.bumpScale=.09;
 rock.emissiveMap=rock.map;rock.emissive.set('#99a9c0');rock.emissiveIntensity=.42+.53*restored;
 rock.color.multiplyScalar(1.8);
 // Give the feet a dark moss line, feathered along the chipped perimeter.
 const stains=[];
 for(let i=0;i<p.count;i++){
  const t=T.MathUtils.smoothstep(p.getY(i)+.062*Math.sin(p.getX(i)*27+p.getZ(i)*18),-.53,-.22);
  stains.push(...new T.Color('#62714d').lerp(new T.Color('#ffffff'),t).toArray());
 }
 block.setAttribute('color',new T.Float32BufferAttribute(stains,3));rock.vertexColors=true;
 const solids=new T.InstancedMesh(block,rock,260);solids.receiveShadow=true;root.add(solids);
 const leafGeo=new T.SphereGeometry(1,5,3),foliage=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.82}),6500);
 const blossoms=new T.InstancedMesh(leafGeo,new T.MeshStandardMaterial({color:'#ffffff',roughness:.6,emissive:'#6a8176',emissiveIntensity:.18}),5000);
 const vines=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshStandardMaterial({color:tintAt('#594234','#325942'),roughness:1}),4000);
 root.add(foliage,blossoms,vines);let sc=0,lc=0,bc=0,vc=0;
 const d=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0);
 function stamp(batch,index,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,tint='#ffffff'){
  d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.set(sx,sy,sz);d.updateMatrix();batch.setMatrixAt(index,d.matrix);batch.setColorAt(index,color.set(tint));
 }
 function slab(x,y,z,w,h,depth,angle=0,roll=0,tint='#ffffff'){stamp(solids,sc++,x,y,z,w,h,depth,0,angle,roll,tint);}
 function link(a,b){d.position.copy(a).add(b).multiplyScalar(.5);v.subVectors(b,a);d.quaternion.setFromUnitVectors(up,v.clone().normalize());d.scale.set(.028,v.length()+.014,.028);d.updateMatrix();vines.setMatrixAt(vc++,d.matrix);}
 function flower(x,y,z,n,yaw=0){const colors=['#eac8db','#c1e9ed','#f0dba8'];for(let k=0;k<5;k++){const a=k*Math.PI*2/5,side=Math.sin(a)*.12;stamp(blossoms,bc++,x+side*Math.cos(yaw),y+Math.cos(a)*.12,z-side*Math.sin(yaw),.065,.14,.045,0,yaw,-a,colors[n%3]);}stamp(blossoms,bc++,x+Math.sin(yaw)*.05,y,z+Math.cos(yaw)*.05,.045,.045,.045,0,yaw,0,'#fff0bd');}
 // Relief and frame share the same point-up hexagonal profile.
 const sealMap=surface('../garden-lab/assets/garden/henge-seal.webp');
 const face=new T.CircleGeometry(1,6,Math.PI/2);
 const seals=new T.InstancedMesh(face,new T.MeshStandardMaterial({
  map:sealMap,bumpMap:sealMap,bumpScale:.055,roughness:.73,
  color:tintAt('#b2b6b2','#fff3cf'),emissiveMap:sealMap,emissive:'#ffcd7d',emissiveIntensity:.06+restored*.61
 }),40);
 const frameGeo=new T.CylinderGeometry(1,1,1,6).rotateX(Math.PI/2);
 const frames=new T.InstancedMesh(frameGeo,new T.MeshStandardMaterial({
  color:tintAt('#4f4841','#eab85b'),metalness:.34,roughness:.54,
  emissive:'#ff980b',emissiveIntensity:restored**2*.34
 }),40);
 frames.count=seals.count=0;root.add(frames,seals);
 function crest(x,y,z,angle,offset,r){
  for(const sign of [-1,1]){
   const a=angle+(sign===1?0:Math.PI),dx=Math.sin(a),dz=Math.cos(a);
   stamp(frames,frames.count++,x+dx*offset,y,z+dz*offset,r,r,.15,0,a);
   stamp(seals,seals.count++,x+dx*(offset+.078),y,z+dz*(offset+.078),r*.93,r*.93,1,0,a);
  }
 }
 // Four original glyph dialects, with a dark cut edge and a restrained luminous centre.
 const runes=[];
 for(let dialect=0;dialect<4;dialect++){
  const c=document.createElement('canvas');c.width=128;c.height=512;const ctx=c.getContext('2d');ctx.lineJoin='round';ctx.lineCap='round';
  function marks(){
   for(let n=0;n<6;n++){
    const y=55+n*80;
    ctx.save();ctx.translate(64,y);ctx.moveTo(0,33);
    for(let i=0;i<6;i++){
     const a=Math.PI*i/3;ctx.lineTo(33*Math.sin(a),33*Math.cos(a));
    }
    ctx.closePath();
    const glyphs=['M0 21V-18 M-16 -6L0 8L16 -6','M-16 9L0 -16L16 9ZM0 9V20','M-14 -11L14 11M14 -11L-14 11M0 -20V20','M-15 0L0 -18L15 0L0 18Z','M-16 -5L0 -14L16 -5M-16 5L0 14L16 5','M-12 13V-12L13 13V-12'];
    ctx.stroke(new Path2D(glyphs[(n+dialect)%6]));ctx.restore();
   }
  }
  for(const [width,tint]of [[8,'#16151b'],[5,tintAt('#5c5246','#e4aa49').getStyle()],[2,tintAt('#80735f',['#9de8d3','#bddcee','#d7c0ef','#ffdda6'][dialect]).getStyle()]]){
   ctx.strokeStyle=tint;ctx.lineWidth=width;ctx.beginPath();marks();ctx.stroke();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,40);batch.userData.count=0;root.add(batch);runes.push(batch);
 }
 function inscription(x,y,z,w,h,depth,angle,dialect){for(const sign of [-1,1]){const a=angle+(sign===1?0:Math.PI),batch=runes[dialect%4];stamp(batch,batch.userData.count++,x+Math.sin(a)*(depth/2+.012),y,z+Math.cos(a)*(depth/2+.012),w*.42,h*.68,1,0,a,0);}}
 function climber(x,z,y,h,w,depth,angle,n,clearRune=false){
  const transform=(lx,ly,lz)=>new T.Vector3(x+lx*Math.cos(angle)+lz*Math.sin(angle),y+ly,z-lx*Math.sin(angle)+lz*Math.cos(angle));
  let previous;
  const count=clearRune?22:34;
  for(let k=0;k<=count;k++){
   const t=k/count,a=t*Math.PI*3+n,surface=vineSurface(a,w,depth,.075);
   // On guardian piers follow the outer corners instead of crossing the discs.
   const side=n%2?-1:1,front=n%4<2?1:-1;
   const sx=clearRune?side*(w*.49+.068*Math.sin(a*2)):surface.x;
   const sz=clearRune?front*(depth*.5+.055*Math.cos(a*2)):surface.z;
   const yaw=angle+(clearRune?(front===1?0:Math.PI):surface.yaw);
   const point=transform(sx,.22+t*(h-.39),sz);
   if(previous)link(previous,point);previous=point;
   const tilt=(k%2?1:-1)*(.73+Math.sin(a)*.24);
   stamp(foliage,lc++,point.x-.1*Math.sin(tilt)*Math.cos(yaw),point.y,point.z+.1*Math.sin(tilt)*Math.sin(yaw),.09,.202,.042,0,yaw,tilt,
    tintAt(['#74644d','#53562e','#394835'][k%3],['#86ac5e','#5b9558','#387869'][k%3]));
   if(k%7===n%7&&restored>((k*7+n*17)%31)/32)flower(point.x+Math.sin(yaw)*.09,point.y,point.z+Math.cos(yaw)*.09,n+k,yaw);
  }
 }
 function garland(x,y,z,width,angle,n,depth=2.05,slope=0){
  // Hang down the visible face, never through the top surface of the lintel.
  const face=x*Math.sin(angle)+z*Math.cos(angle)>0?-1:1,yaw=angle+(face<0?Math.PI:0),offset=depth/2+.24;
  let previous;for(let k=0;k<24;k++){const t=k/23,lx=(t-.5)*width,ly=-Math.sin(t*Math.PI)*.23-lx*slope,point=new T.Vector3(x+lx*Math.cos(angle)+Math.sin(yaw)*offset,y+ly,z-lx*Math.sin(angle)+Math.cos(yaw)*offset);if(previous)link(previous,point);previous=point;
   stamp(foliage,lc++,point.x,point.y,point.z,.086,.185,.045,0,yaw,(k%2?1:-1)*.81,tintAt('#665036','#5d9466'));if(k%5===0&&restored>((n*7+k)%17)/18)flower(point.x+Math.sin(yaw)*.06,point.y-.15,point.z+Math.cos(yaw)*.06,n+k,yaw);
  }
 }
 standingStones.forEach((s,i)=>{
  const y=heightAt(s.x,s.z),depth=1.8;
  slab(s.x,y+s.height/2,s.z,s.width,s.height,depth,s.angle,0,i%3?'#c3b7c5':'#a5aeb4');
  slab(s.x,y+.12,s.z,s.width+ .55,.45,2.3,s.angle,0,'#818c80');
  inscription(s.x,y+s.height*.53,s.z,s.width,s.height,depth,s.angle,i);
  climber(s.x,s.z,y,s.height,s.width,depth,s.angle,i);
  climber(s.x,s.z,y,s.height*.82,s.width,depth,s.angle,i+3);
  slab(s.x,y+s.height-.1,s.z,s.width+.26,.32,depth+.31,s.angle,0,'#c2b696');
  if(i<standingStones.length-1){const next=standingStones[i+1],x=(s.x+next.x)/2,z=(s.z+next.z)/2,top=(y+s.height+heightAt(next.x,next.z)+next.height)/2,angle=Math.atan2(-(next.z-s.z),next.x-s.x),span=Math.hypot(next.x-s.x,next.z-s.z)+s.width*.65;
   // A few missing lintels give the old ring an irregular silhouette.
   if(i%7!==4){slab(x,top+.22,z,span,1.4,2.05,angle,0,'#b6b1b8');garland(x,top+.74,z,span,angle,i);if(i%3===0)crest(x,top+.2,z,angle,1.08,.63);}
  }
 });
 innerGateways.forEach((g,i)=>{
  const y=Math.max(heightAt(g.x-3,g.z),heightAt(g.x+3,g.z));
  for(const side of [-1,1]){const x=g.x+side*3,ground=heightAt(x,g.z),h=y+3.5-ground;
   slab(x,ground+h/2,g.z,1.75,h,1.8,0,0,'#c2b8ba');slab(x,ground+.1,g.z,2.05,.4,2.1);
   slab(x,y+3.42,g.z,2.04,.32,2.08,0,0,'#dbc9a4');
   slab(x,ground+.4,g.z,1.94,.18,2,0,0,'#c4ae84');
   inscription(x,ground+h*.52,g.z,1.75,h,1.8,0,i+1);climber(x,g.z,ground,h,1.75,1.8,0,i+2,true);climber(x,g.z,ground,h,1.75,1.8,0,i+5,true);
  }
  // Radial voussoirs form a real arch with open sky visible through it.
  for(let k=0;k<9;k++){const a=(k+.5)*Math.PI/9,x=g.x+Math.cos(a)*3,yy=y+3.5+Math.sin(a)*2.4;slab(x,yy,g.z,1.19,k===4?1.34:1.07,k===4?2.16:1.95,0,a-Math.PI/2,k===4?'#dbd0bf':'#bfb3c0');}
  crest(g.x,y+5.91,g.z,0,1.13,.67);
  for(const side of [-1,1])garland(g.x+side*1.6,y+5.48,g.z,1.95,0,i,1.95,side*.69);
 });
 solids.count=sc;foliage.count=lc;blossoms.count=bc;vines.count=vc;runes.forEach(b=>b.count=b.userData.count);
 for(const batch of [solids,foliage,blossoms,vines,frames,seals,...runes]){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();}
 return root;
}
