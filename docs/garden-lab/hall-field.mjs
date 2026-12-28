import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {createGardenLandscape,soilTexture} from './garden-landscape.mjs';
import {createGardenHabitats} from './garden-habitats.mjs';

// Decorative grounds: no new seed targets or progress, and no separate render loop.
const pathX=z=>1.55*Math.sin((z-7)*.075);
export function hallGroundHeight(x,z){
 const outside=Math.max(Math.abs(x)-15,z-7,-28-z,0);
 return -.14+T.MathUtils.smoothstep(outside,0,7)*(.18+.36*Math.sin(x*.16)*Math.cos(z*.12)+.15*Math.sin(z*.31+x*.09));
}
export async function createHallField(scene,{stone,texture}){
 const root=new T.Group();root.name='Reclaimed champions’ approach';scene.add(root);
 const base='/spelling-bee/assets/hall/path-sample/',loader=new T.TextureLoader();
 const results=await Promise.allSettled([new GLTFLoader().loadAsync(base+'flagstones.glb'),...['color','normal','arm'].map(n=>loader.loadAsync(base+n+'.webp'))]);
 let sample=null;
 if(results.every(r=>r.status==='fulfilled')){
  const [model,color,normal,arm]=results.map(r=>r.value),geometries=[];
  for(const map of [color,normal,arm]){map.flipY=false;map.anisotropy=4;}
  color.colorSpace=T.SRGBColorSpace;
  model.scene.traverse(o=>{if(o.isMesh){geometries.push(o.geometry);o.material.dispose();}});
  sample={geometries,material:new T.MeshStandardMaterial({map:color,normalMap:normal,normalScale:new T.Vector2(.65,.65),roughnessMap:arm,aoMap:arm,aoMapIntensity:.65,roughness:1})};
 }else{
  // Optional detail cannot prevent the Hall from opening on a failed asset request.
  for(const r of results)if(r.status==='fulfilled'){if(r.value.isTexture)r.value.dispose();else r.value.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
 }
 const ground=new T.PlaneGeometry(180,180,100,100);ground.rotateX(-Math.PI/2);
 const pos=ground.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,hallGroundHeight(pos.getX(i),pos.getZ(i))-.045);ground.computeVertexNormals();
 const soil=soilTexture(),terrain=new T.Mesh(ground,new T.MeshStandardMaterial({color:'#80718a',map:soil,roughness:1}));terrain.receiveShadow=true;root.add(terrain);
 const stoneMap=texture(512,512,(c,w,h)=>{
  c.fillStyle='#a69c94';c.fillRect(0,0,w,h);let n=672;const r=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};
  for(let i=0;i<30000;i++){const a=r(),s=.5+r()*4;c.fillStyle=a<.5?'#393a3d22':'#e3d9c321';c.fillRect(r()*w,r()*h,s,s);}
  for(let i=0;i<24;i++){const x=r()*w,y=r()*h,rad=20+r()*70,g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,i%2?'#3e584b50':'#e2d4ac42');g.addColorStop(1,'#58604c00');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);}
 });
 const paving=new T.MeshStandardMaterial({map:stoneMap,bumpMap:stoneMap,bumpScale:.035,color:'#ede5d8',roughness:.98});
 let seed=8074;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const slabs=[],seams=[],dummy=new T.Object3D();
 for(let row=0;row<32;row++)for(let col=-1;col<=1;col++){
  const z=8+row*2.05+(rand()-.5)*.2,x=pathX(z)+col*1.78+(rand()-.5)*.12;
  if((row*7+col+1)%29===5){seams.push([x,z]);continue;}
  const lifted=(row===4||row===9||row===15)&&col===0;
  slabs.push({row,x,z,y:hallGroundHeight(x,z)+.09+(lifted?.19:rand()*.045),rx:(rand()-.5)*.07+(lifted?.15:0),rz:(rand()-.5)*.08+(lifted?-.1:0),ry:(rand()-.5)*.1,sx:.9+rand()*.12,sz:.9+rand()*.12});
  seams.push([x+.87,z+.08]);if(col===0)seams.push([x,z+1.02]);
 }
 // Several chipped outlines prevent the old paving from looking like uniform cubes.
 for(let variant=0;variant<4;variant++){
  const shape=new T.Shape(),corners=[[-.76,-.96],[.6,-.96],[.82,-.72],[.83,.7],[.62,.93],[-.65,.96],[-.84,.72],[-.86,-.72]];
  corners.forEach(([x,z],i)=>{const xx=x+(rand()-.5)*.12,zz=z+(rand()-.5)*.12;i?shape.lineTo(xx,zz):shape.moveTo(xx,zz);});shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.17,steps:1,bevelEnabled:true,bevelThickness:.035,bevelSize:.06,bevelSegments:1});g.rotateX(-Math.PI/2);
  const group=slabs.filter((s,i)=>i%4===variant&&(!sample||s.row<3||s.row>9)),batch=new T.InstancedMesh(g,paving,group.length);batch.receiveShadow=true;
  group.forEach((s,i)=>{dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(s.rx,s.ry,s.rz);dummy.scale.set(s.sx,1,s.sz);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,new T.Color(['#d1ccc3','#bcbfb5','#d7cdbb','#bec5b6'][i%4]));});batch.computeBoundingSphere();root.add(batch);
 }
 if(sample)for(let variant=0;variant<sample.geometries.length;variant++){
  const selected=slabs.filter(s=>s.row>=3&&s.row<=9).filter((_,i)=>i%sample.geometries.length===variant);
  const batch=new T.InstancedMesh(sample.geometries[variant],sample.material,selected.length);batch.castShadow=true;batch.receiveShadow=true;
  selected.forEach((s,i)=>{dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(s.rx,s.ry,s.rz);dummy.scale.set(s.sx,1,s.sz);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,new T.Color().setScalar(.9+(i%3)*.05));});batch.computeBoundingSphere();root.add(batch);
 }
 // Roots emerge beside the path, lever up a slab, and disappear into the soil again.
 const bark=new T.MeshStandardMaterial({color:'#514d36',map:stoneMap,roughness:1});
 for(const row of [4,9,15,22]){
  const z=8+row*2.05,cx=pathX(z),h=hallGroundHeight(cx,z);
  for(let k=0;k<2;k++){
   const points=[[-3.4,h+.04,-.4],[-2,h+.17,-.2],[-.8,h+.3,0],[.7,h+.36,.1],[2,h+.11,.5],[3.5,h-.02,.8]].map(([x,y,dz])=>new T.Vector3(cx+x,y+k*.025,z+dz+k*.23));
   const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),24,k?.035:.09,5,false),bark);m.receiveShadow=true;root.add(m);
  }
 }
 const centres=[{x:-10,z:15},{x:10,z:20},{x:-12,z:29},{x:13,z:37},{x:-15,z:46},{x:13,z:56},{x:-24,z:-3},{x:23,z:-12},{x:-27,z:20},{x:25,z:17}];
 const plantable=(x,z)=>!(Math.abs(x)<15.3&&z<7.1&&z>-28)&&!(z>=7&&Math.abs(x-pathX(z))<2.9);
 const rocks=[{x:-6.7,z:18,r:1.3,h:.8},{x:8,z:27,r:1.1,h:.6},{x:-18,z:-5,r:2,h:1.1},{x:19,z:5,r:1.6,h:1},{x:-20,z:37,r:1.1,h:.6}];
 const landscape=createGardenLandscape(root,stone,new T.DodecahedronGeometry(1,1),{
  heightAt:hallGroundHeight,canPlant:(x,z)=>plantable(x,z)||seams.some(([sx,sz])=>Math.hypot(x-sx,z-sz)<.13),landmarks:rocks,habitats:centres,leafLimit:10500,leafSegments:[2,5],attempts:6500,leafTint:'#d8eacb',growthAt:(x,z)=>z>=7&&Math.abs(x-pathX(z))<2.9?.45:1.5,
  sample:(r,i)=>{
   if(i%5===0){const [x,z]=seams[Math.floor(r()*seams.length)];return [x+(r()-.5)*.12,z+(r()-.5)*.12];}
   const z=-33+r()*110,edge=pathX(z),side=i%2?1:-1;
   return [edge+side*(3+r()*39),z];
  }
 });
 createGardenHabitats(root,{habitats:centres,heightAt:hallGroundHeight,canPlant:plantable});
 // Fine grass fills the spaces between the larger reused garden plants.
 const blade=new T.PlaneGeometry(1,1,1,3),bp=blade.attributes.position;
 for(let i=0;i<bp.count;i++){const y=bp.getY(i)+.5;bp.setXYZ(i,bp.getX(i)*(1-y),y,.17*y*y);}blade.computeVertexNormals();
 const wind={value:0},motion={value:1},grassMat=new T.MeshStandardMaterial({color:'white',roughness:1,side:T.DoubleSide});
 grassMat.onBeforeCompile=s=>{s.uniforms.hallWind=wind;s.uniforms.hallMotion=motion;s.vertexShader='uniform float hallWind; uniform float hallMotion;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=.1*position.y*position.y*hallMotion*sin(hallWind*.8+instanceMatrix[3].x*.6+instanceMatrix[3].z*.3);`);};
 const grass=new T.InstancedMesh(blade,grassMat,24000);let gc=0;
 for(let i=0;i<9000&&gc+4<=24000;i++){
  const z=-29+rand()*102,x=(rand()-.5)*78;if(!plantable(x,z))continue;
  const near=Math.abs(x)<24&&z>7&&z<50;if(!near&&rand()>.45)continue;
  for(let k=0;k<4;k++){dummy.position.set(x+(rand()-.5)*.28,hallGroundHeight(x,z),z+(rand()-.5)*.28);dummy.rotation.set(.1,rand()*6.28,(rand()-.5)*.35);dummy.scale.set(.04+rand()*.055,.35+rand()*.7,1);dummy.updateMatrix();grass.setMatrixAt(gc,dummy.matrix);grass.setColorAt(gc++,new T.Color(['#829572','#a8b387','#668e7d','#a2959e','#9cb9a0'][i%5]));}
 }
 grass.count=gc;grass.computeBoundingSphere();root.add(grass);
 // Garden petals on low flowering weeds, batched independently from the tall colonies.
 const petals=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:'white',roughness:.75,emissive:'#49364e',emissiveIntensity:.15}),1500);let pc=0;
 for(let i=0;i<290;i++){
  const z=9+rand()*57,x=pathX(z)+(i%2?1:-1)*(3.2+rand()*17);if(!plantable(x,z))continue;
  const y=hallGroundHeight(x,z)+.4+rand()*.25;
  for(let k=0;k<5;k++){const a=k*6.283/5;dummy.position.set(x+Math.sin(a)*.12,y,z+Math.cos(a)*.12);dummy.rotation.set(.3,a,0);dummy.scale.set(.08,.045,.16);dummy.updateMatrix();petals.setMatrixAt(pc,dummy.matrix);petals.setColorAt(pc++,new T.Color(['#e7b4cf','#c7c3ec','#f1d99c','#a4dcd4'][i%4]));}
 }
 petals.count=pc;petals.computeBoundingSphere();root.add(petals);
 return {update(time,moving){landscape.update(time,moving);wind.value=time;motion.value=moving?1:0;}};
}
