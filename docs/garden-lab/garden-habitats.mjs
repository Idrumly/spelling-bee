import {inGuardianApproach} from './garden-stones-layout.mjs';
import {gardenRadius,moonPool} from './garden-layout.mjs';
import * as T from 'three';
import {habitats,heightAt} from './garden-exploration.mjs';
import {onGardenPath} from './garden-routes.mjs';
import {habitatDesigns} from './habitat-designs.mjs';
import {botanicalTexture} from './botanical-textures.mjs';
// Shared batches keep the ten botanical colonies inexpensive to render.
export function createGardenHabitats(scene,options={}){
 const centres=options.habitats||habitats,groundHeight=options.heightAt||heightAt;
 const root=new T.Group();root.name='Flower habitat colonies';scene.add(root);
 const mat=new T.MeshStandardMaterial({color:'white',map:botanicalTexture('leaf'),roughness:.72}),light=new T.MeshStandardMaterial({color:'white',emissive:'white',emissiveIntensity:.18,roughness:.55});
 const shapes={leaf:new T.SphereGeometry(1,10,6),stem:new T.CylinderGeometry(.035,.065,1,6),pod:new T.SphereGeometry(1,12,8),ring:new T.TorusGeometry(1,.045,5,20),stone:new T.DodecahedronGeometry(1)};
 const batches={},dummy=new T.Object3D();
 for(const [key,geo]of Object.entries(shapes)){const mesh=new T.InstancedMesh(geo,key==='pod'||key==='ring'?light:mat,1600);mesh.count=0;root.add(mesh);batches[key]=mesh;}
 function stamp(key,x,y,z,sx,sy,sz,color,rx=0,ry=0,rz=0){const b=batches[key];dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();b.setMatrixAt(b.count,dummy.matrix);b.setColorAt(b.count++,new T.Color(color));}
 centres.forEach((h,index)=>{const d=habitatDesigns[index%habitatDesigns.length];for(let n=0;n<24;n++){
  const a=n*2.399+index,r=2.4+(n%5)*.48,x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;
  if(!options.habitats&&(inGuardianApproach(x,z)||Math.hypot(x-moonPool.x,z-moonPool.z)<4.24))continue;
  if(options.canPlant?!options.canPlant(x,z):(onGardenPath(x,z,.85)||Math.hypot(x,z)>gardenRadius-1.5))continue;
  const y=groundHeight(x,z),size=.65+(n%3)*.22,c=d.color,g=d.glow;
  const stem=(height,dx=0,dz=0)=>stamp('stem',x+dx,y+height/2,z+dz,1,height,1,c);
  if(d.motif==='terrace'){for(let k=0;k<3;k++)stamp('stone',x,y+.12+k*.22,z,.8-k*.17,.18,.65-k*.13,c);}
  else if(d.motif==='pool'){stem(.23);for(let k=0;k<7;k++){const t=k*Math.PI*2/7;stamp('leaf',x+Math.sin(t)*.25,y+.24,z+Math.cos(t)*.25,.17,.05,.4,c,-.3,t);}stamp('pod',x,y+.24,z,.13,.15,.13,g);}
  else if(d.motif==='orbit'||d.motif==='spiral'){stem(size);for(let k=0;k<3;k++)stamp('ring',x,y+size+k*.18,z,.35-k*.07,.35-k*.07,.35-k*.07,g,Math.PI/2+k*.2,a+k*.4);}
  else if(d.motif==='reed'){for(let k=0;k<3;k++){const ht=size*1.8+k*.17;stem(ht,k*.17,0);stamp('pod',x+k*.17,y+ht,z,.09,.38,.09,g);}}
  else if(d.motif==='lantern'||d.motif==='chime'||d.motif==='ghost'){stem(size*1.7);stamp('pod',x,y+size*1.7,z,.24,d.motif==='chime'?.4:.29,.24,g);for(let k=0;k<3;k++)stamp('leaf',x+Math.sin(k*2.1)*.17,y+size,z+Math.cos(k*2.1)*.17,.1,.4,.04,c,.5,k*2.1,.5);if(d.motif==='ghost')stamp('ring',x,y+size*1.5,z,.36,.5,.3,c,0,a);}
  else {for(let k=0;k<7;k++){const t=k*Math.PI*2/7;stamp('leaf',x+Math.sin(t)*.25,y+.35,z+Math.cos(t)*.25,d.motif==='sail'?.25:.12,size,.035,c,.7,t,.25);}stamp('pod',x,y+.3,z,.15,.12,.15,g);}
 }});
 for(const b of Object.values(batches)){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true;b.computeBoundingSphere();}
 return root;
}
