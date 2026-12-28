import {gustGLSL} from './garden-wind.mjs';
import * as T from 'three';
import {heightAt,habitats,wardenSite,willowSite,emberSite} from './garden-exploration.mjs';
import {canPlantLandscape} from './landscape-placement.mjs';
import {onGardenPath} from './garden-routes.mjs';
import {hallRestoration} from './hall-restoration.mjs';
import {texture} from './ancient-wood.mjs';

const tau=Math.PI*2;
const beds=[...habitats,willowSite,emberSite,wardenSite];
function allowed(x,z){
 return canPlantLandscape(x,z)&&!onGardenPath(x,z,1.07)&&
  beds.every(h=>Math.hypot(x-h.x,z-h.z)>2.52)&&!(z>28&&Math.abs(x)<10);
}

// Different UV rectangles on the same atlas. The leaf blades have a ridged
// spine and bend down at the tips. Only the upper part moves in the wind.
function frond(kind,atlas,clock,count){
 const geo=new T.PlaneGeometry(1,1,2,5);
 const {position:p,uv}=geo.attributes,shade=[];
 for(let i=0;i<p.count;i++){
  const t=uv.getY(i),u=uv.getX(i);
  p.setXYZ(i,u-.5,t-.36*t*t,.7*t*t+.13*Math.abs(u-.5));
  uv.setXY(i,(kind===1?.5:0)+.004+u*.49,(kind===2?0:.5)+.005+t*.493);
  const v=.19+.81*t;shade.push(v,v,v);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(shade,3));geo.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({map:atlas,alphaTest:.4,side:T.DoubleSide,vertexColors:true});
 mat.onBeforeCompile=s=>{
  s.uniforms.swayTime=clock;
  s.vertexShader=gustGLSL+'uniform float swayTime;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n vec2 baseXZ=instanceMatrix[3].xz; float gust=windGust(baseXZ,swayTime); transformed.x+=position.y*position.y*(.09*sin(swayTime*1.45+baseXZ.x*.78+baseXZ.y*.48)+.24*gust);');
 };
 const mesh=new T.InstancedMesh(geo,mat,count);mesh.count=0;
 mesh.name=['Sage fern','Dew leaf','Copper maidenhair'][kind];return mesh;
}

function plantBeds(root,atlas,age,clock,rand,soil){
 const batches=[0,1,2].map(i=>frond(i,atlas,clock,4800));
 root.add(...batches);
 const pose=new T.Object3D(),tint=new T.Color();
 // Bake root shading and patches of moss once, using the terrain UVs.
 const shade=texture(1024,1024,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,1024,1024);
 });
 const ctx=shade.image.getContext('2d');
 const shadow=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#05050af5');g.addColorStop(.37,'#0a1014be');g.addColorStop(1,'#15242100');
  c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 function darken(px,pz,r){
  const f=1024/150;
  ctx.drawImage(shadow.image,512+(px-r)*f,512+(pz-r)*f,2*r*f,2*r*f);
 }
 const clearings=[];
 for(let i=0;i<610;i++){
  const angle=rand()*tau,dist=Math.sqrt(rand())*40.3;
  const x=Math.cos(angle)*dist,z=Math.sin(angle)*dist;
  if(!allowed(x,z))continue;
  const kind=rand()<.33?2:Math.cos(.42*x+.23*z+rand()*1.87)>0?1:0;
  const strength=rand(),size=.61+.81*rand();
  if(size>1.06&&dist<34&&clearings.every(p=>Math.hypot(x-p.x,z-p.z)>7))clearings.push({x,z});
  for(let j=0;j<4;j++){
   const a=j*2.4+angle,r=j===0?0:.48+rand()*.79;
   const px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;
   const k=j===3?(kind+1)%3:kind,b=batches[k];
   const scale=size*(j===0?1:.64)*(.64+.36*age);
   const plant=j===0||strength<.32+.66*age;
   const valid=plant&&allowed(px,pz);
   if(valid)darken(px,pz,scale*1.12);
   for(let l=0;l<6;l++){
    const tilt=.12+rand()*.55,spin=l*2.4+angle,extent=scale*(.68+.42*rand());
    const hue=rand();
    if(!valid||b.count>=b.instanceMatrix.count)continue;
    pose.position.set(px,heightAt(px,pz)-.036,pz);
    pose.rotation.set(tilt-.38,spin,0,'YXZ');pose.scale.set(extent*.78,extent,extent);
    pose.updateMatrix();b.setMatrixAt(b.count,pose.matrix);
    tint.set('#866452').lerp(new T.Color('#e2fff3'),age*.79+hue*.21);
    b.setColorAt(b.count++,tint);
   }
  }
 }
 for(const h of beds)darken(h.x,h.z,2.35);
 shadow.dispose();shade.colorSpace=T.NoColorSpace;
 soil.aoMap=shade;soil.aoMapIntensity=.94;soil.needsUpdate=true;
 return clearings;
}

