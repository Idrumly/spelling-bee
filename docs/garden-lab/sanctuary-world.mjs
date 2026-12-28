import {hallRestoration} from './hall-restoration.mjs';
import {canPlantLandscape} from './landscape-placement.mjs';
import {gardenScale,gardenPoint} from './garden-layout.mjs';
import * as T from 'three';
import {heightAt} from './garden-exploration.mjs';

// Decorative rendering only: no progression or collision state lives here.
export function createSanctuary(scene,stone,wake,wins=0){
 const {restored}=hallRestoration(wins);
 let seed=1349;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const time={value:0},moving={value:1},traps=[];
 const root=new T.Group();root.name='Moonbloom sanctuary';scene.add(root);
 const tex=new T.TextureLoader().load('assets/sanctuary/weathered-stone.webp',wake);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,3);tex.anisotropy=2;
 stone.color.set('#b1a4b7');stone.map=tex;stone.bumpMap=tex;stone.bumpScale=.17;stone.roughness=1;stone.needsUpdate=true;
 function canvasTexture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
 const sky=canvasTexture(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#080e28');g.addColorStop(.5,'#272650');g.addColorStop(.8,'#6c5684');g.addColorStop(1,'#c39aa3');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<90;i++){const x=rand()*w,y=100+Math.sin(x*.004)*130+rand()*130,r=40+rand()*140;const n=c.createRadialGradient(x,y,0,x,y,r);n.addColorStop(0,i%2?'#9272c016':'#65b9cf12');n.addColorStop(1,'#00000000');c.fillStyle=n;c.fillRect(x-r,y-r,r*2,r*2);}for(let i=0;i<2300;i++){const x=rand()*w,y=rand()*h*.78;c.fillStyle=i%3?'#e6deff':'#a5e7ee';c.globalAlpha=.25+rand()*.7;c.beginPath();c.arc(x,y,rand()<.02?1.8:.35+rand()*.65,0,7);c.fill();}c.globalAlpha=1;});sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;
 const moonMap=canvasTexture(512,256,(c,w,h)=>{c.fillStyle='#c6b4cb';c.fillRect(0,0,w,h);for(let i=0;i<3200;i++){c.fillStyle=i%2?'#76648415':'#eee0d519';c.beginPath();c.ellipse(rand()*w,rand()*h,1+rand()*18,1+rand()*10,0,0,7);c.fill();}});
 const moonMaterial=new T.MeshStandardMaterial({map:moonMap,color:'#d8badc',roughness:1,emissive:'#68516f',emissiveIntensity:.6});
 function moon(x,y,z,r){const m=new T.Mesh(new T.SphereGeometry(r,48,32),moonMaterial);m.position.set(x,y,z);root.add(m);}
 moon(20,36,-74,18);moon(-33,24,-85,6);
 const leafMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.7,side:T.DoubleSide});
 const petalMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:.55,emissive:'#65503c',emissiveIntensity:.3});
 const leafGeo=new T.SphereGeometry(1,8,5),leaves=new T.InstancedMesh(leafGeo,leafMat,5000),petals=new T.InstancedMesh(leafGeo,petalMat,5000);root.add(leaves,petals);let lc=0,pc=0;const d=new T.Object3D();
 function stamp(batch,i,x,y,z,sx,sy,sz,rz,color,ry=0){d.position.set(x,y,z);d.rotation.set(0,ry,rz);d.scale.set(sx,sy,sz);d.updateMatrix();batch.setMatrixAt(i,d.matrix);batch.setColorAt(i,new T.Color(color));}
 function blossom(x,y,z,r,n){const colors=['#ffb8a5','#d7c6ff','#93e4ef','#ffe3a0'];for(let k=0;k<5;k++){const a=k*Math.PI*2/5;stamp(petals,pc++,x+Math.sin(a)*r,y+Math.cos(a)*r,z,r*.55,r,.04,-a,colors[n%4]);}stamp(petals,pc++,x,y,z+.04,r*.45,r*.45,r*.3,0,'#f7d270');}
 // Small blooming patches share two draw calls.
 for(let i=0;i<350;i++){
  const a=rand()*7,r=(5+rand()*27)*gardenScale,x=Math.sin(a)*r,z=Math.cos(a)*r;
  const h=.24+rand()*.27,size=.046+rand()*.066;
  if(!canPlantLandscape(x,z)||rand()>.13+restored*.82)continue;
  const y=heightAt(x,z);
  stamp(leaves,lc++,x,y+h*.5,z,.018,h*.61,.018,0,'#599569');
  blossom(x,y+h,z,size,i);
  for(let k=0;k<3;k++)stamp(leaves,lc++,x,y+.12,z,.058,.2,.023,k*2.1,'#6c9c7a',k*2.1);
 }
 leaves.count=lc;petals.count=pc;
 // Tapered segmented blades bend on the GPU; roots stay planted.
 const blade=new T.PlaneGeometry(.065,1,1,4);blade.translate(0,.5,0);const bp=blade.attributes.position;for(let i=0;i<bp.count;i++)bp.setX(i,bp.getX(i)*(1-bp.getY(i)*.95));blade.computeVertexNormals();
 const grassMat=new T.MeshStandardMaterial({color:'#ffffff',side:T.DoubleSide,roughness:.9});grassMat.onBeforeCompile=s=>{s.uniforms.gardenTime=time;s.uniforms.gardenMotion=moving;s.vertexShader='uniform float gardenTime; uniform float gardenMotion;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 grassRoot=instanceMatrix*vec4(0.,0.,0.,1.); transformed.x += gardenMotion * pow(position.y,2.) * sin(gardenTime*1.3+grassRoot.x*.6+grassRoot.z*.4)*.2;');};
 const grass=new T.InstancedMesh(blade,grassMat,15000);root.add(grass);let grassCount=0;for(let i=0;i<2150;i++){
  const a=rand()*7,r=(3+rand()*29)*gardenScale,x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(!canPlantLandscape(x,z))continue;
  const h=(.19+rand()*.36)*(.78+.22*restored);
  for(let j=0;j<6;j++){
   const yaw=j*2.4,px=x+.09*Math.sin(yaw),pz=z+.09*Math.cos(yaw);
   stamp(grass,grassCount++,px,heightAt(px,pz)-.03,pz,.65,h*(.64+.49*rand()),1,.18+.55*rand(),
    restored>i%11/11?['#558674','#779974','#789270'][j%3]:['#635742','#746859','#655949'][j%3],yaw);
  }
 }
 grass.count=grassCount;grass.frustumCulled=false;
 const green=new T.MeshStandardMaterial({color:'#75aa61',roughness:.7,side:T.DoubleSide}),pink=new T.MeshStandardMaterial({color:'#c96f99',roughness:.8,side:T.DoubleSide}),tooth=new T.MeshStandardMaterial({color:'#dce8a3'});
 for(const {x,z}of [[-7,17],[-9,16],[10,2],[-13,-8],[19,-17]].map(([x,z])=>gardenPoint({x,z}))){const g=new T.Group();g.position.set(x,heightAt(x,z),z);root.add(g);const stem=new T.Mesh(new T.CylinderGeometry(.06,.09,.7,6),green);stem.position.y=.35;g.add(stem);const jaws=[];for(const side of [-1,1]){const pivot=new T.Group();pivot.position.y=.7;g.add(pivot);const shell=new T.Mesh(new T.SphereGeometry(.5,14,8,0,Math.PI),green);shell.scale.set(1,.1,1);shell.rotation.x=Math.PI/2;pivot.add(shell);const inner=new T.Mesh(new T.CircleGeometry(.45,16,0,Math.PI),pink);inner.rotation.x=-Math.PI/2;inner.position.y=.055;pivot.add(inner);for(let k=0;k<8;k++){const a=k/7*Math.PI,t=new T.Mesh(new T.ConeGeometry(.025,.22,4),tooth);t.position.set(Math.cos(a)*.48,.13,Math.sin(a)*.48);pivot.add(t);}pivot.rotation.y=side===1?0:Math.PI;jaws.push({pivot,side});}traps.push({g,jaws,phase:rand()*7});}
 return {update(seconds,motion,player){time.value=seconds;moving.value=motion?1:0;for(const t of traps){const near=Math.hypot(t.g.position.x-player.x,t.g.position.z-player.z)<15;const open=motion&&near?.25+.7*Math.pow((Math.sin(seconds*.75+t.phase)+1)/2,5):.25;for(const j of t.jaws)j.pivot.rotation.x=open;}}};
}
