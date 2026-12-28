import * as T from 'three';
import {texture} from './ancient-wood.mjs';
import {moonPool} from './garden-layout.mjs';
import {heightAt,habitats} from './garden-exploration.mjs';

const tau=2*Math.PI,{x,z}=moonPool,level=heightAt(x,z)+.09;
export function poolTerrain(px,pz){
 // Only sink the rendered soil. Flight and the encounter on the west bank stay level.
 return heightAt(px,pz)-.42*(1-T.MathUtils.smoothstep(Math.hypot(px-x,pz-z),3.35,4.42));
}

// A small painted reflection of the far bank. The reflected sightline samples
// different heights as the player flies over the pool, without a second scene pass.
function bank(restored,rand){
 return texture(512,512,c=>{
  const sky=c.createLinearGradient(0,0,0,512);
  sky.addColorStop(0,'#273156');sky.addColorStop(.68,'#625886');sky.addColorStop(1,'#19172f');
  c.fillStyle=sky;c.fillRect(0,0,512,512);
  for(let i=0;i<45;i++){
   c.fillStyle=i%2?'#161e37':'#242440';
   c.beginPath();c.arc(rand()*512,485,26+rand()*55,0,tau);c.fill();
  }
  for(let i=0;i<13;i++){
   c.strokeStyle=i%3?'#282033':'#635765';c.lineWidth=4+rand()*9;
   c.beginPath();c.moveTo(345+(rand()-.5)*250,520);
   c.bezierCurveTo(339,407,378,329,330,248);c.lineTo(220+rand()*230,129);c.stroke();
  }
  for(let i=0;i<540;i++){
   const px=107+rand()*402,top=74+Math.sin(px*.045)*45+rand()*100,h=50+rand()*166;
   if(rand()>.1+.9*restored)continue;
   c.strokeStyle=restored<.12?'#2e283a':['#38275d','#624191','#a299ff','#312947'][i%4];
   c.lineWidth=1+rand()*4;c.beginPath();c.moveTo(px,top);c.quadraticCurveTo(px-12,top+22,px-9,top+h);c.stroke();
   if(i%4===0&&restored>.8){
    c.fillStyle='rgba(208,243,255,'+(restored-.8)*5+')';c.fillRect(px-10,top+h,3,18);
   }
  }
 });
}

