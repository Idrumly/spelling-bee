import * as T from 'three';
// A shallow, open annular vault. Twenty shared ribs, with fine ornament in two textures.
export function createDome(m){
 const root=new T.Group(),R=7.2,inner=1.25,H=4.3,base=8.4;
 const texture=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;m.textures.push(t);return t;};
 const paint=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#702657';c.fillRect(0,0,w,h);
  // Soft pearly mineral clouds, never a glitter or animated shader pass.
  for(let i=0;i<65;i++){const x=(Math.sin(i*81.2)*.5+.5)*w,y=(Math.cos(i*31.7)*.5+.5)*h,r=70+(i%7)*20;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,['#b578a520','#927caf22','#dfa5b017','#6f959b12'][i%4]);g.addColorStop(1,'#501c4c00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  c.translate(w/2,h/2);
  for(let i=0;i<20;i++){
   c.save();c.rotate((i+.5)*Math.PI/10);
   for(const [r,size] of [[245,10],[385,7]]){
    c.save();c.translate(r,0);c.fillStyle='#e8bf65';
    for(let j=0;j<6;j++){c.rotate(Math.PI/3);c.beginPath();c.ellipse(size*.95,0,size*.85,size*.36,0,0,Math.PI*2);c.fill();}
    c.fillStyle='#fff0bc';c.beginPath();c.arc(0,0,size*.28,0,Math.PI*2);c.fill();c.restore();
   }
   c.save();c.translate(325,0);c.strokeStyle='#d8ae59';c.lineWidth=2;
   for(const off of [-9,9]){c.beginPath();for(let j=0;j<=6;j++)c.lineTo(off+Math.cos(j*Math.PI/3)*11,Math.sin(j*Math.PI/3)*11);c.stroke();}c.restore();c.restore();
  }
 });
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
 const shellMat=new T.MeshStandardMaterial({map:paint,roughness:.44,metalness:.08,side:T.DoubleSide,envMapIntensity:1.1,emissive:'#80406c',emissiveMap:paint,emissiveIntensity:.25});
 const bandMat=new T.MeshStandardMaterial({map:band,roughness:.3,metalness:.75,side:T.DoubleSide,envMapIntensity:1.3});
 const add=(g,mat,x=0,y=0,z=0)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);root.add(o);return o;};
 const pos=[],uv=[],indices=[],segments=100,rings=20,minTheta=Math.asin(inner/R);
 for(let j=0;j<=rings;j++){const theta=minTheta+(Math.PI/2-minTheta)*j/rings,r=R*Math.sin(theta),y=base+H*Math.cos(theta);for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r;pos.push(x,y,z);uv.push(.5+x/(R*2),.5+z/(R*2));if(j<rings&&i<segments){const k=j*(segments+1)+i;indices.push(k,k+1,k+segments+1,k+1,k+segments+2,k+segments+1);}}}
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shell.setIndex(indices);shell.computeVertexNormals();add(shell,shellMat);
 const points=[];for(let i=0;i<=32;i++){const t=minTheta+(Math.PI/2-minTheta)*i/32;points.push(new T.Vector3(R*Math.sin(t)-.025,base+H*Math.cos(t)-.06,0));}
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.055,6,false);
 for(let i=0;i<20;i++)add(rib,m.gold).rotation.y=i*Math.PI/10;
 for(const [r,y,t] of [[R,base,.1],[R,base-.47,.08],[inner,base+H*Math.cos(minTheta),.09],[inner+.17,base+H*Math.cos(minTheta)-.04,.035]]){
  const o=add(new T.TorusGeometry(r,t,8,80),m.gold,0,y);o.rotation.x=Math.PI/2;
 }
 add(new T.CylinderGeometry(R,R,.42,80,1,true),bandMat,0,base-.24);
 // A sky disc above the actual opening provides an inexpensive distant-sky view.
 const skyMap=texture(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9384c4');g.addColorStop(1,'#e8c4e2');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff0df';c.beginPath();c.arc(167,92,49,0,Math.PI*2);c.fill();c.fillStyle='#e1cbdc';c.beginPath();c.arc(180,84,43,0,Math.PI*2);c.fill();for(let i=0;i<20;i++){c.fillStyle='#fff9e7';c.fillRect((i*71)%256,(i*113)%256,1.5,1.5);}});
 const sky=add(new T.CircleGeometry(inner+.02,64),new T.MeshBasicMaterial({map:skyMap,side:T.DoubleSide}),0,13.5);sky.rotation.x=Math.PI/2;
 // Fill the rectangular ceiling bay around the circular opening with cream stone.
 const frame=new T.Shape();frame.moveTo(-7.5,-8);frame.lineTo(7.5,-8);frame.lineTo(7.5,8);frame.lineTo(-7.5,8);frame.closePath();
 const hole=new T.Path();hole.absarc(0,0,R,0,Math.PI*2,true);frame.holes.push(hole);
 const surround=add(new T.ShapeGeometry(frame,80),new T.MeshStandardMaterial({color:'#ead7b4',map:m.stone.map,roughness:.65,side:T.DoubleSide}),0,base);surround.rotation.x=-Math.PI/2;
 root.position.z=-16;return root;
}
