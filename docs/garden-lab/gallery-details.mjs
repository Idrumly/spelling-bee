import * as T from 'three';
import {instanceBays} from './hall-bay-geometry.mjs';

function textile(kind,torn=false){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d'),gold=g.createLinearGradient(0,0,512,50);
 ['#9a602b','#ffdd88','#b56b25','#ffe095','#9a602b'].forEach((v,i)=>gold.addColorStop(i/4,v));
 const line=(path,w)=>{const p=new Path2D(path);g.strokeStyle='#4a2419';g.lineWidth=w+5;g.stroke(p);g.strokeStyle=gold;g.lineWidth=w;g.stroke(p)};
 if(kind==='comb'){
  for(let j=0;j<4;j++)for(let i=-1;i<4;i++){
   const x=128*i+(j%2)*64,y=j*138;
   line('M'+x+' '+y+'l64 46v92l-64 46 -64 -46v-92Z',10);
  }
 }else{
  g.fillStyle='#531334';g.fillRect(0,0,512,512);
  for(let i=0;i<512;i+=3){g.fillStyle='rgba(255,173,97,.07)';g.fillRect(i,0,1,512)}
  for(const x of [14,31,481,498])line('M'+x+' 0v512',4);
 }
 for(const s of [-1,1]){
  g.save();g.translate(s<0?512:0,0);g.scale(s,1);
  if(kind==='runner'){
   line('M48 0Q140 128 48 256T48 512M48 128l26 128 -26 128 -26 -128Z',5);
  }else{
   line('M256 512V122Q201 86 256 37Q311 86 256 122M256 404Q226 332 141 325Q202 288 256 404M256 306C211 124 61 234 115 269Q144 285 134 250M256 224Q249 120 155 114Q165 171 256 224',14);
   if(kind==='comb')line('M0 493C246 489 33 274 72 142Q108 54 190 59',13);
  }
  g.restore();
 }
 if(kind==='banner'){
  g.fillStyle='#fff';g.globalCompositeOperation='destination-in';g.beginPath();g.moveTo(0,0);g.lineTo(512,0);
  for(let x=512;x>=0;x-=4)g.lineTo(x,510-Math.abs(x-256)*.31-(torn?Math.sin(x*.054)**6*98+Math.cos(x*3)**4*47:0));
  g.fill();
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.45,roughness:.63});
}

