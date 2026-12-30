import {stainedGlass} from './hall-glass.mjs?v=grand-1';
import * as T from 'three';
// The outer ribs terminate at the central roundel.
export function createDome(m){
 const root=new T.Group(),R=7.2,inner=R*Math.sin(.502*Math.PI/2),H=4.3,base=8.4;
 const texture=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;m.textures.push(t);return t;};
 const glass=stainedGlass(m);root.userData.restoreGlass=glass.set;
 const band=texture(2048,128,(c,w,h)=>{
  c.fillStyle='#ab792e';c.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){c.save();c.translate(i*128+64,64);c.fillStyle='#f5d78a';c.strokeStyle='#765020';c.lineWidth=2;
   for(const side of [-1,1])for(const y of [-12,10]){c.beginPath();c.ellipse(side*19,y,20,8,side*.5,0,Math.PI*2);c.fill();c.stroke();}
   c.beginPath();c.ellipse(0,9,9,22,0,0,Math.PI*2);c.fill();c.stroke();c.beginPath();c.arc(0,-19,8,0,Math.PI*2);c.fill();
   for(const y of [3,13,23]){c.beginPath();c.moveTo(-7,y);c.lineTo(7,y);c.stroke();}
   for(const side of [-1,1]){c.beginPath();c.moveTo(side*6,-25);c.quadraticCurveTo(side*18,-42,side*21,-30);c.stroke();}
   c.restore();}
  c.fillStyle='#ffe7a6';c.fillRect(0,5,w,3);c.fillRect(0,120,w,3);
 });
 const shellMat=glass.surface;
 const bandMat=new T.MeshStandardMaterial({map:band,roughness:.3,metalness:.75,side:T.DoubleSide,envMapIntensity:1.3});
 const add=(g,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);root.add(o);return o;};
 const pos=[],uv=[],indices=[],segments=100,rings=20,minTheta=Math.asin(inner/R);
 for(let j=0;j<=rings;j++){const theta=Math.PI/2*j/rings,r=R*Math.sin(theta),y=base+H*Math.cos(theta);for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;pos.push(x,y,z);uv.push(.5+.5*Math.cos(a)*j/rings,.5+.5*Math.sin(a)*j/rings);if(j<rings&&i<segments){const k=j*(segments+1)+i;indices.push(k,k+1,k+segments+1,k+1,k+segments+2,k+segments+1);}}}
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.setIndex(indices);shell.computeVertexNormals();add(shell,shellMat);
 const points=[];for(let i=0;i<=32;i++){const t=minTheta+(Math.PI/2-minTheta)*i/32;points.push(new T.Vector3(R*Math.sin(t)-.025,base+H*Math.cos(t)-.06,0));}
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.055,6,false);
 for(let i=0;i<20;i++)add(rib,m.gold).rotation.y=(i+.5)*Math.PI/10;
 for(const [r,y,t] of [[R,base,.1],[R,base-.47,.08],[inner,base+H*Math.cos(minTheta),.09],[inner+.17,base+H*Math.cos(minTheta)-.04,.035]]){
  const o=add(new T.TorusGeometry(r,t,8,80),m.gold,0,y);o.rotation.x=Math.PI/2;
 }
 add(new T.CylinderGeometry(R,R,.42,80,1,true),bandMat,0,base-.24);
 // A sky disc above the actual opening provides an inexpensive distant-sky view.
 const skyMap=texture(512,256,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#fff9e1');sky.addColorStop(.75,'#adc7eb');sky.addColorStop(1,'#6882bc');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let i=0;i<140;i++){
   const x=i*127%w,y=95+Math.sin(x*.033)*17+Math.sin(i*61)*42;
   const cloud=c.createRadialGradient(x,y,0,x,y,38);cloud.addColorStop(0,'#fffefa5c');cloud.addColorStop(1,'#fff0');
   c.fillStyle=cloud;c.fillRect(x-38,y-38,76,76);
  }
 });
 const sky=add(new T.SphereGeometry(R+.4,48,20,0,Math.PI*2,0,Math.PI/2),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,toneMapped:false}),0,base-.05);
 sky.scale.y=(H+.6)/(R+.4);
 const pool=add(new T.PlaneGeometry(10,11),glass.spill,0,(.109-4.2)/2,5);
 root.userData.spill=glass.spill;
 pool.rotation.x=-Math.PI/2;
 // Fill the rectangular ceiling bay around the circular opening with cream stone.
 const frame=new T.Shape();frame.moveTo(-7.5,-8);frame.lineTo(7.5,-8);frame.lineTo(7.5,8);frame.lineTo(-7.5,8);frame.closePath();
 const hole=new T.Path();hole.absarc(0,0,R,0,Math.PI*2,true);frame.holes.push(hole);
 const surround=add(new T.ShapeGeometry(frame,80),new T.MeshStandardMaterial({color:'#ead7b4',map:m.stone.map,roughness:.65,side:T.DoubleSide}),0,base);surround.rotation.x=-Math.PI/2;
 root.position.z=-16;return root;
}
