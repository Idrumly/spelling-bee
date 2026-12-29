import {landing} from './grand-galleries.mjs';
import * as T from 'three';
import {instanceBays} from './hall-bay-geometry.mjs';

// One furnished bay. Books, shelves and gilding share geometry and materials.
export function createLibrary(m,studyLight){
 const source=new T.Group(),owned=[],textures=[];
 let seed=731;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
 const woodMap=texture(256,512,(c,w,h)=>{c.fillStyle='#70402b';c.fillRect(0,0,w,h);for(let i=0;i<1200;i++){const x=random()*w;c.strokeStyle=`rgba(${random()>.5?'230,170,100':'30,13,8'},${random()*.31})`;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+20,170,x-15,350,x+8,h);c.stroke();}});
 function material(options){const v=new T.MeshStandardMaterial(options);owned.push(v);return v;}
 const wood=material({map:woodMap,roughness:.54}),dark=material({color:'#30251e',roughness:.9}),paper=material({color:'#e6d0a0',roughness:.95}),ink=material({color:'#46665a',roughness:.65});
 const leather=texture(128,256,(c,w,h)=>{c.fillStyle='#d9cbb1';c.fillRect(0,0,w,h);for(let i=0;i<6000;i++){c.fillStyle='rgba(47,31,18,'+(random()*.18)+')';c.fillRect(random()*w,random()*h,1,2);}const edge=c.createLinearGradient(0,0,w,0);edge.addColorStop(0,'#665848');edge.addColorStop(.16,'#dfd4ba');edge.addColorStop(.75,'#eadfc9');edge.addColorStop(1,'#766553');c.globalAlpha=.4;c.fillStyle=edge;c.fillRect(0,0,w,h);});
 const trim=leather.image.getContext('2d');
 trim.strokeStyle='#ae8b50';trim.lineWidth=2;
 trim.strokeRect(10,17,108,222);trim.strokeRect(16,22,96,212);
 for(const y of [42,53,201,213])trim.strokeRect(0,y,128,4);
 for(const y of [75,168]){
  trim.save();trim.translate(64,y);trim.rotate(Math.PI/4);trim.strokeRect(-12,-12,24,24);trim.restore();
 }
 const covers=['#5d3d59','#365b50','#855235','#344b62'].map(color=>material({color,map:leather,roughness:.65}));
 const light=material({color:'#ffe5a0',emissive:'#ffbc50',emissiveIntensity:1.5,roughness:.5});
 const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,12,8),plane=new T.PlaneGeometry(1,1),torus=new T.TorusGeometry(1,.045,6,6);
 const geometries=[box,cylinder,sphere,plane,torus];
 function add(g,mat,x,y,z,sx=1,sy=1,sz=1,parent=source){const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 const block=(mat,x,y,z,sx,sy,sz,parent)=>add(box,mat,x,y,z,sx,sy,sz,parent);
 const brass=material({color:'#d7a34e',metalness:.68,roughness:.31});
 const plum=material({color:'#66214c',roughness:.82}),teal=material({color:'#138482'});
 const worn=new T.Group(),fresh=new T.Group();
 block(dark,0,3,.01,6.25,5.8,.18);
 for(const x of [-3.1,0,3.1]){block(wood,x,3,.38,.18,6,.72);block(m.gold,x,3,.76,.035,5.9,.035);}
 for(const y of [.22,1.35,2.5,3.65,4.8,6]){block(wood,0,y,.38,6.45,.17,.85);block(m.gold,0,y+.06,.82,6.35,.035,.035);}
 block(wood,0,6.14,.35,6.65,.2,.95);block(m.gold,0,6.27,.38,6.7,.065,1);
 let bookCount=0;
 for(let row=0;row<5;row++)for(const side of [-1,1]){
  if(side===1&&(row===2||row===3))continue;
  let x=side<0?-2.94:.15;
  const end=side<0?-.15:2.94;
  while(x<end-.2){const width=.15+random()*.16,height=.6+random()*.32,z=.48,base=.31+row*1.14;const cover=covers[Math.floor(random()*covers.length)];
   const fallen=bookCount%11===3;
   const book=new T.Group();book.position.set(x+width/2,base,0);(fallen?fresh:source).add(book);
   block(cover,0,height/2,z,width,height,.48,book);
   block(paper,0,height-.025,z,width-.025,.018,.42,book);
   for(const dy of [.12,height-.12])block(brass,0,dy,.726,width*.8,.022,.012,book);
   block(brass,0,height*.56,.727,width*.45,.12,.012,book);
   x+=width+.045;bookCount++;
  }
 }
 // Hexagonal crest and scroll cubbies above the books.
 for(let i=-2;i<=2;i++){const ring=add(torus,m.gold,i*.8,6.62,.39,.35,.35,.35);ring.rotation.z=Math.PI/6;}
 const hoop=new T.TorusGeometry(1,.06,6,32),arch=new T.TorusGeometry(1,.055,6,32,Math.PI);
 geometries.push(hoop,arch);
 function rod(mat,a,b,r,parent=source){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start);
  const o=add(cylinder,mat,...start.lerp(end,.5).toArray(),r,v.length(),r,parent);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
 }
 // A scroll the player can reach from the aisle. Keep the map itself out of view.
 rod(paper,[.64,2.76,.57],[2.64,2.76,.57],.164);
 for(const x of [.63,2.65])rod(dark,[x-.01,2.76,.57],[x+.01,2.76,.57],.119);
 rod(teal,[1.51,2.76,.57],[1.76,2.76,.57],.18);
 for(const s of [-1,1])block(teal,1.64+s*.085,2.54,.855,.125,.42,.035).rotation.z=s*.32;
 add(cylinder,brass,1.64,2.71,.841,.123,.067,.123).rotation.x=Math.PI/2;
 add(sphere,teal,1.64,2.71,.88,.054,.054,.021);
 // Old prize cup and rosette.
 const cup=new T.LatheGeometry([[0,0],[.28,0],[.24,.06],[.06,.11],[.05,.22],[.21,.31],[.3,.61],[.32,.7],[.265,.7],[.18,.38],[0,.3]].map(p=>new T.Vector2(...p)),24);
 geometries.push(cup);add(cup,brass,1.58,3.75,.5);
 for(const s of [-1,1])add(hoop,brass,1.58+s*.31,4.23,.5,.145,.172,.16);
 for(const s of [-1,1])block(plum,2.34+s*.09,3.63,.91,.125,.59,.03).rotation.z=s*.25;
 for(let i=0;i<12;i++)add(sphere,plum,2.34+.139*Math.sin(i*.524),3.94+.139*Math.cos(i*.524),.9,.081,.081,.04);
 add(sphere,brass,2.34,3.94,.94,.12,.12,.04);
 // Rolling ladder and brass gallery track.
 rod(brass,[-3,5.34,.95],[3,5.34,.95],.042);
 for(const x of [-2.88,-2.13]){
  rod(wood,[x,.1,2.14],[x,5.47,.92],.064);
  add(hoop,brass,x,5.34,.96,.107,.107,.107).rotation.y=Math.PI/2;
  add(cylinder,brass,x,.11,2.14,.11,.085,.11).rotation.z=Math.PI/2;
 }
 for(let i=1;i<=12;i++)block(brass,-2.505,i*.416,2.164-i*.095,.77,.064,.13);
 for(const x of [-1.55,1.55]){
  add(arch,wood,x,4.78,.825,1.47,.95,1);
  add(arch,brass,x,4.78,.902,1.39,.89,.34);
 }
 // Upholstered chair with fluted back, tucked behind the desk.
 for(const x of [-.34,.44])for(const z of [1.01,1.54])rod(wood,[x,0,z],[x,1.49,z],.063);
 add(sphere,plum,.05,1.51,1.32,.65,.18,.48);
 add(sphere,wood,.05,2.38,.98,.71,1.12,.14);
 add(sphere,brass,.05,2.38,1.035,.675,1.076,.13);
 for(let i=-2;i<=2;i++)add(sphere,plum,.05+i*.231,2.42,1.14,.164,.95-.05*i*i,.13);
 add(torus,brass,.05,3.46,1.15,.15,.15,.18);
 for(const x of [-.52,.62])block(wood,x,1.89,1.35,.104,.11,.72);
 // Carved apron with a winged bee and a geometric inlay.
 block(wood,0,1.16,2.16,3.3,1.88,1.3);
 block(dark,0,1.19,2.825,2.72,1.47,.06);
 block(wood,0,1.19,2.864,2.58,1.34,.046);
 for(const x of [-1.48,1.48]){
  add(cylinder,wood,x,1.15,2.8,.15,1.96,.15);
  for(const y of [.22,.39,1.86,2])add(cylinder,brass,x,y,2.8,.164,.052,.164);
 }
 for(const y of [.24,2,2.19])block(brass,0,y,2.17,3.43,.045,1.52);
 block(wood,0,2.14,2.17,3.59,.22,1.69);
 for(const y of [.53,1.85])block(brass,0,y,2.902,2.55,.023,.027);
 for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
  if(Math.abs(i)<2)continue;
  add(torus,brass,i*.311,1.12+j*.358+Math.abs(i%2)*.177,2.905,.207,.207,.14);
 }
 add(sphere,brass,0,1.04,2.957,.132,.29,.098);
 add(sphere,brass,0,1.33,2.949,.169,.16,.128);
 add(sphere,brass,0,1.54,2.95,.103,.092,.076);
 for(const s of [-1,1])for(const k of [0,1])add(sphere,brass,s*.36,1.45-k*.21,2.946,.31-k*.046,.105,.043).rotation.z=s*(.39-k*.56);
 // Banker’s lamp, letter and quill.
 const glass=material({color:'#185333',emissive:'#52d852',emissiveIntensity:0,roughness:.21});
 const pool=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#ffcd65cc');g.addColorStop(.5,'#ffab3955');g.addColorStop(1,'#ffab3900');
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const poolMat=new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:T.AdditiveBlending});owned.push(poolMat);
 add(plane,poolMat,-.99,2.26,2.18,1.56,1.55,1).rotation.x=-Math.PI/2;
 const shade=new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2);geometries.push(shade);
 for(const [y,r,h] of [[2.29,.28,.077],[2.36,.21,.08],[2.7,.046,.75],[3.03,.093,.12]])add(cylinder,brass,-1.13,y,2.18,r,h,r);
 add(shade,glass,-1.13,3.05,2.18,.48,.34,.34);
 add(sphere,light,-1.13,3.05,2.18,.44,.045,.31);
 add(hoop,brass,-1.13,3.05,2.18,.48,.34,.38).rotation.x=Math.PI/2;
 for(let i=0;i<8;i++){
  const a=i*Math.PI/8;
  const rib=add(arch,brass,-1.13,3.05,2.18,1/Math.hypot(Math.cos(a)/.48,Math.sin(a)/.34),.34,.16);
  rib.rotation.y=a;
 }
 add(sphere,brass,-1.13,3.402,2.18,.075,.055,.075);
 rod(brass,[-.81,3.04,2.18],[-.81,2.71,2.18],.009);add(sphere,brass,-.81,2.7,2.18,.03,.04,.03);
 const letter=texture(256,320,(c,w,h)=>{
  c.fillStyle='#e2c89b';c.fillRect(0,0,w,h);c.strokeStyle='#39211a';c.lineWidth=3;
  for(let j=0;j<9;j++){c.beginPath();c.moveTo(28,46+j*24);for(let i=28;i<(j===8?98:216);i+=3)c.lineTo(i,46+j*24-random()*9);c.stroke()}
 });
 const note=add(plane,material({map:letter}),.08,2.255,2.36,.59,.72,1);
 note.rotation.order='YXZ';note.rotation.x=-Math.PI/2;note.rotation.y=.19;
 add(cylinder,ink,-.44,2.36,2.04,.109,.198,.109);
 add(cylinder,brass,-.44,2.47,2.04,.091,.04,.091);
 rod(brass,[-.44,2.47,2.04],[-.18,3.1,2.04],.011);
 add(sphere,paper,-.24,2.96,2.04,.082,.273,.022).rotation.z=-.395;
 // Bevel seats the existing memory switch.
 add(cylinder,brass,1.05,2.28,2.55,.42,.079,.42);
 const rug=texture(512,384,(c,w,h)=>{
  c.fillStyle='#511c3f';c.fillRect(0,0,w,h);c.strokeStyle='#c09354';
  for(const i of [6,12,28,32,44])c.strokeRect(i,i,w-i*2,h-i*2);
  for(let i=0;i<512;i+=12)for(const y of [20,h-20]){c.save();c.translate(i,y);c.rotate(.785);c.strokeRect(-4,-4,8,8);c.restore()}
  for(let i=0;i<20;i++){c.beginPath();c.ellipse(w/2,h/2,190,76,i*.157,0,Math.PI*2);c.stroke()}
 });
 add(plane,material({map:rug}),0,.025,2.2,5.64,4.13,1).rotation.x=-Math.PI/2;
 for(let i=0;i<9;i++){
  const x=i%2?1.95:-1.92,z=2.8+random()*.48;
  const pile=new T.Group();pile.position.set(x,.12+Math.floor(i/2)*.145,z);pile.rotation.y=random()-.5;worn.add(pile);
  block(paper,0,0,0,.56,.115,.76,pile);
  for(const y of [-.058,.058])block(covers[i%4],0,y,0,.62,.024,.8,pile);
  block(covers[i%4],-.293,0,0,.05,.14,.79,pile);
 }
 const webs=texture(512,512,c=>{
  c.strokeStyle='#eee3d4';c.lineWidth=1.45;
  for(let i=0;i<=12;i++){
   const a=i*Math.PI/24;c.beginPath();c.moveTo(0,0);c.lineTo(510*Math.cos(a),510*Math.sin(a));c.stroke();
   if(i===0)continue;
   for(let r=38;r<500;r+=19+random()*26){
    c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));c.quadraticCurveTo(r*.88*Math.cos(a-.065),r*.94*Math.sin(a-.065),r*Math.cos(a-.131),r*Math.sin(a-.131));c.stroke();
   }
  }
 });
 const lace=new T.MeshBasicMaterial({map:webs,transparent:true,depthWrite:false,side:T.DoubleSide});owned.push(lace);
 for(const [x,y,z,size] of [[-2.15,5.12,1.07,1.75],[.66,4.09,.92,1.24],[-.74,2.64,2.25,.76],[-.98,1.5,3.04,1.19]])add(plane,lace,x,y,z,size,size,1,worn);
 for(let i=0;i<5;i++){
  const x=-.64+random()*.32,y=2.55+random()*.22;
  rod(ink,[-.58,2.28,2.55],[x,y,2.55],.009,fresh);
  for(let j=0;j<6;j++)add(sphere,j===5?brass:paper,x+.042*Math.cos(j*1.257),y+.042*Math.sin(j*1.257),2.55,.032,.032,.03,fresh);
 }
 add(sphere,teal,-.58,2.36,2.55,.105,.153,.105,fresh);
 const shadow=new T.MeshBasicMaterial({map:m.shadow,transparent:true,depthWrite:false,opacity:.78});owned.push(shadow);
 for(const [x,y,z,w,h] of [[0,.031,2.18,5.1,3.64],[-1.13,2.263,2.18,1.05,.88],[1.05,2.263,2.55,1.16,.9],[-.44,2.263,2.04,.62,.52],[1.65,2.596,.56,2.6,.55]]){
  add(plane,shadow,x,y,z,w,h,1).rotation.x=-Math.PI/2;
 }
 const root=instanceBays(source,1),ruin=instanceBays(worn,1),bloom=instanceBays(fresh,1);
 root.add(ruin,bloom);root.position.set(-12.65,landing,4);root.rotation.y=Math.PI/2;root.name='Word Warden study';
 const tones=[wood,brass,plum,teal,...covers].map(mat=>[mat,mat.color.clone()]);
 function set(t){
  for(const [mat,color] of tones)mat.color.copy(color).lerp(new T.Color('#574f55'),(1-t)*.48).multiplyScalar(.58+.42*t);
  poolMat.opacity=t*t;glass.emissiveIntensity=.21*t*t;light.emissiveIntensity=2*t*t;
  brass.roughness=.85-.54*t;lace.opacity=.57*(1-t);
  ruin.visible=t<.75;bloom.visible=t>=.75;
  if(studyLight)studyLight.intensity=7+12*t;
 }
 set(0);
 return {root,set,bookCount,constrain(position){if(position.y>landing && position.x < -8.65 && position.z>1.8 && position.z<6.2)position.x=-8.65;},dispose(){root.traverse(o=>o.isInstancedMesh&&o.dispose());geometries.forEach(g=>g.dispose());owned.forEach(v=>v.dispose());textures.forEach(t=>t.dispose());}};
}
