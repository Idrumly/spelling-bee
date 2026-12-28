import * as T from 'three';
import {branchBuilder,texture} from './ancient-wood.mjs';
import {emberSite,heightAt} from './garden-exploration.mjs';

const tau=2*Math.PI;
function barkMap(random){
 const map=texture(512,512,c=>{
  c.fillStyle='#ddd0bf';c.fillRect(0,0,512,512);
  for(let i=0;i<1750;i++){
   const x=random()*512,y=random()*600-100,h=12+random()*140;
   c.strokeStyle=i%3?'#281e2266':'#fff6d899';c.lineWidth=.5+random()**3*5;
   c.beginPath();
   for(let t=0;t<h;t+=5)c.lineTo(x+8*Math.sin((y+t)*.021+x*.035)+random()*3,y+t);
   c.stroke();
  }
 });
 map.wrapS=map.wrapT=T.RepeatWrapping;
 return map;
}

// Build a shallow umbrella from many small, forked branch tips.
function crown(tree,tips,random,restored,time){
 const map=texture(128,128,c=>{
  for(let i=0;i<30;i++){
   const a=i*2.4,r=Math.sqrt(i/30)*44;
   c.save();c.translate(64+Math.cos(a)*r,64+Math.sin(a)*r);c.rotate(a);
   c.fillStyle=i%3?'#fff5e1':'#b48c7e';c.beginPath();
   c.moveTo(-11,0);c.quadraticCurveTo(-2,-15,18,0);c.quadraticCurveTo(2,14,-11,0);c.fill();
   c.strokeStyle='#7d5646';c.beginPath();c.moveTo(-10,0);c.lineTo(12,0);c.stroke();c.restore();
  }
 });
 const leaf=new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide});
 leaf.onBeforeCompile=s=>{
  s.uniforms.wind=time;
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n transformed.z += .09*uv.y*sin(wind+instanceMatrix[3].x*2.+instanceMatrix[3].z);');
 };
 const count=25,batch=new T.InstancedMesh(new T.PlaneGeometry(),leaf,tips.length*count);
 const dummy=new T.Object3D();
 batch.name='Copper crown';batch.count=0;
 for(const p of tips)for(let i=0;i<count;i++){
  const a=i*2.4,r=Math.sqrt(random())*(i?1:0),tone=random(),threshold=random();
  dummy.position.set(p[0]+r*Math.cos(a)*.95,p[1]+(i?.27-.37*r*r+random()*.17:0),p[2]+r*Math.sin(a)*.94);
  dummy.rotation.set(.85+random()*1.4,random()-.5,a);
  dummy.scale.setScalar(.68+random()*.57);dummy.updateMatrix();
  // Grow each cluster out from its terminal twig.
  if(i ? threshold>restored || r>Math.sqrt(restored) : threshold>.32+restored)continue;
  const tint=new T.Color('#4c3934').lerp(new T.Color('#7f2819').lerp(new T.Color('#ee8c37'),tone**2.8),Math.sqrt(restored)).multiplyScalar(.6+.46*(1-r)+.38*tone);
  batch.setMatrixAt(batch.count,dummy.matrix);batch.setColorAt(batch.count++,tint);
 }
 tree.add(batch);return batch;
}

