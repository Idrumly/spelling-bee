import {landing} from './grand-galleries.mjs';
import * as T from 'three';
import {instanceBays} from './hall-bay-geometry.mjs';

// One furnished bay. Books, shelves and gilding share geometry and materials.
export function createLibrary(m){
 const source=new T.Group(),owned=[],textures=[];
 let seed=731;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
 const woodMap=texture(256,512,(c,w,h)=>{c.fillStyle='#63402b';c.fillRect(0,0,w,h);for(let i=0;i<1200;i++){const x=random()*w;c.strokeStyle=`rgba(${random()>.5?'230,170,100':'30,13,8'},${random()*.16})`;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+20,170,x-15,350,x+8,h);c.stroke();}});
 const map=texture(1024,512,(c,w,h)=>{c.fillStyle='#d9ba7e';c.fillRect(0,0,w,h);for(let i=0;i<7000;i++){c.fillStyle=`rgba(76,49,22,${random()*.12})`;c.fillRect(random()*w,random()*h,2,2);}c.strokeStyle='#806343';c.lineWidth=3;for(let ring=0;ring<5;ring++){c.beginPath();for(let i=0;i<=100;i++){const a=i/100*Math.PI*2,r=60+ring*26+Math.sin(a*7+ring)*9;const x=410+Math.cos(a)*r*1.6,y=260+Math.sin(a)*r;if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();}c.strokeStyle='#638478';c.lineWidth=7;c.beginPath();c.moveTo(0,400);c.bezierCurveTo(250,100,600,480,1024,160);c.stroke();c.setLineDash([7,9]);c.strokeStyle='#956940';c.lineWidth=3;c.beginPath();c.moveTo(160,300);c.bezierCurveTo(400,60,600,430,860,160);c.stroke();c.setLineDash([]);for(const [x,y] of [[160,300],[540,270],[860,160]]){c.strokeStyle='#573b37';c.beginPath();c.arc(x,y,19,0,Math.PI*2);c.stroke();for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.ellipse(x+Math.cos(a)*12,y+Math.sin(a)*12,10,4,a,0,Math.PI*2);c.stroke();}}c.strokeRect(20,20,w-40,h-40);c.font='24px Georgia';c.fillStyle='#624631';c.fillText('THE GARDENS OF PLANET TEN',38,58);});
 function material(options){const v=new T.MeshStandardMaterial(options);owned.push(v);return v;}
 const wood=material({map:woodMap,roughness:.54}),dark=material({color:'#30251e',roughness:.9}),paper=material({color:'#e6d0a0',roughness:.95}),ink=material({color:'#46665a',roughness:.65});
 const leather=texture(128,256,(c,w,h)=>{c.fillStyle='#d9cbb1';c.fillRect(0,0,w,h);for(let i=0;i<6000;i++){c.fillStyle='rgba(47,31,18,'+(random()*.18)+')';c.fillRect(random()*w,random()*h,1,2);}const edge=c.createLinearGradient(0,0,w,0);edge.addColorStop(0,'#665848');edge.addColorStop(.16,'#dfd4ba');edge.addColorStop(.75,'#eadfc9');edge.addColorStop(1,'#766553');c.globalAlpha=.4;c.fillStyle=edge;c.fillRect(0,0,w,h);});
 const covers=['#5d3d59','#365b50','#855235','#344b62'].map(color=>material({color,map:leather,roughness:.65}));
 const parchment=material({map,roughness:.9}),light=material({color:'#ffe5a0',emissive:'#ffbc50',emissiveIntensity:1.5,roughness:.5});
 const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,12,8),plane=new T.PlaneGeometry(1,1),torus=new T.TorusGeometry(1,.045,6,6);
 const geometries=[box,cylinder,sphere,plane,torus];
 function add(g,mat,x,y,z,sx=1,sy=1,sz=1,parent=source){const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 const block=(mat,x,y,z,sx,sy,sz,parent)=>add(box,mat,x,y,z,sx,sy,sz,parent);
 block(dark,0,3,.01,6.25,5.8,.18);
 for(const x of [-3.1,0,3.1]){block(wood,x,3,.38,.18,6,.72);block(m.gold,x,3,.76,.035,5.9,.035);}
 for(const y of [.22,1.35,2.5,3.65,4.8,6]){block(wood,0,y,.38,6.45,.17,.85);block(m.gold,0,y+.06,.82,6.35,.035,.035);}
 block(wood,0,6.14,.35,6.65,.2,.95);block(m.gold,0,6.27,.38,6.7,.065,1);
 let bookCount=0;
 for(let row=0;row<5;row++)for(const side of [-1,1]){
  let x=side<0?-2.94:.15;
  const end=side<0?-.15:2.94;
  while(x<end-.2){const width=.15+random()*.16,height=.6+random()*.32,z=.48,base=.31+row*1.14;const cover=covers[Math.floor(random()*covers.length)];
   block(cover,x+width/2,base+height/2,z,width,height,.48);
   block(paper,x+width/2,base+height-.025,z,width-.025,.018,.42);
   for(const dy of [.12,height-.12])block(m.gold,x+width/2,base+dy,.726,width*.8,.022,.012);
   block(m.gold,x+width/2,base+height*.56,.727,width*.45,.12,.012);
   x+=width+.045;bookCount++;
  }
 }
 // Hexagonal crest and scroll cubbies above the books.
 for(let i=-2;i<=2;i++){const ring=add(torus,m.gold,i*.8,6.62,.39,.35,.35,.35);ring.rotation.z=Math.PI/6;}
 // Slanted research desk, supported by four substantial carved legs.
 for(const x of [-1.45,1.45])for(const z of [1.65,2.65]){block(wood,x,1.02,z,.19,1.98,.19);block(m.gold,x,.23,z,.23,.07,.23);}
 block(wood,0,1.83,2.15,3.35,.28,1.5);block(m.gold,0,1.97,2.88,3.3,.035,.045);
 const top=new T.Group();top.position.set(0,2.09,2.15);top.rotation.x=.16;source.add(top);
 block(wood,0,0,0,3.55,.16,1.65,top);
 const chart=add(plane,parchment,-.18,.085,0,2.5,1.25,1,top);chart.rotation.x=-Math.PI/2;
 for(const x of [-1.44,1.08]){const roll=add(cylinder,paper,x,.15,0,.08,1.29,.08,top);roll.rotation.x=Math.PI/2;}
 for(let i=0;i<3;i++){block(covers[i],1.18,2.28+i*.13,1.68,.52,.12,.65);block(paper,1.18,2.28+i*.13,2.01,.47,.075,.012);}
 // Inkwell and a stylised quill.
 add(cylinder,ink,-1.4,2.29,2.65,.1,.14,.1);const quill=add(sphere,paper,-1.4,2.57,2.65,.04,.27,.025);quill.rotation.z=-.3;
 for(const x of [-.42,.42])for(const z of [3.18,3.82])block(wood,x,.53,z,.11,1,.11);
 add(cylinder,wood,0,1.07,3.5,.62,.16,.62);add(cylinder,covers[0],0,1.2,3.5,.58,.13,.58);
 // Emissive honey lanterns use no additional lights or real-time shadows.
 for(const x of [-2.8,2.8]){block(wood,x,3.75,1.12,.48,.12,.8);add(cylinder,m.gold,x,3.91,1.35,.24,.13,.24);add(sphere,light,x,4.22,1.35,.22,.32,.22);add(cylinder,m.gold,x,4.55,1.35,.24,.1,.24);for(let i=0;i<6;i++){const a=i*Math.PI/3;block(m.gold,x+Math.cos(a)*.2,4.23,1.35+Math.sin(a)*.2,.025,.64,.025);}}
 const shadowMat=new T.MeshBasicMaterial({map:m.shadow,transparent:true,depthWrite:false});owned.push(shadowMat);
 const shadow=add(plane,shadowMat,0,.045,2.2,5,4,1);shadow.rotation.x=-Math.PI/2;
 const root=instanceBays(source,1);root.position.set(-12.65,landing,4);root.rotation.y=Math.PI/2;root.name='Clover research library';
 return {root,bookCount,constrain(position){if(position.y>landing && position.x < -8.65 && position.z>1.8 && position.z<6.2)position.x=-8.65;},dispose(){root.traverse(o=>o.isInstancedMesh&&o.dispose());geometries.forEach(g=>g.dispose());owned.forEach(v=>v.dispose());textures.forEach(t=>t.dispose());}};
}
