import * as T from 'three';
import {hengeRadius} from './garden-layout.mjs';
import {heightAt} from './garden-exploration.mjs';
import {hallRestoration} from './hall-restoration.mjs';
import {texture} from './ancient-wood.mjs';

const tau=Math.PI*2;
const arrival=(x,z)=>z>0&&Math.abs(x)<11;
function bank(a,r){
 const x=Math.sin(a)*r,z=Math.cos(a)*r;
 const rise=T.MathUtils.smoothstep(r,hengeRadius+.6,57);
 const cut=z>0?T.MathUtils.smoothstep(Math.abs(x),9,17):1;
 return heightAt(x,z)+rise*cut*(2.45+1.25*Math.sin(7*a+r*.26)+.61*Math.sin(a*21-r*.32)+.31*Math.sin(39*a+r));
}

// Shattered ridgelines behind the near trunks. Repeating at the seam keeps
// the view continuous in every direction without a separate sky render.
function ridge(rand,layer){
 return texture(2048,512,c=>{
  const base=x=>265+27*Math.sin(tau*x/512+layer)+13*Math.sin(tau*x/256)+8*Math.cos(tau*x/128+layer);
  c.fillStyle=['#373344','#514c62','#77748a'][layer];
  c.beginPath();c.moveTo(0,512);
  for(let i=0;i<=2048;i+=2)c.lineTo(i,base(i)+rand()*6);
  c.lineTo(2048,512);c.fill();
  for(let i=0;i<440;i++){
   const x=rand()*2048,y=base(x)+5,h=(.16+rand()**2)*81*(1-.21*layer);
   const lean=(rand()-.5)*h*.23;
   c.strokeStyle=['#272634','#454557','#686880'][layer];c.lineWidth=.35+rand()*.72;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+lean,y-h);
   for(let j=0;j<6;j++){
    const t=.27+rand()*.7,dx=x+lean*t,dy=y-h*t;
    c.moveTo(dx,dy);c.lineTo(dx+(j%2?-1:1)*rand()*h*.052,dy+(rand()-.57)*h*.13);
   }
   c.stroke();
  }
  // Smoke is densest at ground level. No global fog over the garden.
  const fog=c.createLinearGradient(0,0,0,512);
  fog.addColorStop(0,'#a399b100');fog.addColorStop(.18,'#aca1b619');
  fog.addColorStop(.47,['#8a91ac4a','#a7a7bb70','#bbb4c6b0'][layer]);
  fog.addColorStop(.64,['#818ba9bd','#a4a3b9d0','#bcb6c4fa'][layer]);
  fog.addColorStop(1,'#383748');c.fillStyle=fog;c.fillRect(0,0,2048,512);
 });
}

