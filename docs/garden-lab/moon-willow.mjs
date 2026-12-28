import * as T from 'three';
import {heightAt,willowSite} from './garden-exploration.mjs';

const tau=Math.PI*2;
import {branchBuilder,texture} from './ancient-wood.mjs';

function catkin(){
 return texture(96,768,c=>{
  c.lineWidth=3;c.strokeStyle='#8c92c5';c.beginPath();c.moveTo(48,0);c.lineTo(48,734);c.stroke();
  for(let i=29;i>=0;i--){
   const side=i%2?1:-1,y=i*24;
   c.save();c.translate(48,y);c.scale(side*(.8+.17*Math.cos(i*4)),1);
   const g=c.createLinearGradient(0,0,40,65);
   g.addColorStop(0,'#494585');g.addColorStop(.46,'#b9bcea');g.addColorStop(1,'#ffffff');
   c.fillStyle=g;c.beginPath();c.moveTo(-2,0);c.bezierCurveTo(31,10,38,29,44,70);
   c.quadraticCurveTo(12,53,-2,0);c.fill();
   c.strokeStyle='#f3edff';c.lineWidth=1.6;c.beginPath();c.moveTo(1,3);c.quadraticCurveTo(25,25,41,65);c.stroke();c.restore();
  }
 });
}