const surfaceShader=`
uniform sampler2D floorMap,bankMap,grain;
uniform float age,clock;
varying vec3 world;
varying vec2 local;
float ring(vec2 p,float offset){
 float r=length(p),t=mod(clock*.48+offset,2.7);
 return pow(.5+.5*cos((r-t)*76.),6.)*(1.-smoothstep(.0,.24,abs(r-t)))*(1.-smoothstep(.12,1.25,t))*smoothstep(.0,.15,t);
}
void main(){
 vec2 p=local;
 vec3 eye=normalize(cameraPosition-world);
 float r=length(p);
 vec2 noise=texture2D(grain,p*.24).rg;
 vec2 waves=texture2D(grain,p*vec2(.25,.77)+vec2(clock*.013,clock*.024)).rg-.5;
 waves+=texture2D(grain,p*vec2(.46,1.16)-vec2(clock*.017,0.)).gb-.5;
 float rings=ring(p-vec2(-1.42,-.76),.0)+ring(p-vec2(1.74,1.03),1.42);
 float clear=smoothstep(.04,.92,age);
 vec2 bed=p-eye.xz*.38/max(.36,eye.y)+waves*.065;
 vec2 q=(bed-vec2(0.,.38))/4.15;
 vec2 a=abs(q);
 float hex=max(a.x/.409,(a.y+.589*a.x)/.493);
 vec2 tex=vec2(.5+q.x,.5-q.y);
 vec3 tile=texture2D(floorMap,tex).rgb;
 float veil=smoothstep(.0,.22,age-.83+.35*smoothstep(.48,1.,hex)+.14*(noise.r-.5));
 float mask=(1.-smoothstep(1.,1.05,hex))*veil;
 vec3 bottom=mix(vec3(.026,.027,.017),vec3(.009,.129,.18),clear)*(.38+noise.r);
 bottom=mix(bottom,tile*vec3(.94,1.,1.08)+vec3(0.,.013,.025),mask);
 float caustic=pow(1.-min(1.,abs(waves.x+waves.y)*3.),6.);
 bottom+=vec3(.05,.18,.21)*caustic*clear*.46;
 vec2 reflected=vec2(p.x-eye.x/max(.16,eye.z)*(p.y+3.5),(p.y+3.5)*eye.y/max(.16,eye.z));
 vec2 uv=reflected/14.+vec2(.5,.0)+waves*vec2(.018,.066)+rings*.014;
 vec3 sky=mix(vec3(.055,.072,.16),texture2D(bankMap,uv).rgb,smoothstep(.05,.38,eye.z)*(1.-smoothstep(.4,.52,abs(uv.x-.5))));
 vec3 water=mix(bottom,sky,(.19+.72*pow(1.-eye.y,2.))*(.56+.44*clear));
 float scum=smoothstep(.53,.69,noise.r*.67+noise.g*.33)*smoothstep(1.25,3.5,r)*(1.-clear);
 water=mix(water,vec3(.118,.112,.043),scum);
 water*=1.-.72*smoothstep(3.19,4.,r);
 water+=vec3(.45,.68,.86)*(.11+.89*clear)*(.23*rings+smoothstep(.53,.74,waves.y)*.55);
 gl_FragColor=vec4(water,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

function noiseMap(rand){
 const map=texture(256,256,c=>{
  for(const size of [8,16,32,64,128,256]){
   const tile=document.createElement('canvas');tile.width=tile.height=size;
   const ctx=tile.getContext('2d'),pixels=ctx.createImageData(size,size);
   for(let i=0;i<pixels.data.length;i++)pixels.data[i]=i%4===3?255:rand()*255;
   ctx.putImageData(pixels,0,0);c.globalAlpha=size===8?1:.32;
   c.drawImage(tile,0,0,256,256);
  }
 });
 map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;return map;
}

export function placeMoonPool(root,restored,wake){
 const group=new T.Group();group.name='Moon Pool';group.position.set(x,level,z);root.add(group);
 let seed=727,disposed=false;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const clock={value:0},floorMap={value:null},grain=noiseMap(random),reflection=bank(restored,random);
 const uniforms={age:{value:restored},clock,floorMap,grain:{value:grain},bankMap:{value:reflection}};
 // The buried artwork is unnecessary until the first edge can show.
 const ready=restored<=.4?Promise.resolve():new Promise(resolve=>{
  floorMap.value=new T.TextureLoader().load(new URL('/spelling-bee/garden-lab/assets/garden/moon-pool-mosaic.webp',import.meta.url).href,
   t=>{if(disposed)t.dispose();else wake?.();resolve()},undefined,()=>{uniforms.age.value=0;resolve()});
  floorMap.value.colorSpace=T.SRGBColorSpace;floorMap.value.anisotropy=4;
 });
 const surface=new T.Mesh(new T.CircleGeometry(4.02,80).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms,fragmentShader:surfaceShader,vertexShader:`
   varying vec3 world;varying vec2 local;
   void main(){local=position.xz;world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`
 }));
 group.add(surface);
 const flight=shore(group,restored);
 return {ready,update(dt,motion){if(motion){clock.value+=dt;flight(clock.value)}},
  dispose(){disposed=true;grain.dispose();reflection.dispose();floorMap.value?.dispose();group.traverse(m=>{if(m.isInstancedMesh)m.dispose()})}};
}


function shore(group,age){
 let seed=7501;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pose=new T.Object3D(),tint=new T.Color();
 function batch(geometry,material,capacity,parent=group){
  const mesh=new T.InstancedMesh(geometry,material,capacity);mesh.count=0;parent.add(mesh);
  return (px,py,pz,sx,sy,sz,colour,yaw=0,tilt=0,roll=0)=>{
   pose.position.set(px,py,pz);pose.scale.set(sx,sy,sz);pose.rotation.set(tilt,yaw,roll,'YXZ');
   pose.updateMatrix();mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,tint.set(colour));
  };
 }
 const stoneMap=new T.TextureLoader().load('/spelling-bee/assets/sanctuary/weathered-stone.webp');stoneMap.colorSpace=T.SRGBColorSpace;
 const stone=batch(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({map:stoneMap,roughness:.87}),180);
 const plant=batch(new T.SphereGeometry(1,7,4),new T.MeshLambertMaterial(),1100);
 const pad=batch(new T.CircleGeometry(1,24,.16,tau-.32).rotateX(-Math.PI/2),new T.MeshStandardMaterial({roughness:.45,side:T.DoubleSide}),60);
 const petal=batch(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial(),340);
 for(let i=0;i<125;i++){
  const a=i*2.4,r=i<53?3.95+rand()*.13:3.62+rand()*.77;
  const px=Math.sin(a)*r,pz=Math.cos(a)*r;
  const open=Math.hypot(x+px-habitats[4].x,z+pz-habitats[4].z)<1;
  const size=i<53?.34+rand()*.34:.08+rand()*.23;
  const h=open?.09:.12+rand()*.27;
  stone(px,-.1,pz,size,h+.15,size*.84,['#878495','#6d7082','#7e837d','#949097'][i%4],a,rand()*.34,rand()*.3);
  if(i%3===0&&!open){
   for(let j=0;j<7;j++){
    const rot=rand()*tau,len=.11+rand()*.25;
    plant(px+Math.sin(rot)*size*.68,h*.5,pz+Math.cos(rot)*size*.68,.078,len,.034,
      age>.4?'#487669':'#655e43',rot,.95);
   }
  }
 }
 for(let i=0;i<16;i++){
  const a=i*2.4,px=3.69*Math.sin(a),pz=3.69*Math.cos(a);
  if(Math.abs(px)<1.65||Math.hypot(px+4,pz+1.33)<1)continue;
  for(let j=0;j<13;j++){
   const len=.18+rand()*.41;
   plant(px+rand()*.29,len*.8-.1,pz+rand()*.31,.019,len,.011,age>.4?'#6c9875':'#a6804d',rand()*tau,rand()*.78);
  }
 }
 // A recessed bank hides the gap where the ground slopes away.
 const lip=new T.Mesh(new T.RingGeometry(3.61,4.42,80).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:stoneMap,color:'#6d695d'}));
 const v=lip.geometry.attributes.position;
 for(let i=0;i<v.count;i++){
  const px=v.getX(i),pz=v.getZ(i),r=Math.hypot(px,pz);
  v.setY(i,r<4?-.09:heightAt(x+px,z+pz)-level+.055);
 }
 lip.geometry.computeVertexNormals();group.add(lip);
 const glow=[];
 for(let i=0;i<15;i++){
  const angle=i*2.4,r=2.66+rand()*.64,px=r*Math.sin(angle),pz=r*Math.cos(angle);
  const threshold=rand(),colour=rand(),size=.1+rand()*.11;
  if(age>.12+threshold*.46){
   for(let j=0;j<3;j++){
    const t=angle+j*2.09,s=size*(j?.96:1.26);
    pad(px+Math.sin(t)*.28,.019+.003*j,pz+Math.cos(t)*.28,s,1,s*.94,j?'#24675b':'#4e9268',t);
   }
   const unfold=T.MathUtils.smoothstep(age,.38+colour*.35,.94),radius=.042+.116*unfold;
   for(let j=0;j<16;j++){
    const t=j*2.4,d=radius*(j<8?.82:.48);
    petal(px+d*Math.sin(t),.139-.042*unfold+(j<8?0:.049),pz+d*Math.cos(t),
     .049,.141,.031,j<8?'#788de7':'#ceeaff',t,unfold*(j<8?1.22:.77)+.1);
   }
   if(unfold>.5){
    petal(px,.144,pz,.067,.058,.067,'#ffce62');
    glow.push(px,.19,pz);
   }
  }
 }
 // Leaf litter dwindles as the pool clears.
 for(let i=0;i<68;i++){
  const a=rand()*tau,r=3.57*Math.sqrt(rand());
  if(rand()<age)continue;
  const px=r*Math.sin(a),pz=r*Math.cos(a);
  plant(px,.017,pz,.045,.009,.1+rand()*.09,i%2?'#87512d':'#664b30',a);
  if(i%6===0)plant(px,.025,pz,.016,.015,.32,'#473429',a+.3);
 }
 if(glow.length){
  const map=texture(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32);
   g.addColorStop(0,'#d5faff');g.addColorStop(.37,'#778aff81');g.addColorStop(1,'#3845fe00');c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(glow,3));
  group.add(new T.Points(geo,new T.PointsMaterial({size:1.03,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
 }
 if(age<.31)return ()=>{};
 const insect=new T.Group();group.add(insect);
 const part=batch(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial(),10,insect);
 part(0,0,0,.023,.025,.19,'#218d9c');part(0,0,.15,.047,.036,.05,'#5dd7dc');
 for(const side of [-1,1])for(const pair of [-1,1]){
  part(.128*side,.018,.06+pair*.056,.136,.006,.034,pair>0?'#c4efff':'#938edd',-side*pair*.37,0,side*.2);
 }
 function fly(t){
  insect.position.set(-1.9+Math.cos(.68*t),.36+.07*Math.sin(t*4),Math.sin(t*.68)*1.34);
  insect.rotation.y=-.68*t;
  insect.rotation.z=.12*Math.sin(t*5);
  const wings=insect.children[0];
  for(let j=2;j<6;j++){
   wings.getMatrixAt(j,pose.matrix);pose.matrix.decompose(pose.position,pose.quaternion,pose.scale);
   pose.rotation.z=(j<4?-1:1)*(.23+.36*Math.sin(37*t));
   pose.updateMatrix();wings.setMatrixAt(j,pose.matrix);
  }
  wings.instanceMatrix.needsUpdate=true;
 }
 fly(0);return fly;
}

