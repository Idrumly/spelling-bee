import * as T from 'three';
import {botanicalTexture} from './botanical-textures.mjs';

// A reusable planted approach. Instancing keeps the layered border inexpensive.
export function createWelcomeClearing(scene,{heightAt=()=>0,originZ=23,scale=1,pathDirection=1}={}){
 const root=new T.Group();root.name='Welcome clearing';scene.add(root);
 let seed=418;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const time={value:0},motion={value:0};
 const leaves=new T.MeshStandardMaterial({map:botanicalTexture('leaf'),color:'#b9d9bc',side:T.DoubleSide,roughness:.78});
 leaves.onBeforeCompile=s=>{s.uniforms.clearingTime=time;s.uniforms.clearingMotion=motion;s.vertexShader='uniform float clearingTime; uniform float clearingMotion;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x += clearingMotion * .055 * position.y * position.y * sin(clearingTime + instanceMatrix[3].x);');};
 const petals=new T.MeshStandardMaterial({map:botanicalTexture('petal'),color:'#ecb8e3',roughness:.55,side:T.DoubleSide,emissive:'#704574',emissiveIntensity:.3});
 const geo=new T.SphereGeometry(1,10,6),foliage=new T.InstancedMesh(geo,leaves,3600),blooms=new T.InstancedMesh(geo,petals,900),cores=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:'#bbffe2'}),150);
 const stoneMap=new T.TextureLoader().load('assets/sanctuary/weathered-stone.webp');stoneMap.colorSpace=T.SRGBColorSpace;
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),new T.MeshStandardMaterial({color:'#8b7b93',map:stoneMap,bumpMap:stoneMap,bumpScale:.05,roughness:1}),110);
 root.add(foliage,blooms,cores,stones);let fi=0,bi=0,ci=0,si=0;const d=new T.Object3D();
 function stamp(batch,i,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,color){const wx=x*scale,wz=originZ+z*scale;d.position.set(wx,heightAt(wx,wz)+y*scale,wz);d.scale.set(sx*scale,sy*scale,sz*scale);d.rotation.set(rx,ry,rz);d.updateMatrix();batch.setMatrixAt(i,d.matrix);if(color)batch.setColorAt(i,new T.Color(color));}
 const pathX=z=>pathDirection*-2.5*(1-Math.cos(Math.min(1,Math.max(0,-z/8))*Math.PI));
 // An unbroken readable approach, with enough width to move without brushing plants.
 for(let j=0;j<34;j++){const z=4-j*.37,x=pathX(z);for(const side of [-1,0,1])stamp(stones,si++,x+side*.56,.035,z,.32,.07,.25,0,rand(),0);}
 for(let j=0;j<46;j++){
  const z=3-j*.27,x=pathX(z),side=j%2?1:-1,bx=x+side*(1.55+rand()*1.35),bz=z+(rand()-.5)*.4;
  // Arching fronds with paired leaflets instead of a flat carpet.
  for(let f=0;f<5;f++){const angle=f*Math.PI*2/5+rand()*.3,len=.7+rand()*.65;
   for(let k=0;k<7;k++){const t=k/7,r=t*len,y=.12+Math.sin(t*Math.PI*.8)*len*.65;for(const hand of [-1,1]){const a=angle+hand*.5;stamp(foliage,fi++,bx+Math.sin(angle)*r+Math.cos(angle)*hand*.12,y,bz+Math.cos(angle)*r-Math.sin(angle)*hand*.12,.09*(1-t*.5),.27*(1-t*.6),.025,.7,a,hand*.4,['#8bc5a1','#6eb8ae','#b5c780'][j%3]);}}
  }
  if(j%2===0){const h=.65+rand()*.5;for(let p=0;p<6;p++){const a=p*Math.PI/3;stamp(blooms,bi++,bx+Math.sin(a)*.14,h,bz+Math.cos(a)*.14,.11,.28,.055,Math.cos(a)*.7,0,-Math.sin(a)*.7);}stamp(cores,ci++,bx,h+.03,bz,.08,.13,.08);}
 }
 foliage.count=fi;blooms.count=bi;cores.count=ci;stones.count=si;
 for(const b of [foliage,blooms,cores,stones]){b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere();}
 const positions=[];for(let i=0;i<60;i++){const z=3-rand()*12,x=pathX(z)+(i%2?1:-1)*(1.5+rand()*2);positions.push(x*scale,heightAt(x*scale,originZ+z*scale)+(.4+rand()*1.5)*scale,originZ+z*scale);}
 const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3)),new T.PointsMaterial({color:'#c5ffb6',size:.055*scale,transparent:true,opacity:.8,depthWrite:false}));root.add(sparks);
 return {update(seconds,enabled){time.value=seconds;motion.value=enabled?1:0;sparks.position.y=enabled?Math.sin(seconds*.7)*.08:0;}};
}