export function placeWillow(root,restored){
 const {x,z}=willowSite,y=heightAt(x,z);
 const tree=new T.Group();tree.name='Moonveil Willow';tree.position.set(x,y,z);root.add(tree);
 let seed=431;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 // Violet returns first. Only the last fifth of restoration kindles the tips.
 const violet=T.MathUtils.smoothstep(restored,.06,.68);
 const light=T.MathUtils.smoothstep(restored,.8,1);
 const {limb,geometry}=branchBuilder(random,ridge=>new T.Color('#39404c').lerp(new T.Color('#b5c3d3'),.45+.32*ridge)
     .lerp(new T.Color('#62527f').lerp(new T.Color('#e3dbef'),.48+.29*ridge),violet*.77+light*.23));
 const spine=[[0,-.55,0],[-.34,1.5,0],[.54,3.5,.15],[-.44,6,0],[.18,7.8,0],[1.55,10,-.5],[1.76,12,-.7]];
 limb(spine,[1.03,1.12,.92,.79,.53,.29,.055],42,34);
 for(let i=0;i<6;i++){
  const path=spine.slice(0,6).map(([a,b,c],j)=>{
   const angle=i*tau/6-j*1.1,d=[1.5,.96,.83,.69,.26,0][j];
   return [a+d*Math.cos(angle),b,c+d*Math.sin(angle)];
  });
  limb(path,[.56,.46,.29,.22,.12,.02],27,10);
 }
 for(let i=0;i<16;i++){
  const a=i*tau/16,d=2.4+random()*1.65,dx=Math.cos(a)*d,dz=Math.sin(a)*d;
  const level=heightAt(x+dx,z+dz)-y;
  limb([[0,3+random(),0],[dx*.29-.35,1.32,dz*.23],[dx*.68,.65,dz*.6],[dx*.92,level+.23,dz*.89],[dx,level-.55,dz]],
   [.65,.56,.37,.15,.05],21,12);
  const bend=(random()-.5)*1.9;
  limb([[dx*.62,.69,dz*.57],[dx*.73+bend*.36,.47,dz*.73],[dx*.78+bend,.18,dz*.84],[dx*.81+bend,level-.6,dz*.9]],[.19,.14,.09,.025],10,8);
 }
 const tips=[[1.76,12,-.7],[-4.8,6.7,.6],[3.9,7.5,2],[-3.6,9.3,-1.5],[4.5,9.8,-1.4],[-1.9,10.8,1],[.1,9.2,3.1],[0,8.3,-3.35]];
 for(const [i,[a,b,c]] of tips.entries()){
  if(i===0)continue;
  const [sx,sy,sz]=spine[b<7?2:b<10?3:4];
  limb([[sx,sy,sz],[sx*.6+a*.34,sy+(b-sy)*.5,c*.26],[a*.79,b-.91,c*.74],[a,b,c]],
   [.51,.35,.19,.035],22,14);
  for(const side of [-1,1])limb([[a*.79,b-.91,c*.74],[a*.88+side*.66,b-.48,c*.75],[a+side*.87,b-.3,c+.33]],[.18,.11,.02],12,8);
 }
 // Broken, forked twigs still show through the first flush of leaves.
 for(const [a,b,c] of tips)for(let i=0;i<6;i++){
  const angle=i*2.4,dx=Math.cos(angle),dz=Math.sin(angle),h=random()*.95-.5;
  const fork=[a+dx*1.1,b+h,c+dz*1.1];
  limb([[a,b,c],[a+dx*.53,b+h*.6+.17,c+dz*.53],fork,[a+dx*1.64,b+h-.54,c+dz*1.64]],[.077,.052,.034,.006],8,5);
  limb([fork,[a+dx*1.28+.23*dz,b+h+.15,c+dz*1.28-.23*dx],[a+dx*1.54+.4*dz,b+h+.08,c+dz*1.54-.4*dx]],[.031,.018,.003],4,4);
 }
 const bark=texture(512,512,c=>{
  c.fillStyle='#edf0f4';c.fillRect(0,0,512,512);
  for(let i=0;i<1100;i++){
   const start=random()*512;
   c.beginPath();c.strokeStyle=i%3?'#26232956':'#ffffff89';c.lineWidth=random()*3;
   for(let v=0;v<=512;v+=8)c.lineTo(start+7*Math.sin(v*.024+start*.06)+random()*2,v);
   c.stroke();
  }
  // Split grain and colonies of powdery lichen over a dark moss bed.
  for(let i=0;i<190;i++){
   const x=random()*512,y=random()*512;
   c.fillStyle='rgba(24,21,19,'+(.76-.48*restored)+')';
   c.beginPath();c.moveTo(x,y);
   c.lineTo(x+random()*7,y+9);c.lineTo(x-4,y+12+random()*46);
   c.lineTo(x-2,y+13);c.fill();
  }
  for(let i=0;i<106;i++){
   const u=random()*512,v=random()*512,size=9+random()*34;
   c.globalAlpha=(1-.65*restored)*(.82+random()*.18);
   for(let j=0;j<105;j++){
    const a=random()*tau,r=size*Math.sqrt(random());
    c.fillStyle=['#25281c','#41462b','#606840','#879251','#afaf82','#d6d7b9'][Math.floor(j/21)+Math.floor(random()*2)];
    c.beginPath();c.arc(u+Math.sin(a)*r,v+Math.cos(a)*r*.72,(.4+random()*4)*(1-j/132),0,tau);c.fill();
   }
  }
 });
 bark.wrapS=bark.wrapT=T.RepeatWrapping;
 const wood=geometry();
 const trunk=new T.Mesh(wood,new T.MeshStandardMaterial({vertexColors:true,map:bark,roughness:.95-.3*restored}));
 tree.add(trunk);
 const crawl=woodlandVisitors(tree,trunk);


 const clock={value:0},glints=[],points=[],coords=[],colors=[],faces=[],sway=[];
 for(const [a,b,c] of tips)for(let i=0;i<65;i++){
  const phi=i*2.39996,r=Math.sqrt(random()),dx=Math.cos(phi)*r,dz=Math.sin(phi)*r;
  const len=Math.min(b-3.7,c>3?3.2:6.9)*(.41+.59*random()),width=.12+random()*.13;
  const yaw=random()*tau,phase=random()*tau,shade=random(),show=random();
  if(show>.13+.87*restored)continue;
  const base=points.length/3;
  for(let k=0;k<=14;k++){
   const t=k/14,arc=2.1*(1-Math.exp(-6*t))+.1*Math.sin(t*8+phase);
   const drop=(len*t**1.46+.52*t)*(.68+.32*violet);
   const tint=new T.Color('#464544').lerp(new T.Color('#bbb9b4'),shade*.75);
   tint.lerp(new T.Color('#382258').lerp(new T.Color('#c595fa'),shade*.74+light*.23),violet);
   tint.lerp(new T.Color('#a4faff'),light*t**5);
   tint.multiplyScalar(1+light*t**8*1.4);
   if(light&&k===14&&i%3===0)glints.push(a+dx*arc,b+.58-drop-r*.55+.19*Math.sin(phi*3),c+dz*arc,phase);
   for(const side of [-1,1]){
    const w=side*width*(1-.56*t)*(.38+.62*violet);
    points.push(a+dx*arc+w*Math.cos(yaw+t),b+.58-drop-r*.55+.19*Math.sin(phi*3),c+dz*arc+w*Math.sin(yaw+t));
    coords.push((side+1)/2,1-t);colors.push(...tint.toArray());sway.push(t*t,phase);
   }
   const v=base+2*k;
   if(k<14)faces.push(v,v+1,v+2,v+2,v+1,v+3);
  }
 }
 const veil=new T.BufferGeometry();veil.setIndex(faces);
 for(const [key,data,n] of [['position',points,3],['uv',coords,2],['color',colors,3],['sway',sway,2]])veil.setAttribute(key,new T.Float32BufferAttribute(data,n));
 const foliage=catkin();
 const silk=new T.MeshBasicMaterial({map:foliage,vertexColors:true,side:T.DoubleSide,alphaTest:.37});
 silk.onBeforeCompile=s=>{
  s.uniforms.breeze=clock;
  s.uniforms.violet={value:violet};
  s.fragmentShader='uniform float violet;\n'+s.fragmentShader.replace('#include <map_fragment>',
   '#include <map_fragment>\n diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,violet);');
  s.vertexShader='uniform float breeze; attribute vec2 sway;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n transformed.x += sway.x*(.19*sin(breeze+position.z*.43)+.08*sin(breeze*1.65+sway.y));');
 };
 tree.add(new T.Mesh(veil,silk));
 if(glints.length)tipLights(tree,glints,clock,light);
 return {update(dt,motion){if(motion){clock.value+=dt*.82;crawl(clock.value)}}};
}