export function galleryDetails(repaint){
 const fixed=new T.Group(),broken=new T.Group(),repaired=new T.Group(),bloom=new T.Group();
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),drum=new T.CylinderGeometry(1,1,1,16),plane=new T.PlaneGeometry();
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.4});
 const brass=mat(0xd59846,.56),wood=mat(0x60382b),opal=mat(0xffdd99,.36),stone=mat(0x76605a),leaf=mat(0x426844);
 const lamp=new T.MeshBasicMaterial({color:0xffd78a}),runner=textile('runner');
 function put(group,geo,material,x,y,z,w,h,d=1){
  const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o;
 }
 function bar(group,material,a,b,r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
  const o=put(group,drum,material,...start.lerp(end,.5).toArray(),r,v.length()+.01,r);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 }
 function finial(x,y,z){
  const bee=new T.Group();fixed.add(bee);bee.position.set(x,y,z);bee.rotation.y=x<0?-.85:1;
  const oval=(m,a,b,c,w,h,d)=>put(bee,ball,m,a,b,c,w,h,d);
  oval(brass,0,.11,0,.255,.15,.255);
  for(let i=0;i<7;i++){
   const r=.135-i*i*.0026;
   oval(i%2?wood:brass,0,.42-i*.018,.04+i*.047,r,r,.082);
  }
  oval(brass,0,.46,-.075,.15,.15,.15);oval(brass,0,.48,-.26,.118,.115,.12);
  for(const s of [-1,1]){
   oval(wood,s*.085,.5,-.316,.038,.05,.043);
   bar(bee,brass,[s*.04,.55,-.31],[s*.11,.68,-.415],.011);
   for(let i=0;i<3;i++)bar(bee,wood,[0,.42,i*.085-.14],[s*.15,.2,i*.14-.19],.018);
   const wing=new T.Group();(s<0?repaired:fixed).add(wing);wing.position.copy(bee.position);wing.rotation.copy(bee.rotation);
   for(let i=0;i<2;i++){
    const o=put(wing,ball,opal,s*.18,.69-i*.085,.15,.102,.027,.33-i*.05);
    o.rotation.order='YXZ';o.rotation.y=s*(.62+i*.27);o.rotation.x=-.55+i*.18;
    for(const offset of [-.044,.044]){const a=new T.Vector3(offset,.024,-.27).applyQuaternion(o.quaternion).add(o.position),b=new T.Vector3(offset,.024,.26).applyQuaternion(o.quaternion).add(o.position);bar(wing,brass,a.toArray(),b.toArray(),.009)}
   }
  }
 }
 const panels=[[],[]];
 function endPost([x,y,z]){
  put(fixed,drum,wood,x,y+.59,z,.104,1.18,.104);put(fixed,ball,brass,x,y+1.21,z,.117,.136,.117);
 }
 function rail(a,b,post,bee){
  const [x,y,z]=a,up=(p,h)=>[p[0],p[1]+h,p[2]];
  const gap=y<8.4&&y>2.6&&y<3.7;
  bar(fixed,wood,up(a,.105),up(b,.105),.063);
  bar(gap?repaired:fixed,wood,up(a,1.12),up(b,1.12),.087);
  bar(gap?repaired:fixed,brass,up(a,1.035),up(b,1.035),.033);
  panels[+gap].push([a,b]);
  if(!post)return;
  const r=bee?.185:.095;
  put(fixed,drum,wood,x,y+.59,z,r,1.18,r);
  for(const h of [.09,.225,.99,1.16])put(fixed,drum,brass,x,y+h,z,r*1.23,.063,r*1.23);
  if(bee)finial(x,y+1.19,z);
  else put(fixed,ball,brass,x,y+1.25,z,.107,.135,.107);
 }
 function step(point,t,s,i){
  put(repaired,cube,runner,...point(t,4,-.037),.424,.244,1.71).rotation.y=-s*Math.PI*t;
  if(i%3===1)for(let k=0;k<6;k++){
   const r=.025+.054*Math.sin(i+k)**2;
   put(broken,cube,stone,...point(t+.006*Math.sin(k),3.03+(i%2)*1.67+.22*Math.cos(k),.074+r*.42),r*1.6,r,r).rotation.set(i,k,i*k);
  }
 }
 function lattice(rows,group,comb){
  const pos=[],uv=[];let u=0;
  for(const [a,b] of rows){
   const v=u+Math.hypot(a[0]-b[0],a[2]-b[2])/1.2;
   for(const j of [0,1,2,2,1,3]){
    const p=j%2?b:a;pos.push(p[0],p[1]+(j>1?1.05:.12),p[2]);uv.push(j%2?v:u,j>1?1:0);
   }
   u=v;
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  group.add(new T.Mesh(geo,comb));
 }
 function build(){
  const comb=textile('comb');lattice(panels[0],fixed,comb);lattice(panels[1],repaired,comb);
  const map=new T.TextureLoader().load(new URL('./ash-valley.webp',import.meta.url).href,()=>repaint?.());map.colorSpace=T.SRGBColorSpace;
  const sky=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false});
  put(fixed,plane,sky,18,15.8,4,52,20.8).rotation.y=-Math.PI/2;
  for(const z of [-8,16])put(fixed,cube,wood,16,14.6,z,5,12.5,.3);
  const arch=new T.TorusGeometry(1,.036,6,32,Math.PI);
  const glass=new T.MeshBasicMaterial({color:0x9175c9,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false});
  const spandrel=new T.Shape();spandrel.moveTo(-4,0);spandrel.lineTo(-3.5,0);spandrel.absarc(0,0,3.5,Math.PI,0,true);spandrel.lineTo(4,0);spandrel.lineTo(4,4);spandrel.lineTo(-4,4);
  const surround=new T.ShapeGeometry(spandrel);
  for(const z of [-4,4,12]){
   put(fixed,surround,wood,13.7,17,z,1,1).rotation.y=-Math.PI/2;
   put(fixed,arch,brass,13.5,17,z,3.5,3.5,3.5).rotation.y=-Math.PI/2;
   for(const s of [-1,1]){
    put(fixed,cube,wood,13.8,12.7,z+s*3.75,.44,8.8,.5);
    put(fixed,drum,brass,13.54,12.7,z+s*3.48,.09,8.8,.09);
   }
   for(const j of [-1,0,1]){
    const p=z+j*2.32;
    put(fixed,arch,brass,13.49,16.33,p,1.16,1.76,1.3).rotation.y=-Math.PI/2;
    for(const s of [-1,1]){
     put(fixed,drum,brass,13.5,12.4,p+s*1.16,.055,7.95,.055);
     for(let i=0;i<6;i++){
      const y=9.03+i*1.31;
      put((i+j)%3===0?repaired:fixed,plane,glass,13.52,y,p+s*.96,.38,1.28).rotation.y=-Math.PI/2;
      bar(fixed,brass,[13.49,y-.66,p+s*1.16],[13.49,y,p+s*.76],.031);
      bar(fixed,brass,[13.49,y,p+s*.76],[13.49,y+.66,p+s*1.16],.031);
     }
    }
    for(let i=0;i<7;i++){
     const a=i*2.4;
     put(bloom,ball,leaf,13,9.05,p+.54*Math.sin(a),.17,.39,.14).rotation.x=Math.cos(a);
     put(bloom,ball,i%2?opal:lamp,13,9.31+.15*Math.cos(a),p+.55*Math.sin(a),.12,.12,.12);
    }
   }
   put(fixed,cube,wood,13.34,8.65,z,1.3,.5,8);
  }
  // A few nearer snags provide parallax against the distant burn.
  const char=mat(0x27202b);
  for(const z of [-5.7,2.9,10.7,13.8]){
   const top=14+Math.cos(z*2)*2;
   const trunk=put(fixed,new T.CylinderGeometry(.029,.14,top-7,7),char,15.6,(7+top)/2,z+.16,1,1,1);
   trunk.rotation.x=Math.atan(.32/(top-7));
   for(let i=0;i<6;i++){
    const y=top-1-i*.66,s=i%2?1:-1,d=.69+.35*Math.sin(i+z);
    bar(fixed,char,[15.6,y,z+.32*(y-7)/(top-7)],[15.6,y+.46,z+.21+s*d],.04);
    bar(fixed,char,[15.6,y+.46,z+.21+s*d],[15.6,y+.76+.32*Math.cos(i),z+.21+s*d*1.23],.018);
    bar(fixed,char,[15.6,y+.46,z+.21+s*d],[15.6,y+.43,z+.21+s*d*1.42],.012);
   }
  }
  const silk=textile('banner'),rags=textile('banner',true);
  for(const x of [-12,-6,0,6,12]){
   for(const [group,m] of [[broken,rags],[repaired,silk]])put(group,plane,m,x,14.32,22.83,2.58,7.35).rotation.y=Math.PI;
   put(fixed,drum,brass,x,18,22.83,.09,3.15,.09).rotation.z=Math.PI/2;
  }
  for(const s of [-1,1])for(const z of [-16,-8,0,8,16]){
   if(s<0&&z===0)continue;
   for(const [group,m] of [[broken,rags],[repaired,silk]])put(group,plane,m,s*8.09,12.32,z,2,5.28).rotation.y=-s*1.55;
   put(fixed,drum,brass,s*8.09,14.98,z,.067,2.42,.067).rotation.x=Math.PI/2;

   const x=s*11.63;
   put(fixed,drum,wood,x,8.96,z,.135,1.12,.135);
   put(fixed,drum,wood,x,9.53,z,.87,.11,.87);
   put(fixed,drum,brass,x,9.81,z,.057,.52,.057);
   put(repaired,ball,lamp,x,10.13,z,.21,.31,.21);
  }
  const root=new T.Group(),[base,old,fresh,flowers]=[fixed,broken,repaired,bloom].map(g=>instanceBays(g,1));
  root.add(base,old,fresh,flowers);
  function set(t){
   old.visible=t<.5;fresh.visible=t>=.5;flowers.visible=t>=.75;
   brass.color.setHex(0xa58862).lerp(new T.Color(0xffbe54),t);brass.roughness=.8-.5*t;
   sky.color.setRGB(.39,.58,1.12).lerp(new T.Color().setRGB(1.6,1.19,.86),t);
   comb.color.setScalar(.39+t*.79);
  }
  set(0);
  return {root,set,dispose(){
   const resources=new Set();
   root.traverse(o=>{if(o.isMesh){o.dispose?.();resources.add(o.geometry);resources.add(o.material);if(o.material.map)resources.add(o.material.map)}});
   resources.forEach(r=>r.dispose());
  }};
 }
 return {rail,step,build,endPost};
}