function fireflies(root,sites,age,clock,rand){
 const map=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#fffdeb');g.addColorStop(.11,'#fff9b9');g.addColorStop(.22,'#ffe07481');
  g.addColorStop(.52,'#ffc64726');g.addColorStop(1,'#ffab3400');c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 const points=[],phases=[];
 for(const {x,z} of sites)for(let j=0;j<8;j++){
  const a=rand()*tau,r=rand()*1.6,y=rand()*1.28+.59,show=rand();
  if(show>.14+.86*age)continue;
  points.push(x+r*Math.cos(a),heightAt(x,z)+y,z+r*Math.sin(a));phases.push(a);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
 const mat=new T.PointsMaterial({map,size:.37,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 mat.onBeforeCompile=s=>{
  s.uniforms.flicker=clock;
  s.vertexShader='attribute float phase;uniform float flicker; varying float light;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float t=flicker*(.48+.07*phase)+phase;
   transformed+=vec3(.49*sin(t),.24*sin(t*1.83),.38*cos(t*.91));
   light=.07+.93*pow(.5+.5*sin(t*2.4),2.);
  `);
  s.fragmentShader='varying float light;\n'+s.fragmentShader.replace('#include <map_particle_fragment>',
   '#include <map_particle_fragment>\n diffuseColor.a*=light;');
 };
 const swarm=new T.Points(geo,mat);swarm.name='Honey lights';root.add(swarm);
}

function moths(root,sites,age,atlas){
 const homes=sites.slice(0,Math.min(24,2+Math.floor(age*22)));
 const wings=[-1,1].map(side=>{
  const g=new T.PlaneGeometry(1,1,4,5),{position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=uv.getY(i),span=side===1?u:1-u;
   p.setXYZ(i,side*(.008+span*.48),.055*Math.sin(span*Math.PI)-.07*(1-v)**3,.65-v);
   uv.setXY(i,.75+side*(.002+.247*span),.003+v*.487);
  }
  g.computeVertexNormals();
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:atlas,alphaTest:.37,side:T.DoubleSide}),homes.length);
  m.name=side===1?'Luna right':'Luna left';root.add(m);return m;
 });
 const bodies=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshLambertMaterial({color:'#ffebba',emissive:'#584326'}),homes.length*2);
 root.add(bodies);bodies.name='Luna moths';
 const pose=new T.Object3D(),wing=new T.Matrix4(),scale=new T.Matrix4();
 function animate(t){
  homes.forEach(({x,z},i)=>{
   const a=t*(.61+i%4*.06)+i*2.4,hover=.5+.5*Math.sin(a*1.4);
   const size=.54+.14*Math.cos(i*3.1);
   pose.position.set(x+1.04*Math.cos(a),heightAt(x,z)+1.09+hover*.96+.072*Math.sin(6*a),z+.77*Math.sin(a));
   pose.rotation.set(.32+.2*Math.sin(3*a),Math.atan2(1.04*Math.sin(a),-.77*Math.cos(a)),.28*Math.cos(2*a),'YXZ');
   pose.scale.setScalar(size);pose.updateMatrix();
   bodies.setMatrixAt(2*i,scale.makeScale(.044,.048,.2).premultiply(pose.matrix));
   bodies.setMatrixAt(2*i+1,scale.makeScale(.05,.048,.054).setPosition(0,0,-.181).premultiply(pose.matrix));
   const beat=.25+.71*Math.sin(t*(19+i%4)+i);
   wings[0].setMatrixAt(i,wing.makeRotationZ(-beat).premultiply(pose.matrix));
   wings[1].setMatrixAt(i,wing.makeRotationZ(beat).premultiply(pose.matrix));
  });
  bodies.instanceMatrix.needsUpdate=true;for(const w of wings)w.instanceMatrix.needsUpdate=true;
 }
 animate(0);return animate;
}

export function createMoonlife(scene,wins,wake,soil){
 const {restored}=hallRestoration(wins),clock={value:0},root=new T.Group();
 let seed=3198,disposed=false;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 root.name='Moonbloom understory';scene.add(root);
 root.visible=false;
 const atlas=new T.TextureLoader().load(new URL('/spelling-bee/garden-lab/assets/garden/moonlife.webp',import.meta.url).href,()=>{
  if(disposed)return;
  root.visible=true;wake?.();
 });
 atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=2;
 const sites=plantBeds(root,atlas,restored,clock,rand,soil);
 fireflies(root,sites,restored,clock,rand);
 const animate=moths(root,sites,restored,atlas);
 return {update(dt,motion){if(motion&&root.visible){clock.value+=dt;animate(clock.value)}},
  dispose(){disposed=true;root.children.forEach(o=>{if(o.isInstancedMesh)o.dispose()})}};
}