// All shells, feelers and legs share one batch. Sample the actual front
// surface once, before the tree inherits the garden's world transform.
function woodlandVisitors(tree,trunk){
 const ray=new T.Raycaster(),parts=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({roughness:.43}),128);
 const pose=new T.Object3D(),colour=new T.Color();
 const trails=[[-.56,1.75],[.67,2.48],[.14,1.78]].map(([x,y])=>{
  const points=[];
  for(let i=0;i<=28;i++){
   ray.set(new T.Vector3(x+.055*Math.sin(i*.18),y+i*.035,4),new T.Vector3(0,0,-1));
   const hit=ray.intersectObject(trunk,false)[0];
   if(hit)points.push(hit.point);
  }
  return points.length>1?new T.CatmullRomCurve3(points):null;
 });
 parts.name='Bark beetles and centipede';tree.add(parts);
 let count=0,initial=true;
 function piece(p,x,y,z,w,h,d,angle,tint){
  pose.position.set(p.x+x,p.y+y,p.z+z);pose.scale.set(w,h,d);pose.rotation.z=angle;pose.updateMatrix();
  parts.setMatrixAt(count,pose.matrix);
  if(initial)parts.setColorAt(count,colour.set(tint));
  count++;
 }
 let last=-1;
 function move(t){
  if(t-last<.06)return;
  last=t;count=0;
  trails.forEach((path,i)=>{
   if(!path)return;
   const u=.5+.19*Math.sin(t*.42+2*i);
   if(i<2){
    const p=path.getPoint(u);
    for(const side of [-1,1]){
     for(let j=-1;j<=1;j++)piece(p,.064*side,j*.047,.032,.047,.008,.01,side*j*.56,'#221712');
     piece(p,.024*side,0,.05,.024,.074,.039,0,i?'#157772':'#ae5225');
     piece(p,.023*side,.109,.047,.004,.033,.004,-side*.5,'#2e1f11');
    }
    piece(p,0,.071,.045,.034,.032,.03,0,'#18141a');
   }else for(let j=0;j<14;j++){
    const p=path.getPoint(u+.29-j*.042),dx=.029*Math.sin(t*2+j*.55);
    for(const side of [-1,1])piece(p,dx+side*.044,0,.022,.039,.005,.007,side*(.34*Math.sin(t*6+j)-.31),'#dc9146');
    piece(p,dx,0,.035,.034,.027,.026,0,j?'#592619':'#cf6d26');
   }
  });
  parts.count=count;parts.instanceMatrix.needsUpdate=true;initial=false;
 }
 move(0);
 parts.boundingSphere=new T.Sphere(new T.Vector3(0,2.5,0),3);
 return move;
}

// One additive batch, with the same breeze as the leaf tips.
function tipLights(tree,glints,clock,light){
 const halo=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#edffff');g.addColorStop(.12,'#83eaffca');g.addColorStop(.42,'#638dff44');g.addColorStop(1,'#523eef00');
  c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 const geometry=new T.BufferGeometry();
 const data=new T.InterleavedBuffer(new Float32Array(glints),4);
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
 geometry.setAttribute('phase',new T.InterleavedBufferAttribute(data,1,3));
 const material=new T.PointsMaterial({map:halo,size:.91,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.86*light});
 material.onBeforeCompile=s=>{
  s.uniforms.breeze=clock;
  s.vertexShader='uniform float breeze;attribute float phase;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n transformed.x+=.19*sin(breeze+position.z*.43)+.08*sin(breeze*1.65+phase);');
 };
 tree.add(new T.Points(geometry,material));
}

