import {gardenRadius} from './garden-layout.mjs';
import * as T from 'three';
import {heightAt,landmarks,habitats} from './garden-exploration.mjs';
import {habitatDesigns} from './habitat-designs.mjs';
import {botanicalTexture} from './botanical-textures.mjs';
import {canPlantLandscape} from './landscape-placement.mjs';

export function soilTexture(){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),data=ctx.createImageData(256,256);
 let seed=163;for(let y=0;y<256;y++)for(let x=0;x<256;x++){seed=(1664525*seed+1013904223)>>>0;const n=seed/4294967296,patch=Math.sin(x*Math.PI/32)*Math.cos(y*Math.PI/64),i=(y*256+x)*4;data.data[i]=145+patch*18+n*25;data.data[i+1]=135+patch*12+n*22;data.data[i+2]=155+patch*14+n*25;data.data[i+3]=255;}ctx.putImageData(data,0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(28,28);t.anisotropy=2;return t;
}
export function createGardenLandscape(scene,stone,rockGeometry,options={}){
 const groundHeight=options.heightAt||heightAt,plantable=options.canPlant||canPlantLandscape,rocks=options.landmarks||landmarks,centres=options.habitats||habitats;
 const limit=options.leafLimit||7000,attempts=options.attempts||2300;
 const root=new T.Group();root.name='Layered alien understory';scene.add(root);
 // Moss tint belongs to the boulder's surface, rather than a separate floating cap.
 const geo=rockGeometry.clone(),p=geo.attributes.position,colors=[],c=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),m=T.MathUtils.smoothstep(y+.18*Math.sin(x*13+z*9),.15,.75);c.set('#c5afcf').lerp(new T.Color('#618c80'),m);colors.push(c.r,c.g,c.b);}geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const rockMat=stone.clone();rockMat.vertexColors=true;rockMat.color.set('#c9bfce');
 for(const o of rocks){const m=new T.Mesh(geo,rockMat);m.position.set(o.x,groundHeight(o.x,o.z)+o.h*.45,o.z);m.scale.set(o.r,o.h*.6,o.r*.85);root.add(m);}
 // Curved, pointed blades give the undergrowth a leafy silhouette at close range.
 const leaf=new T.PlaneGeometry(1,1,...(options.leafSegments||[4,8])),lp=leaf.attributes.position;
 for(let i=0;i<lp.count;i++){const t=lp.getY(i)+.5,x=lp.getX(i)*Math.pow(Math.sin(Math.PI*t),.7);lp.setXYZ(i,x,t,Math.sin(t*Math.PI*.8)*.25+Math.abs(x)*.14);}leaf.computeVertexNormals();
 const time={value:0},motion={value:1},leafMat=new T.MeshStandardMaterial({map:botanicalTexture('leaf'),color:'white',roughness:.83,side:T.DoubleSide});
 leafMat.onBeforeCompile=s=>{s.uniforms.landscapeTime=time;s.uniforms.landscapeMotion=motion;s.vertexShader='uniform float landscapeTime; uniform float landscapeMotion;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x += landscapeMotion * .045 * position.y * position.y * sin(landscapeTime*.8+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3);');};
 const leaves=new T.InstancedMesh(leaf,leafMat,limit),buds=new T.InstancedMesh(new T.SphereGeometry(1,8,5),new T.MeshStandardMaterial({color:'white',roughness:.65,emissive:'#4e6a60',emissiveIntensity:.22}),850);
 const pebbles=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({map:stone.map,color:'white',roughness:1}),850);root.add(leaves,buds,pebbles);let lc=0,bc=0,pc=0;
 const d=new T.Object3D();let seed=71236;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 function stamp(batch,i,x,y,z,sx,sy,sz,rx,ry,rz,tint){d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.rotation.set(rx,ry,rz);d.updateMatrix();batch.setMatrixAt(i,d.matrix);batch.setColorAt(i,c.set(tint));}
 for(let i=0;i<attempts&&lc+7<=limit;i++){
  const [x,z]=options.sample?options.sample(rand,i):[(rand()-.5)*gardenRadius*2,(rand()-.5)*62];if(!plantable(x,z))continue;
  const density=.5+.25*Math.sin(x*.42+Math.cos(z*.3))+.25*Math.cos(z*.56);if(rand()>density)continue;
  const y=groundHeight(x,z);let nearest=0,distance=Infinity;centres.forEach((h,j)=>{const dist=Math.hypot(x-h.x,z-h.z);if(dist<distance){distance=dist;nearest=j;}});
  const design=habitatDesigns[nearest%habitatDesigns.length],tint=options.leafTint||(distance<6?design.color:['#8cbead','#719b9a','#b5a2bd','#a3b798'][i%4]),size=(.3+rand()*.55)*(options.growthAt?options.growthAt(x,z):(options.growth||1));
  for(let k=0;k<7;k++){const a=k*Math.PI*2/7+rand()*.2;stamp(leaves,lc++,x,y+.035,z,.28+rand()*.17,size, size,.7,a,0,tint);}
  if(bc<850&&i%4===0){stamp(buds,bc++,x,y+size*.6,z,.065,.12,.065,0,i,0,design.glow);}
  if(pc<850&&i%3===0){const xx=x+.2,zz=z+.15;stamp(pebbles,pc++,xx,groundHeight(xx,zz)+.02,zz,.12,.06,.16,0,i,0,['#a58ba9','#6c6888','#b49faf'][i%3]);}
 }
 leaves.count=lc;buds.count=bc;pebbles.count=pc;for(const b of [leaves,buds,pebbles]){b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere();}
 return {update(seconds,moving){time.value=seconds;motion.value=moving?1:0;}};
}