function heart(tree,trunk,restored,time){
 // Conform the scar to the front ridges, including the swollen root collar.
 const points=[],colors=[],faces=[];
 // Project just the triangles near the wound once. Avoid repeated raycasts
 // through the entire canopy when entering the garden.
 const {attributes:{position:v},index}=trunk.geometry,patch=[];
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
  if(Math.max(v.getY(a),v.getY(b),v.getY(c))<1.8||Math.min(v.getY(a),v.getY(b),v.getY(c))>7.2)continue;
  const p=new T.Vector3().fromBufferAttribute(v,a);
  const u=new T.Vector3().fromBufferAttribute(v,b).sub(p),w=new T.Vector3().fromBufferAttribute(v,c).sub(p);
  const det=u.x*w.y-u.y*w.x;
  if(det>1e-7)patch.push({p,u,w,det});
 }
 function surface(x,y){
  let front=-Infinity;
  for(const {p,u,w,det} of patch){
   const dx=x-p.x,dy=y-p.y;
   const m=(dx*w.y-dy*w.x)/det,n=(dy*u.x-dx*u.y)/det;
   if(m>=0&&n>=0&&m+n<=1)front=Math.max(front,p.z+m*u.z+n*w.z);
  }
  return Number.isFinite(front)?new T.Vector3(x,y,front):null;
 }
 const line=[[-.55,1.87],[-.09,2.62],[-.21,2.89],[.23,3.49],[.15,4.06],[.64,4.65],[.46,5.01],[.95,5.87],[.79,6.22],[1.45,7.15]];
 for(let i=0;i<=72;i++){
  const t=i/72,n=t*(line.length-1),j=Math.min(line.length-2,Math.floor(n));
  const [x,y]=line[j].map((v,k)=>T.MathUtils.lerp(v,line[j+1][k],n-j));
  const w=(.04+.42*Math.exp(-(((y-3.48)/.89)**2)))*(.88+.15*Math.sin(71*t));
  const b=points.length/3;
  for(const side of [-1,-.73,-.16,0,.16,.73,1]){
   const p=surface(x+w*side,y);
   if(!p)throw Error('Emberheart scar outside trunk');
   points.push(p.x,p.y,p.z+.035);
   const edge=Math.abs(side);
   const tint=edge===1?new T.Color('#402821'):edge>.5?new T.Color('#201315'):
    new T.Color('#633118').lerp(new T.Color(side?'#f47015':'#fff195'),.19+.81*restored);
   colors.push(...tint.toArray());
   const k=points.length/3-1;
   if(i&&k>b)faces.push(k-8,k-7,k,k-8,k,k-1);
  }
 }
 const scar=new T.BufferGeometry();scar.setIndex(faces);
 scar.setAttribute('position',new T.Float32BufferAttribute(points,3));scar.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 tree.add(new T.Mesh(scar,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 const bud=surface(.23,3.49);
 const lightMap=texture(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#ffd44e');g.addColorStop(.38,'#ff801583');g.addColorStop(1,'#ec580000');
  c.fillStyle=g;c.fillRect(0,0,96,96);
 });
 const light=new T.Sprite(new T.SpriteMaterial({map:lightMap,blending:T.AdditiveBlending,depthWrite:false}));
 light.position.copy(bud);light.position.z+=.34;light.position.y+=.31;
 light.scale.setScalar(1.48+restored);tree.add(light);
 const sprout=new T.Group();sprout.position.copy(bud);sprout.position.z+=.13;
 sprout.scale.setScalar(.78+.48*restored);tree.add(sprout);
 const stem=new T.CatmullRomCurve3([[0,0,0],[.1,.18,.25],[.02,.51,.36],[.1,.83,.42]].map(p=>new T.Vector3(...p)));
 sprout.add(new T.Mesh(new T.TubeGeometry(stem,12,.019,6),new T.MeshBasicMaterial({color:'#bad652'})));
 const blade=new T.SphereGeometry(1,12,8),green=new T.MeshStandardMaterial({color:'#98db27',emissive:'#578607'});
 for(let i=0;i<3+Math.floor(restored*2);i++){
  const side=i%2?-1:1,p=stem.getPointAt(.48+i*.117);
  const leaf=new T.Mesh(blade,green);leaf.position.copy(p);leaf.position.x+=side*.15;leaf.position.y+=.12;
  leaf.scale.set(.11,.24,.045);leaf.rotation.z=-side*.9;sprout.add(leaf);
 }
 return ()=>{light.material.opacity=.31+restored*.43+.09*Math.sin(time.value*1.45)};
}

