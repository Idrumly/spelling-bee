import * as T from 'three';

// The errors in the King's typesetting are deliberate.
function decree(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1280;
 const c=canvas.getContext('2d'),gold='#efbc62',ink='#470e1b';
 const red=c.createRadialGradient(510,500,50,510,500,800);
 red.addColorStop(0,'#aa192e');red.addColorStop(.7,'#7c1023');red.addColorStop(1,'#380c19');
 c.fillStyle=red;c.fillRect(0,0,1024,1280);
 c.strokeStyle=gold;
 for(const i of [35,44,67]){c.lineWidth=i===44?9:3;c.strokeRect(i,i,1024-i*2,1180-i*2)}
 for(const x of [93,931])for(const y of [94,1086]){
  c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=ink;c.fillRect(-32,-32,64,64);c.strokeRect(-32,-32,64,64);c.fillStyle=gold;c.fillRect(-16,-16,32,32);c.restore();
 }
 c.save();c.translate(512,252);c.fillStyle=gold;
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  for(const path of ['M36 -24 Q140 -137 224 -123 Q182 -109 162 -71 L196 -81 Q151 -10 36 -9 Z','M40 1 Q132 -17 155 51 Q112 26 80 42 Q52 46 40 1','M6 -86 L0 -148 L31 -108 L78 -131 L50 -86 Z','M40 -29 Q30 -76 1 -75 L-1 -75 L-1 -5 L27 -5 Z','M0 6 H38 L33 27 H-1 Z M0 37 H29 L0 86 Z'])c.fill(new Path2D(path));
  c.restore();
 }
 c.restore();
 c.textAlign='center';c.shadowColor='#290511';c.shadowOffsetY=4;
 function line(s,y,size,font='bold',color='#ffe8b5'){
  c.font=font+' '+size+'px Georgia,serif';c.fillStyle=color;c.fillText(s,512,y,840);
 }
 line('BY ROYAL DECREE',446,78,'bold',gold);
 for(const y of [490,826]){
  c.fillStyle=gold;c.fillRect(151,y,302,3);c.fillRect(571,y,302,3);line('◆',y+10,32);
 }
 line('This Hall is hereby',570,58);line('permanantly closed.',638,58);
 line('All spelling competishuns',723,58);line('are forbiden.',791,58);
 line('By order of His Magesty,',913,47,'italic');line('KING FIREBEE',1006,87,'bold',gold);
 line('Supreem Spelling Champion',1079,44,'italic');
 c.shadowOffsetY=0;
 let seed=713;const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 for(let i=0;i<1024;i++){c.fillStyle='rgba(19,0,10,'+rand()*.12+')';c.fillRect(i,0,1,1280)}
 for(let i=0;i<34000;i++){c.fillStyle=rand()<.5?'#ffdfa61c':'#20081636';c.fillRect(rand()*1024,rand()*1280,rand()*3,rand()*5)}
 c.globalCompositeOperation='destination-out';c.fillStyle='black';
 for(let x=0;x<1024;x+=2)c.fillRect(x,1160+86*Math.sin(Math.PI*x/1024)+rand()*34,2,150);
 for(let i=0;i<36;i++){
  const x=rand()*1024,y=1260-rand()*rand()*225;
  c.beginPath();c.moveTo(x-22,1280);c.lineTo(x+14,y+60);c.lineTo(x,y);c.lineTo(x+28,1280);c.fill();
 }
 return canvas;
}

export function proclamation(){
 const root=new T.Group(),art=decree(),cloth=document.createElement('canvas');
 cloth.width=art.width;cloth.height=art.height;
 const ctx=cloth.getContext('2d'),map=new T.CanvasTexture(cloth);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const geo=new T.PlaneGeometry(5.2,6.3,52,36),mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.48,vertexColors:true});
 const flag=new T.Mesh(geo,mat);root.add(flag);root.position.set(0,7.42,-22.64);
 const cord=new T.BufferGeometry().setFromPoints([new T.Vector3(-6,.27,-.35),new T.Vector3(-2.6,0,0),new T.Vector3(2.6,-.32,0),new T.Vector3(6,.27,-.35)]);
 const twine=new T.LineBasicMaterial({color:0xa17c49});root.add(new T.Line(cord,twine));
 const {position:p,uv}=geo.attributes;
 const dye=new T.BufferAttribute(new Float32Array(p.count*3),3);
 geo.setAttribute('color',dye);
 function flutter(t){
  const gust=.56+.31*Math.sin(t*.87)+.13*Math.sin(t*2.3);
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i),v=1-uv.getY(i),wave=Math.sin(u*7-v*5-t*2.4);
   const folds=Math.sin(29*u+v*wave)+.38*Math.sin(51*u-2*v+t*.5);
   p.setXYZ(i,(u-.5)*5.2+v*v*(.08+.27*gust*wave),
    -v*6.3-.32*u-.14*v*Math.sin(Math.PI*u)+v*v*.11*gust*Math.cos(13*u-3*t),
    v*(.39+.34*gust*wave)+(.118*Math.sqrt(v))*folds+.09*v*v*Math.sin(20*u-5*t));
  }
  p.needsUpdate=true;geo.computeVertexNormals();
  // Soft raking light from the high windows catches each moving fold.
  const n=geo.attributes.normal;
  for(let i=0;i<p.count;i++){
   const light=.16+.63*Math.max(0,.77*n.getZ(i)+.58*n.getX(i)+.26*n.getY(i));
   dye.setXYZ(i,light,light*.91,light*.86);
  }
  dye.needsUpdate=true;
 }
 flutter(0);geo.boundingSphere=new T.Sphere(new T.Vector3(0,-3.3,0),5);
 function set(value){
  root.visible=value<1;if(!root.visible)return;
  ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,1024,1280);ctx.drawImage(art,0,0);
  // The hem splits on the bias, exposing the old seal from the right.
  ctx.globalCompositeOperation='destination-out';
  for(let x=0;x<1024;x++){
   const edge=1350-value*(680+1510*x/1024+110*Math.sin(x*.015)+32*Math.sin(x*.27)+95*Math.pow(Math.sin(x*.045),16));
   ctx.fillRect(x,Math.max(18,edge),1,2300);
  }
  map.needsUpdate=true;
 }
 set(0);
 return {root,set,flutter,fall(t){
  root.position.set(1.4*t*t,7.42-9*t*t,-22.64+1.3*t);
  root.rotation.z=-.5*Math.sin(t*3.8);
  root.rotation.x=-.9*t*t;
  root.children[1].visible=t===0;
 },dispose(){for(const item of [map,geo,mat,cord,twine])item.dispose()}};
}
