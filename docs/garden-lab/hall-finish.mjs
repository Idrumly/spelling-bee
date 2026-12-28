import * as T from 'three';
// One architecture, shared materials, and a handful of batched wear details.
export function createHallFinish(m,source){
 const root=new T.Group(),owned=[];let seed=731;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const mats=new Set();source.traverse(o=>{if(o.material?.isMeshStandardMaterial)mats.add(o.material);});
 const originals=[...mats].map(mat=>({mat,color:mat.color.clone(),rough:mat.roughness,metal:mat.metalness,env:mat.envMapIntensity,emission:mat.emissiveIntensity}));
 const rubbleMat=new T.MeshStandardMaterial({color:'#8e8172',map:m.stone.map,roughness:1});
 const rubbleGeo=new T.DodecahedronGeometry(1,0),rubble=new T.InstancedMesh(rubbleGeo,rubbleMat,180),dummy=new T.Object3D();
 for(let i=0;i<180;i++){const side=i%2?1:-1;dummy.position.set(side*(8.1+rand()*2.45),.08+rand()*.12,-23+rand()*46);dummy.rotation.set(rand()*3,rand()*6,rand()*3);dummy.scale.set(.08+rand()*.28,.05+rand()*.16,.1+rand()*.32);dummy.updateMatrix();rubble.setMatrixAt(i,dummy.matrix);}root.add(rubble);owned.push(rubbleGeo,rubbleMat);
 const lines=[],webs=[];const segment=(arr,a,b)=>arr.push(...a,...b);
 // Hairline fractures on the inside of the end wall, clear of the central emblem.
 for(let i=0;i<28;i++){let x=(rand()-.5)*21,y=rand()*8;for(let k=0;k<5;k++){const nx=x+(rand()-.5)*.38,ny=y-.14-rand()*.22;segment(lines,[x,y,-23.92],[nx,ny,-23.92]);x=nx;y=ny;}}
 // Web fans hang from column capitals; no translucent full-screen layers.
 for(const side of [-1,1])for(let z=-20;z<=20;z+=8){const x=side*9.7,y=7.7;for(let ray=0;ray<=6;ray++){const a=ray*Math.PI/12;segment(webs,[x,y,z],[x-side*Math.cos(a)*1.3,y-Math.sin(a)*1.3,z]);}for(let ring=1;ring<=4;ring++)for(let ray=0;ray<6;ray++){const a=ray*Math.PI/12,b=(ray+1)*Math.PI/12,r=ring*.31;segment(webs,[x-side*Math.cos(a)*r,y-Math.sin(a)*r,z],[x-side*Math.cos(b)*r,y-Math.sin(b)*r,z]);}}
 function line(data,color,opacity){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(data,3));const mat=new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});const mesh=new T.LineSegments(geo,mat);root.add(mesh);owned.push(geo,mat);return mesh;}
 const cracks=line(lines,'#514738',.65),web=line(webs,'#d5c9ae',.46);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'rgba(137,115,83,.55)');g.addColorStop(1,'rgba(137,115,83,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const dustMat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),dustGeo=new T.PlaneGeometry(1,1),dust=new T.InstancedMesh(dustGeo,dustMat,90);
 for(let i=0;i<90;i++){dummy.position.set((rand()-.5)*20,.065,-23+rand()*46);dummy.rotation.set(-Math.PI/2,0,rand()*6);dummy.scale.set(1.3+rand()*2.6,1.3+rand()*3,1);dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix);}root.add(dust);owned.push(texture,dustMat,dustGeo);
 return {root,set(value){const t=T.MathUtils.clamp(value,0,1),wear=1-t;for(const o of originals){const dull=o.color.clone().lerp(new T.Color('#82796c'),.58).multiplyScalar(.78);o.mat.color.copy(dull).lerp(o.color,t);o.mat.roughness=T.MathUtils.lerp(.96,o.rough,t);o.mat.metalness=T.MathUtils.lerp(o.metal*.55,o.metal,t);o.mat.envMapIntensity=T.MathUtils.lerp(.18,o.env,t);o.mat.emissiveIntensity=T.MathUtils.lerp(o.emission*.2,o.emission,t);}m.setGoldRestoration(t);rubble.count=Math.round(180*wear);dust.count=Math.round(90*wear);cracks.material.opacity=.65*wear;web.material.opacity=.46*wear;root.visible=wear>.001;},dispose(){rubble.dispose();dust.dispose();owned.forEach(o=>o.dispose());}};
}
