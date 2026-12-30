import {studyDetails} from './study-details.mjs?v=grand-1';
import {studySurfaces,studyLighting} from './study-surfaces.mjs?v=grand-1';
import {landing} from './grand-galleries.mjs?v=grand-1';
import * as T from 'three';
import {instanceBays} from './hall-bay-geometry.mjs';

// One furnished bay. Books, shelves and gilding share geometry and materials.
export function createLibrary(m,studyLight,repaint){
 const source=new T.Group(),owned=[],textures=[];
 let seed=731;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
 const {walnut:woodMap,books,silk,jade,feather}=studySurfaces(texture);
 let disposed=false;
 const carving=new T.TextureLoader().load(new URL('./boldwing-relief.webp',import.meta.url).href,()=>{if(!disposed)repaint?.()});
 carving.colorSpace=T.SRGBColorSpace;carving.anisotropy=4;textures.push(carving);
 function material(options){const v=new T.MeshStandardMaterial(options);owned.push(v);return v;}
 const wood=material({map:woodMap,bumpMap:woodMap,bumpScale:.026,roughness:.44}),dark=material({color:'#30251e',roughness:.9}),paper=material({color:'#e6d0a0',roughness:.95}),ink=material({color:'#46665a',roughness:.65});
 const covers=books.map(map=>material({map,roughness:.64}));
 const light=material({color:'#ffe5a0',emissive:'#ffbc50',emissiveIntensity:1.5,roughness:.5});
 const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,12,8),plane=new T.PlaneGeometry(1,1),torus=new T.TorusGeometry(1,.045,6,6);
 const geometries=[box,cylinder,sphere,plane,torus];
 function add(g,mat,x,y,z,sx=1,sy=1,sz=1,parent=source){const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 const block=(mat,x,y,z,sx,sy,sz,parent)=>add(box,mat,x,y,z,sx,sy,sz,parent);
 const brass=material({color:'#e7ab54',metalness:.71,roughness:.31});
 const plum=material({color:'#722552',map:silk,roughness:.89}),teal=material({color:'#138482'});
 const worn=new T.Group(),fresh=new T.Group();
 block(dark,0,3,.01,6.25,5.8,.18);
 for(const x of [-3.1,0,3.1]){
  for(const dx of [-.07,.07])block(wood,x+dx,3,.79,.045,6,.064);
  for(const y of [1.35,2.5,3.65,4.8]){
   block(wood,x,y,.82,.23,.19,.09);
   add(sphere,brass,x,y,.884,.06,.061,.022);
   for(const side of [-1,1]){
    add(sphere,brass,x+.038*side,y+.22,.84,.018,.094,.019).rotation.z=-.31*side;
   }
  }
 }
 for(const y of [.22,1.35,2.5,3.65,4.8]){
  block(dark,0,y-.08,.796,6.23,.045,.065);
  block(brass,0,y-.049,.82,6.24,.013,.025);
 }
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
   if(bookCount%11===4)book.rotation.z=.13;
   book.position.z=.038*Math.sin(bookCount*7);
   block(paper,0,height-.025,z,width-.025,.018,.42,book);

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
 const {gold,parchment,velvet}=studyDetails({add,material,texture,geometries,silk,wood,brass,plum,teal,dark,rod,block});
 // An old school photograph, still faded after the library is restored.
 const photo=new T.TextureLoader().load(new URL('./study-friends.webp',import.meta.url).href,()=>{if(!disposed)repaint?.()});
 photo.colorSpace=T.SRGBColorSpace;photo.anisotropy=4;textures.push(photo);
 const print=material({map:photo,roughness:.92,emissiveMap:photo,emissive:0xffffff});
 const frame=new T.Group();source.add(frame);
 frame.position.set(.55,4.125,.606);frame.rotation.set(-.135,.25,0,'YXZ');
 block(wood,0,0,0,.778,.778,.067,frame);
 block(brass,0,0,.034,.72,.72,.01,frame);
 block(paper,0,0,.041,.69,.69,.008,frame);
 add(plane,print,0,.009,.047,.634,.634,1,frame);
 for(const side of [-1,1]){
  block(wood,side*.37,0,.043,.042,.778,.035,frame);
  block(wood,0,side*.37,.043,.7,.042,.035,frame);
  for(const y of [-.365,.365])block(brass,side*.365,y,.063,.029,.029,.01,frame).rotation.z=Math.PI/4;
 }
 rod(wood,[.55,4.16,.55],[.49,3.75,.225],.027);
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
 // Carved apron with a winged bee and a geometric inlay.
 block(wood,0,1.16,2.16,3.3,1.88,1.3);
 block(dark,0,1.19,2.825,2.72,1.47,.06);
 block(wood,0,1.19,2.864,2.58,1.34,.046);
 for(const x of [-1.48,1.48]){
  add(cylinder,wood,x,1.15,2.8,.15,1.96,.15);
  for(const y of [.22,.39,1.86,2])add(cylinder,brass,x,y,2.8,.164,.052,.164);
 }
 // Round the slab and its bead mouldings. UVs follow the length of the writing surface.
 const outline=new T.Shape();
 outline.moveTo(-1.63,-.84);outline.lineTo(1.63,-.84);outline.quadraticCurveTo(1.78,-.84,1.78,-.69);
 outline.lineTo(1.78,.69);outline.quadraticCurveTo(1.78,.84,1.63,.84);outline.lineTo(-1.63,.84);
 outline.quadraticCurveTo(-1.78,.84,-1.78,.69);outline.lineTo(-1.78,-.69);outline.quadraticCurveTo(-1.78,-.84,-1.63,-.84);
 const slab=new T.ExtrudeGeometry(outline,{depth:.126,bevelSegments:3,bevelThickness:.037,bevelSize:.042,curveSegments:6});
 slab.rotateX(-Math.PI/2);
 const {uv,position}=slab.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getZ(i)/1.84,.5+position.getX(i)/3.7);
 geometries.push(slab);
 const polish=material({map:woodMap,roughness:.31,bumpMap:woodMap,bumpScale:.008});
 add(slab,polish,0,2.087,2.17);
 for(const y of [.19,1.92,2.02,2.12]){
  const band=y===2.12;
  add(slab,band||y===1.92?brass:wood,0,y,2.17,band?1.006:.96,band?.092:.52,band?1.003:.94);
 }
 for(const x of [-1.48,1.48]){
  for(let i=-3;i<=3;i++){
   const a=i*.39;
   rod(wood,[x+.144*Math.sin(a),.37,2.8+.144*Math.cos(a)],[x+.144*Math.sin(a),1.87,2.8+.144*Math.cos(a)],.022);
  }
  for(const y of [.45,1.81])for(const d of [-1,1]){
   add(sphere,brass,x+d*.055,y,2.961,.025,.119,.022).rotation.z=d*(y>1?1:-1)*.48;
  }
 }
 const relief=material({map:carving,bumpMap:carving,bumpScale:.011,roughness:.55,metalness:.15});
 add(plane,relief,0,1.125,2.896,2.73,1.52,1);
 for(const y of [.35,1.9])block(brass,0,y,2.89,2.74,.018,.032);
 // Banker’s lamp, letter and quill.
 const glass=material({map:jade,emissiveMap:jade,emissive:'#ffffff',emissiveIntensity:0,roughness:.21});
 const pool=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#ffcd65cc');g.addColorStop(.5,'#ffab3955');g.addColorStop(1,'#ffab3900');
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const poolMat=new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:T.AdditiveBlending});owned.push(poolMat);
 add(plane,poolMat,-.99,2.26,2.18,1.56,1.55,1).rotation.x=-Math.PI/2;
 const shade=new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2);geometries.push(shade);
 for(const [y,r,h] of [[2.33,.255,.022],[2.43,.112,.034],[2.51,.072,.052],[2.93,.074,.021],[2.29,.28,.077],[2.36,.21,.08],[2.7,.046,.75],[3.03,.093,.12]])add(cylinder,brass,-1.13,y,2.18,r,h,r);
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
 const letter=texture(768,960,(c,w,h)=>{
  const paper=c.createLinearGradient(0,0,w,h);
  paper.addColorStop(0,'#bc935c');paper.addColorStop(.32,'#f4deb4');paper.addColorStop(.8,'#e7ca94');paper.addColorStop(1,'#ac804f');
  c.fillStyle=paper;c.fillRect(0,0,w,h);
  c.strokeStyle='#89603785';c.lineWidth=3;
  for(const inset of [28,38])c.strokeRect(inset,inset,w-2*inset,h-2*inset);
  c.fillStyle='#4c2c21';c.font='italic 54px Georgia, serif';
  c.rotate(-.018);
  ['Dear Tansy,','I have finally found','a word that will','stump you.','It is…'].forEach((line,i)=>c.fillText(line,76,181+i*103+(i?52:0)));
  c.fillStyle='#402821d0';
  for(const [x,y,r] of [[232,658,9],[251,681,4],[262,670,2],[186,741,2]]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 });
 const note=add(plane,material({map:letter}),.08,2.255,2.36,.59,.72,1);
 note.rotation.order='YXZ';note.rotation.x=-Math.PI/2;note.rotation.y=.19;
 add(cylinder,ink,-.44,2.36,2.04,.109,.198,.109);
 add(cylinder,brass,-.44,2.47,2.04,.091,.04,.091);
 rod(brass,[-.44,2.47,2.04],[-.24,2.96,2.04],.008);
 add(plane,material({map:feather,side:T.DoubleSide,alphaTest:.35}),-.24,2.96,2.04,.19,.6,1).rotation.z=-.395;
 // Bevel seats the existing memory switch.
 add(cylinder,brass,1.05,2.28,2.55,.42,.079,.42);
 const rug=texture(512,384,(c,w,h)=>{
  c.fillStyle='#511c3f';c.fillRect(0,0,w,h);c.strokeStyle='#c09354';
  for(const i of [6,12,28,32,44])c.strokeRect(i,i,w-i*2,h-i*2);
  for(let i=0;i<512;i+=12)for(const y of [20,h-20]){c.save();c.translate(i,y);c.rotate(.785);c.strokeRect(-4,-4,8,8);c.restore()}
  for(let i=0;i<12;i++){
   c.beginPath();c.ellipse(w/2,h/2,139,65,i*Math.PI/12,0,Math.PI*2);c.stroke();
  }
  for(const x of [53,w-53])for(const y of [53,h-53]){
   c.save();c.translate(x,y);c.scale(x<w/2?1:-1,y<h/2?1:-1);
   for(let i=0;i<2;i++){
    c.stroke(new Path2D('M0 0 Q87 72 156 0 Q100 31 53 0 Q40 15 0 0'));
    c.fillStyle='#b67847';
    for(let j=0;j<6;j++){c.beginPath();c.ellipse(30+17*j,16+Math.sin(j*.6)*14,9,3,-.9+j*.33,0,Math.PI*2);c.fill()}
    c.transform(0,1,1,0,0,0);
   }
   c.restore();
  }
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
 for(const [x,y,z,size] of [[-2.15,5.12,1.07,1.75],[.375,4.375,.92,.67],[-.74,2.64,2.25,.76],[-.98,1.5,3.04,1.19]])add(plane,lace,x,y,z,size,size,1,worn);
 for(let i=0;i<5;i++){
  const x=-.64+random()*.32,y=2.55+random()*.22;
  rod(ink,[-.58,2.28,2.55],[x,y,2.55],.009,fresh);
  for(let j=0;j<6;j++)add(sphere,j===5?brass:paper,x+.042*Math.cos(j*1.257),y+.042*Math.sin(j*1.257),2.55,.032,.032,.03,fresh);
 }
 add(sphere,teal,-.58,2.36,2.55,.105,.153,.105,fresh);
 add(cylinder,brass,-.58,2.475,2.55,.078,.039,.078,fresh);
 const contact=texture(128,128,c=>{const g=c.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,"#100407");g.addColorStop(.56,"#120409a0");g.addColorStop(1,"#10040700");c.fillStyle=g;c.fillRect(0,0,128,128)});
 const shadow=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:.78});owned.push(shadow);
 add(plane,shadow,-.58,2.264,2.55,.45,.42,1,fresh).rotation.x=-Math.PI/2;
 for(const [x,y,z,w,h] of [[1.58,3.743,.5,1,.63],[0,.031,2.18,5.1,3.64],[-1.13,2.263,2.18,1.05,.88],[1.05,2.263,2.55,1.16,.9],[-.44,2.263,2.04,.62,.52],[1.77,2.596,.56,2.6,.55]]){
  add(plane,shadow,x,y,z,w,h,1).rotation.x=-Math.PI/2;
 }
 // Raised hexagonal switch insignia follows the existing memory button.
 const seal=texture(256,256,c=>{
  c.translate(128,128);c.fillStyle='#522713';c.strokeStyle='#703913';c.lineWidth=6;
  for(const r of [113,102]){c.beginPath();for(let i=0;i<6;i++)c.lineTo(Math.sin(i*Math.PI/3)*r,Math.cos(i*Math.PI/3)*r);c.closePath();c.stroke()}
  for(const side of [-1,1])for(const k of [0,1]){
   c.beginPath();c.ellipse(side*41,-21+25*k,30-6*k,10,side*(k*.63-.4),0,Math.PI*2);c.stroke();
  }
  for(const [y,r,h] of [[-39,11,9],[-13,18,17],[27,14,24]]){c.beginPath();c.ellipse(0,y,r,h,0,0,Math.PI*2);c.fill()}
 });
 const emblem=new T.MeshBasicMaterial({map:seal,alphaTest:.38});owned.push(emblem);
 function stamp(button){
  const mark=add(plane,emblem,0,.062,0,.56,.56,1,button);
  mark.rotation.x=-Math.PI/2;
 }
 const root=instanceBays(source,1),ruin=instanceBays(worn,1),bloom=instanceBays(fresh,1);
 root.add(ruin,bloom);root.position.set(-12.65,landing,4);root.rotation.y=Math.PI/2;root.name='Word Warden study';
 const age={value:0};studyLighting(owned,age);
 // The old varnish carries patches of pale dust until the desk is restored.
 const film=texture(512,256,(c,w,h)=>{
  for(let i=0;i<380;i++){
   const x=random()*w,y=random()*h;
   const cloud=c.createRadialGradient(x,y,0,x,y,6+random()*46);
   cloud.addColorStop(0,'#c9c5bd38');cloud.addColorStop(1,'#b5aba300');
   c.fillStyle=cloud;c.fillRect(x-54,y-54,108,108);
  }
  for(let i=0;i<7500;i++){
   c.fillStyle=i%2?'#f2dabc66':'#3b221d66';
   c.fillRect(random()*w,random()*h,random()*2.2,1);
  }
 });
 polish.onBeforeCompile=wrapDust(polish.onBeforeCompile);
 function wrapDust(base){
  return shader=>{
   base(shader);shader.uniforms.film={value:film};
   shader.fragmentShader='uniform sampler2D film;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec4 dust=texture2D(film,vMapUv);
    diffuseColor.rgb=mix(diffuseColor.rgb,dust.rgb,dust.a*(1.-studyAge)*.185*smoothstep(.0,.3,vMapUv.x)*smoothstep(.0,.3,1.-vMapUv.x));
   `);
  };
 }
 const tones=[wood,polish,brass,relief,plum,teal,paper,gold,parchment,velvet,...covers].map(mat=>[mat,mat.color.clone()]);
 function set(t){
  print.emissiveIntensity=.035+.09*t;
  age.value=t;glass.color.setScalar(.065+.32*t);glass.roughness=.84-.6*t;
  for(const [mat,color] of tones)mat.color.copy(color).lerp(new T.Color('#574f55'),(1-t)*.48).multiplyScalar(.58+.42*t);
  polish.roughness=.92-.65*t;
  relief.roughness=.91-.48*t;relief.color.multiplyScalar(1.43);
  poolMat.opacity=.48*t*t;glass.emissiveIntensity=.25*t*t;light.emissiveIntensity=3*t*t;
  gold.roughness=.78-.53*t;
  brass.roughness=.85-.45*t;lace.opacity=.57*(1-t);
  ruin.visible=t<.75;bloom.visible=t>=.75;
  if(studyLight){
   studyLight.color.set('#a2bae5').lerp(new T.Color('#ffbc68'),t);
   studyLight.position.set(-8.76,landing+4.34,5.89);
   studyLight.intensity=15+9*t;
  }
 }
 set(0);
 return {surfaces:{woodMap,feather,silk,jade},root,set,stamp,bookCount,constrain(position){if(position.y>landing && position.x < -8.65 && position.z>1.8 && position.z<6.2)position.x=-8.65;},dispose(){disposed=true;root.traverse(o=>o.isInstancedMesh&&o.dispose());geometries.forEach(g=>g.dispose());owned.forEach(v=>v.dispose());textures.forEach(t=>t.dispose());}};
}
