import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {heightAt,wardenSite} from './garden-exploration.mjs';

// A single cutout per spray keeps the crown inexpensive from below.
function spray(kind){
 const c=document.createElement('canvas'); c.width=c.height=256;
 const ctx=c.getContext('2d');
 if(kind==='bloom'){
  ctx.translate(128,128);
  for(let i=0;i<5;i++){
   ctx.rotate(Math.PI*.4);ctx.fillStyle='#ffd168';ctx.beginPath();
   ctx.ellipse(0,-65,39,58,0,0,7);ctx.fill();
  }
  ctx.fillStyle='#fffada';ctx.beginPath();ctx.arc(0,0,39,0,7);ctx.fill();
 }else{
  ctx.translate(128,255);
  for(let i=-2;i<=2;i++){
   ctx.save();ctx.rotate(i*.49);
   const len=245-58*Math.abs(i);
   ctx.scale(len/245,len/245);
   const g=ctx.createLinearGradient(0,0,0,-245);
   g.addColorStop(0,'#22434b');g.addColorStop(.6,'#95bb96');g.addColorStop(1,'#ffffbf');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);
   for(const side of [1,-1]){
    ctx.scale(side,1);
    ctx.bezierCurveTo(6,-82,50,-70,29,-109);
    ctx.bezierCurveTo(84,-149,35,-143,43,-156);
    ctx.bezierCurveTo(72,-211,32,-176,29,-207);
    ctx.quadraticCurveTo(24,-236,0,-245);
    ctx.lineTo(0,0);ctx.scale(side,1);
   }
   ctx.fill();ctx.strokeStyle='#e4ffa9a0';ctx.lineWidth=2;ctx.beginPath();
   ctx.moveTo(0,0);ctx.lineTo(0,-226);
   for(let h=85;h<190;h+=43)for(const side of [-1,1]){
    ctx.moveTo(0,-h);ctx.lineTo(side*29,-h-27);
   }
   ctx.stroke();ctx.restore();
  }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}

function crown(group,bark,restored,wind){
 let seed=51043;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const tips=[],v=new T.Vector3();
 bark.updateMatrixWorld(true);
 bark.traverse(m=>{
  if(!m.isMesh)return;
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
   if(v.y>11||v.y>7.1&&Math.abs(v.x)>4.75)tips.push(v.clone());
  }
 });
 // Anchor to the actual outer branches, thinning nearby groups.
 tips.sort((a,b)=>b.lengthSq()-a.lengthSq());
 const clusters=[];
 for(const point of tips)if(clusters.every(p=>p.distanceToSquared(point)>3.2))clusters.push(point);
 const moss=[],leaves=[],flowers=[],dummy=new T.Object3D();
 for(const p of clusters){
  for(let j=0;j<11;j++){
   const len=.5+rand()*2.4,phase=rand()*6;
   let a=p;
   for(let k=1;k<=9;k++){
    const b=new T.Vector3(p.x+Math.sin(k*.74+phase)*.09+Math.cos(phase)*.2,p.y-len*k/9,p.z+.2*Math.sin(phase));
    moss.push(...a.toArray(),...b.toArray());a=b;
   }
  }
  for(let i=0;i<112;i++){
   const angle=rand()*6.283,r=Math.sqrt(rand()),dx=r*Math.cos(angle),dz=r*Math.sin(angle);
   dummy.position.set(p.x+dx*2,p.y+.8-r*r+rand()*.85,p.z+dz*1.75);
   dummy.rotation.set(1.2+rand()*1.55,0,rand()-.5);
   dummy.rotateOnWorldAxis(T.Object3D.DEFAULT_UP,angle*-1+Math.PI/2);
   dummy.scale.setScalar(.62+rand()*.84);dummy.updateMatrix();
   const tint=new T.Color('#39817c').lerp(new T.Color('#acd570'),rand()*.62+restored*.32);
   if(rand()<.51+.49*restored)leaves.push([dummy.matrix.clone(),tint]);
   const blooming=rand()<restored*.13;
   dummy.translateY(.84*dummy.scale.y);dummy.position.y-=.17;
   dummy.rotation.set(.42,angle*-1+Math.PI/2,angle);dummy.scale.setScalar(.21+rand()*.19);dummy.updateMatrix();
   if(blooming)flowers.push([dummy.matrix.clone()]);
  }
 }
 const threads=new T.BufferGeometry();threads.setAttribute('position',new T.Float32BufferAttribute(moss,3));
 group.add(new T.LineSegments(threads,new T.LineBasicMaterial({color:'#46644e'})));
 for(const [kind,list] of [['leaf',leaves],['bloom',flowers]]){
  if(!list.length)continue;
  const mat=new T.MeshLambertMaterial({map:spray(kind),side:T.DoubleSide,alphaTest:.44,
   emissive:kind==='bloom'?'#ec911d':'#041617'});
  mat.onBeforeCompile=shader=>{
   shader.uniforms.wardenTime=wind;
   shader.vertexShader='uniform float wardenTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n transformed.z += uv.y * (.19 * uv.y + .105 * sin(wardenTime + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z));');
  };
  const batch=new T.InstancedMesh(new T.PlaneGeometry(1,1,1,2).translate(0,.5,0),mat,list.length);
  batch.name='Warden '+kind;
  list.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);if(color)batch.setColorAt(i,color)});
  group.add(batch);
 }
}

export function placeWarden(root,restored,wake){
 const {x,z,yaw}=wardenSite,wind={value:0};
 let stopped=false;
 const tree=new T.Group();tree.name='Hollow Warden';
 tree.position.set(x,heightAt(x,z)-.46,z);tree.rotation.y=yaw;
 const ready=new GLTFLoader(new T.LoadingManager()).loadAsync(new URL('/spelling-bee/garden-lab/assets/garden/hollow-warden.glb',import.meta.url).href)
 .then(({scene:bark})=>{
  if(stopped){
   bark.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}});
   return;
  }
  bark.name='Warden bark';bark.scale.setScalar(16);bark.position.y=7.03;
  crown(tree,bark,restored,wind);
  tree.add(bark);root.add(tree);wake?.();return tree;
 }).catch(err=>console.warn('Hollow Warden unavailable',err));
 return {ready,update(dt,motion){if(motion)wind.value+=dt*.92},dispose(){stopped=true;tree.children.forEach(o=>{if(o.isInstancedMesh)o.dispose()})}};
}


