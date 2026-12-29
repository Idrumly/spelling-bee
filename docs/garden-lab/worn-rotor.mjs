import * as T from 'three';

function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}

// A repeating strip around the drum. Paint the lip of each fracture
// on the light-facing side, then break it up with mineral deposits.
export function patina(){
 const canvas=document.createElement('canvas'),r=random(4567);
 canvas.width=4096;canvas.height=128;
 const g=canvas.getContext('2d');
 function fleck(x,y,w,h,c){
  g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,r()*.9-.45,0,Math.PI*2);g.fill();
 }
 function fracture(x,y,dx,dy,n,width){
  const path=new Path2D();path.moveTo(x,y);
  for(let j=0;j<n;j++){
   x+=dx+r()*14-7;y+=dy+r()*7-3.5;path.lineTo(x,y);
   if(width>2&&j===5)fracture(x,y,dx>0?-7:7,dy*.6,8,1.6);
   if(r()<.23)fleck(x,y,width*r()*3,width*r()*2,'#251a16ac');
  }
  g.save();g.translate(1.5,2);g.strokeStyle='#eed6af98';g.lineWidth=width+1;g.stroke(path);g.restore();
  g.strokeStyle='#160f0dec';g.lineWidth=width;g.stroke(path);
 }
 for(let i=0;i<54;i++){
  const x=35+i*76+r()*33;
  fleck(x,73,8+r()*24,65,'#35201927');
  fracture(x,0,r()*10-5,7,6+Math.floor(r()*14),1+r()*4);
  if(i%2)fracture(x,85+r()*30,8,-1,7,3);
 }
 for(let i=0;i<33;i++){
  const x=i*124+r()*70,y=r()*120;
  for(let j=0;j<26;j++){
   const u=x+(r()+r()-1)*88,v=y+(r()+r()-1)*44;
   fleck(u,v,17,12,'#20200f75');
   for(let k=0;k<38;k++){
    const a=r()*6.28,d=r()*18,h=r()*4+.6;
    const px=u+Math.cos(a)*d,py=v+Math.sin(a)*d*.77;
    fleck(px,py,h*1.25,h,['#515632','#717642','#afb474','#90995f','#373b21'][k%5]);
    fleck(px,py-h*.5,h*.72,h*.28,'#dee4b66a');
   }
  }
 }
 const map=new T.CanvasTexture(canvas);map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map;
}

export function chippedDrum(){
 const profile=[[0,.77],[4.74,.77],[4.8,.82],[4.8,.96],[4.8,1.14],[4.8,1.3],[4.8,1.39],[4.75,1.45],[4.58,1.45],[0,1.45]];
 const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),320);
 const pos=geo.attributes.position,r=random(387);
 for(let i=0;i<320;i++){
  const notch=Math.max(0,Math.cos((i-23)*Math.PI/16))**6;
  for(let j=2;j<=7;j++){
   const k=i*profile.length+j;
   const loss=(.012+r()*.022)+notch*(j<5?.04:.12+r()*.09);
   pos.setXYZ(k,pos.getX(k)*(1-loss/4.8),pos.getY(k)-(j>5?loss*.54:0),pos.getZ(k)*(1-loss/4.8));
  }
 }
 for(let j=0;j<profile.length;j++)pos.copyAt(320*profile.length+j,pos,j);
 geo.computeVertexNormals();return geo;
}

export function obstruction(rotor,ownMaterials,ownGeometries){
 const slots=[1,4,8,13],r=random(987),chip=new T.DodecahedronGeometry(1);
 const dirt=new T.MeshStandardMaterial({roughness:1});
 ownGeometries.add(chip);ownMaterials.push(dirt);
 const plugs=new T.InstancedMesh(chip,dirt,slots.length*22),pose=new T.Object3D();
 rotor.add(plugs);
 slots.forEach((s,n)=>{
  const a=s*Math.PI/10;
  for(let j=0;j<22;j++){
   const angle=r()*6.28,d=j?r()*.3:0,size=j?.04+r()*.11:.31;
   pose.position.set(4.1*Math.sin(a)+Math.sin(angle)*d,1.585+(j?r()*.075:0),4.1*Math.cos(a)+Math.cos(angle)*d);
   pose.rotation.set(.2,r()*6,.18);pose.scale.set(size,size*.42,size);pose.updateMatrix();
   plugs.setMatrixAt(n*22+j,pose.matrix);
   plugs.setColorAt(n*22+j,new T.Color(['#524130','#a58d67','#727240','#978466','#5c582f'][j%5]));
  }
 });
 return count=>{
  const blocked=slots.slice(0,Math.min(slots.length,20-count));
  plugs.count=blocked.length*22;plugs.computeBoundingSphere();
  return blocked;
 };
}

// The pawl slips backwards against the obstruction before breaking free.
export function travel(t,stop){
 const smooth=x=>x*x*(3-2*x);
 if(!stop)return smooth(t)+.011*Math.sin(t*34)*Math.sin(t*Math.PI)**2;
 if(t<.33)return stop*smooth(t/.33);
 if(t<.59){
  const u=(t-.33)/.26;
  return stop*(1-.14*Math.sin(Math.PI*u)**2+.028*Math.sin(26*u)*Math.sin(Math.PI*u));
 }
 return stop+(1-stop)*smooth((t-.59)/.41);
}