export function placeEmberheart(root,restored){
 const {x,z,yaw}=emberSite,y=heightAt(x,z);
 const tree=new T.Group();tree.name='Emberheart';tree.position.set(x,y,z);tree.rotation.y=yaw;root.add(tree);
 let seed=915;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const {limb,geometry}=branchBuilder(random,r=>new T.Color('#201923').lerp(new T.Color('#8b7267'),.39+.31*r));
 const time={value:0},tips=[];
 limb([[0,-.9,0],[-.21,1.3,0],[.29,3.4,0],[.2,5.1,0],[.93,6.5,0],[1.89,7.9,0],[2.33,9.36,0],[3.28,10.55,0],[3.08,11.4,0],[3.39,12.52,0]],
  [2.18,1.7,1.43,1.28,1,.76,.49,.23,.13,.012],58,27);
 // The shattered leader stays bare even after all repairs.
 for(let i=0;i<9;i++){
  const h=i*.55,a=[1.2,1.56,1.9,2.11,2.29,2.53,3,3.26,3.1][i],d=(i%2?1:-1);
  limb([[a,6.9+h,0],[a+d*(.58+random()*.5),7.52+h,.16],[a+d*(1.02+random()*.7),8.17+h,.24],[a+d*(1.25+random()*.86),8.25+h+random(),-.22]],
   [.21,.14,.066,.009],11,7);
 }
 for(let i=0;i<15;i++){
  const a=tau*i/15,d=3.2+random()*1.82,dx=Math.cos(a)*d,dz=Math.sin(a)*d;
  const ground=heightAt(x+dx*Math.cos(yaw)+dz*Math.sin(yaw),z+dz*Math.cos(yaw)-dx*Math.sin(yaw))-y;
  limb([[.24,3+random(),0],[dx*.36,1.86,dz*.33],[dx*.55,.89,dz*.64],[dx*.84,.23+ground,dz*.96],[dx,ground-.52,dz]],
   [.16,.55,.36,.17,.03],17,9);
 }
 for(const [a,b,c,r] of [[-3.1,10.9,-.6,3.7],[-5.25,10.35,1.2,2.1],[-1.21,11.53,1.1,2.3],[-4.46,7.21,-1.4,1.8],[-5.95,5.4,.76,1.25],[4.77,6.33,-1.02,1.35]]){
  const h=b>9?5.85:b-3.24;
  limb([[0,h,0],[a*.36,h+1,c*.34],[a*.49,b-1.68,c*.86],[a,b-.51,c],[a,b,c]],
   [b>9?.76:.49,.45,.28,.12,.021],21,12);
  for(let j=0;j<Math.ceil(r*6);j++){
   const phi=j*2.4,d=r*Math.sqrt(random()),dx=d*Math.cos(phi),dz=d*Math.sin(phi);
   const end=[a+dx,b-d*.19+random()*.41,c+dz];
   limb([[a*.49,b-1.68,c*.86],[a*.81+dx*.55,b-1.15,c+dz*.52],end],[.128,.074,.009],7,5);
   tips.push(end);
  }
 }
 // Roots spreading over a remnant of the old hall.
 limb([[-.7,2.1,1],[-1.24,1.44,1.79],[-2.13,1.18,2.48],[-2.62,.24,2.83],[-3.51,-.5,3.17]],[.38,.29,.22,.135,.011],22,9);
 const shaft=new T.CylinderGeometry(.52,.52,3.55,48,1),vertices=shaft.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const r=i%49%3===1?.83:1;
  vertices.setXYZ(i,vertices.getX(i)*r,vertices.getY(i),vertices.getZ(i)*r);
 }
 shaft.computeVertexNormals();
 const stone=new T.MeshStandardMaterial({color:'#90908e',map:barkMap(random),roughness:.94});
 const column=new T.Mesh(shaft,stone);
 column.position.set(-2.32,.43,1.94);column.rotation.z=1.37;tree.add(column);
 const rim=new T.CylinderGeometry(.66,.66,.21,16);
 for(const h of [-1.72,-1.41,1.68]){
  const ring=new T.Mesh(rim,stone);ring.position.y=h;column.add(ring);
 }
 const trunk=new T.Mesh(geometry(),new T.MeshStandardMaterial({map:barkMap(random),vertexColors:true,roughness:.88}));
 tree.add(trunk);
 const pulse=heart(tree,trunk,restored,time);
 const leaves=crown(tree,tips,random,restored,time);
 pulse();
 return {update(dt,motion){if(motion){time.value+=dt;pulse?.()}},dispose(){leaves.dispose()}};
}