export function createAshWood(scene,wins){
 const {restored}=hallRestoration(wins);
 let seed=4027;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const root=new T.Group();root.name='Scorched woodland';scene.add(root);
 const time={value:0},haze=texture(512,128,c=>{
  for(const size of [8,16,32,64,128]){
   const tile=document.createElement('canvas');tile.width=size;tile.height=size/2;
   const ctx=tile.getContext('2d');
   for(let i=0;i<size;i++)for(let j=0;j<size/2;j++){
    const grey=rand()*255;ctx.fillStyle='rgb('+grey+','+grey+','+grey+')';ctx.fillRect(i,j,1,1);
   }
   c.globalAlpha=size===8?1:.31;c.drawImage(tile,0,0,512,128);
  }
 });
 haze.wrapS=T.RepeatWrapping;haze.colorSpace=T.NoColorSpace;
 for(let layer=-1;layer<3;layer++){
  const r=layer<0?47:62+layer*12,h=layer<0?18:30+layer*7;
  const map=layer<0?texture(2,2,()=>{}):ridge(rand,layer);
  const mat=new T.MeshBasicMaterial({map,fog:false,transparent:true,side:T.BackSide,depthWrite:false,toneMapped:false});
  mat.onBeforeCompile=s=>{
   s.uniforms.ashTime=time;s.uniforms.haze={value:haze};
   s.fragmentShader='uniform float ashTime;uniform sampler2D haze;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    float n=texture2D(haze,vec2(vMapUv.x*5.+ashTime*.003,vMapUv.y)).r;
    float m=texture2D(haze,vec2(vMapUv.x*9.-ashTime*.001,vMapUv.y*.83)).r;
    float drift=smoothstep(.19,.8,n*.72+m*.28);
    float density=(1.-smoothstep(.34,.85,vMapUv.y))*(.08+.55*drift);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.265,.29,.39),density);
    diffuseColor.a=max(diffuseColor.a,density)*(.72+.28*drift);
    if(diffuseColor.a<.001)discard;
   `);
  };
  if(layer<0){
   const compile=mat.onBeforeCompile;
   mat.customProgramCacheKey=()=> 'ash-foreground';
   mat.onBeforeCompile=s=>{
    compile(s);
    s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.265,.29,.39),density);',
     'diffuseColor.rgb=vec3(.26,.29,.37);density*=.95*smoothstep(.0,.065,min(vMapUv.x,1.-vMapUv.x));');
   };
  }
  const wall=new T.Mesh(new T.CylinderGeometry(r,r,h,112,1,true),mat);
  wall.position.y=h*.5-(layer<0?3:7);wall.renderOrder=-10-layer;root.add(wall);
 }

 const points=[],indices=[],colours=[],uv=[];
 const dirt=texture(256,256,ctx=>{
  ctx.fillStyle='#b4abb6';ctx.fillRect(0,0,256,256);
  for(let i=0;i<9000;i++){
   ctx.fillStyle=['#261d24aa','#d0bfa8b0','#4f445296','#7e7569cc'][i%4];
   ctx.fillRect(rand()*256,rand()*256,rand()**4*10+1,rand()*3);
  }
 });
 dirt.wrapS=dirt.wrapT=T.RepeatWrapping;
 const c=new T.Color();
 for(let j=0;j<=16;j++)for(let i=0;i<=256;i++){
  const a=tau*i/256,r=43+j*1.25,x=Math.sin(a)*r,z=Math.cos(a)*r;
  uv.push(x*.22,z*.22);points.push(x,bank(a,r)+(j===0||arrival(x,z)?-.38:.025),z);
  c.set('#24202a').lerp(new T.Color('#746661'),rand()*.48).lerp(new T.Color('#504955'),j/20);
  colours.push(...c.toArray());
  const k=j*257+i;if(i&&j)indices.push(k-258,k-257,k,k-258,k,k-1);
 }
 const terrain=new T.BufferGeometry();
 terrain.setAttribute('position',new T.Float32BufferAttribute(points,3));
 terrain.setAttribute('color',new T.Float32BufferAttribute(colours,3));
 terrain.setAttribute("uv",new T.Float32BufferAttribute(uv,2));terrain.setIndex(indices);terrain.computeVertexNormals();
 root.add(new T.Mesh(terrain,new T.MeshLambertMaterial({vertexColors:true,map:dirt,side:T.DoubleSide})));

 const pose=new T.Object3D(),up=new T.Vector3(0,1,0),delta=new T.Vector3();
 const bark=texture(128,256,ctx=>{
  ctx.fillStyle='#867f85';ctx.fillRect(0,0,128,256);
  for(let i=0;i<950;i++){
   const x=rand()*128,y=rand()*256;
   ctx.strokeStyle=['#16121db0','#e8d9b893','#433549ac'][i%3];ctx.lineWidth=.35+rand()*2;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*3,y+18*rand());ctx.stroke();
  }
 });
 const shaft=new T.CylinderGeometry(.48,1,1,7,5);
 const vertices=shaft.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
  const grow=1+.14*Math.cos(x*12+z*7+y*3)+(y<-.45?.43:0);
  vertices.setXYZ(i,x*grow+.21*Math.sin(y*8),y+(y>.48?.083*Math.sin(x*8+z*7):0),z*grow+.26*Math.cos(y*7));
 }
 shaft.computeVertexNormals();
 const wood=new T.InstancedMesh(shaft,new T.MeshLambertMaterial({map:bark}),420);
 const twigs=new T.InstancedMesh(new T.CylinderGeometry(.25,1,1,4,1,true),new T.MeshLambertMaterial(),4104);
 twigs.count=0;root.add(twigs);
 wood.count=0;root.add(wood);
 function stick(a,b,r,tint,batch=twigs){
  delta.subVectors(b,a);pose.position.lerpVectors(a,b,.5);
  pose.scale.set(r,delta.length()+r*.3,r);pose.quaternion.setFromUnitVectors(up,delta.normalize());
  pose.updateMatrix();batch.setMatrixAt(batch.count,pose.matrix);batch.setColorAt(batch.count++,c.set(tint));
 }
 const shoots=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial(),1944);
 shoots.count=0;root.add(shoots);
 for(let i=0;i<216;i++){
  const a=(i+rand())*tau/216,r=47.8+rand()*10,x=Math.sin(a)*r,z=Math.cos(a)*r;
  if(arrival(x,z))continue;
  const ground=bank(a,r),p=new T.Vector3(x,ground-.5,z);
  const h=2.5+rand()**1.28*17,w=.09+rand()*.23;
  const q=p.clone().add(new T.Vector3((rand()-.5)*h*.29,h,(rand()-.5)*h*.25));
  const tint=['#211e26','#292630','#39323a','#211f24'][i%4];
  stick(p,q,w,['#9b8981','#75646a','#514654'][i%3],wood);
  for(let k=0;k<3;k++){
   const dir=a+k*2.1;
   const base=p.clone().add(new T.Vector3(0,1.8,0));
   stick(base,p.clone().add(new T.Vector3(Math.sin(dir)*w*3,0,Math.cos(dir)*w*3)),w*.54,tint);
  }
  const n=Math.floor(rand()*9);
  for(let j=0;j<n;j++){
   const start=p.clone().lerp(q,.3+.69*rand()),phi=rand()*tau,len=.35+rand()*h*.15;
   const end=start.clone().add(new T.Vector3(len*Math.cos(phi),len*(rand()-.19),len*Math.sin(phi)));
   stick(start,end,w*.39,tint);
   if(rand()<.47)stick(end,end.clone().add(new T.Vector3(.36*Math.cos(phi),rand()-.6,.36*Math.sin(phi))),w*.17,tint);
  }
  if(i%3===0){
   const u=new T.Vector3(x,ground+.08,z);
   stick(u,u.clone().add(new T.Vector3(3*Math.cos(a),-.23,-3*Math.sin(a))),.21,'#887374',wood);
  }
  // Low pioneer growth is the only restoration beyond the henge.
  const cluster=rand(),b=46.6+rand()*3.7;
  for(let j=0;j<9;j++){
   const f=a+(rand()-.5)*.018,d=b+rand()*.74;
   const size=.13+rand()*.43,leaf=rand();
   if(cluster>.27+restored*.37)continue;
   pose.position.set(Math.sin(f)*d,bank(f,d)+size*.52,Math.cos(f)*d);
   pose.rotation.set(.48,j*2.4,.46);pose.scale.set(.088,size,.046);pose.updateMatrix();
   shoots.setMatrixAt(shoots.count,pose.matrix);
   shoots.setColorAt(shoots.count++,c.set('#564c36').lerp(new T.Color('#85975c'),leaf*(.5+restored*.42)));
  }
 }
 const rubble=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({map:dirt}),1400);
 rubble.count=0;root.add(rubble);
 for(let i=0;i<275;i++){
  const a=rand()*tau,r=44.7+rand()*8;
  if(arrival(Math.sin(a)*r,Math.cos(a)*r))continue;
  for(let j=0;j<5;j++){
   const f=a+.043*rand(),d=r+1.6*rand(),size=.1+rand()**3*.89;
   pose.position.set(Math.sin(f)*d,bank(f,d),Math.cos(f)*d);
   pose.scale.set(size,size*(.32+rand()*.54),size*.77);
   pose.rotation.set(.18,f,.19);pose.updateMatrix();
   rubble.setMatrixAt(rubble.count,pose.matrix);
   rubble.setColorAt(rubble.count++,c.set(['#605557','#857575','#655d71','#756958'][j%4]));
  }
 }
 return {root,update(dt,motion){if(motion)time.value+=dt},dispose(){twigs.dispose();rubble.dispose();wood.dispose();shoots.dispose();haze.dispose()}};
}


