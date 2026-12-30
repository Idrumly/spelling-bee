import * as T from 'three';
import {instanceBays} from './hall-bay-geometry.mjs';
import {landing} from './grand-galleries.mjs?v=grand-1';

function copybook(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
 const g=canvas.getContext('2d');
 for(let page=0;page<2;page++){
  g.save();g.translate(512*page,0);
  const paper=g.createLinearGradient(0,0,512,0);
  const hues=['#cda667','#fff0be','#f1d69d','#9e7649'];
  if(page)hues.reverse();
  hues.forEach((c,i)=>paper.addColorStop([0,.24,.78,1][i],c));
  g.fillStyle=paper;g.fillRect(0,0,512,640);
  g.strokeStyle='#a66d36';g.lineWidth=3;g.strokeRect(32,30,448,580);
  g.strokeRect(39,37,434,566);
  g.fillStyle='#542734';g.textAlign='center';g.font='bold 33px Georgia';
  g.fillText(page?'In my own words':'Spelling practice',256,106);
  for(let j=0;j<5;j++){g.fillStyle='#92653580';g.fillRect(64,202+80*j,384,2)}
  g.fillStyle='#2f344b';g.font='italic 55px Georgia';g.textAlign='left';
  const lines=page?['Courage is','when you']:['courage','courage','coura'];
  lines.forEach((line,i)=>{g.save();g.translate(80,193+80*i);g.rotate(-.025+i*.018);g.fillText(line,0,0);g.restore()});
  if(page){
   g.translate(339,474);g.rotate(-.38);g.strokeStyle='#624131';g.lineWidth=6;
   for(const [x,y,w,h,a] of [[-24,-44,23,41,-.6],[22,-44,21,41,.6],[0,0,57,34,0],[-59,-8,24,24,0]]){
    g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.stroke();
   }
   for(const x of [-18,8,30]){g.beginPath();g.moveTo(x,-28);g.quadraticCurveTo(x+12,2,x,28);g.stroke()}
   g.fillStyle='#493833';g.fillRect(-71,-16,8,8);
  }
  g.restore();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}

export function forgottenScholars(scene,{woodMap,feather,silk,jade},m){
 const box=new T.BoxGeometry(),plane=new T.PlaneGeometry(),post=new T.CylinderGeometry(1,1,1,12);
 const oval=new T.SphereGeometry(1,12,8),shade=new T.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI/2);
 const pages=copybook(),owned=[];
 function finish(color,options={}){
  const mat=new T.MeshStandardMaterial({color,...options});owned.push(mat);return mat;
 }
 const wood=finish(0xffffff,{map:woodMap,roughness:.47}),gold=finish(0xd99d46,{metalness:.55,roughness:.4});
 const velvet=finish(0x75244c,{map:silk}),ink=finish(0x1a1328),paper=finish(0xe4c797);
 const green=finish(0x154544),book=finish(0xffffff,{map:pages}),quill=finish(0xffffff,{map:feather,alphaTest:.33,side:T.DoubleSide});
 const lamps=[0,.9].map(emissiveIntensity=>finish(emissiveIntensity?0xffffff:0x52635e,{map:jade,side:T.DoubleSide,emissive:0xffedac,emissiveMap:jade,emissiveIntensity}));
 const shadow=new T.MeshBasicMaterial({transparent:true,map:m.shadow,depthWrite:false});
 const glow=new T.MeshBasicMaterial({transparent:true,map:m.sunlight,blending:T.AdditiveBlending,depthWrite:false});
 owned.push(shadow,glow);
 const add=(p,g,m,x,y,z,w,h,d=1)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;
 };
 function group(parent,x,y,z,yaw=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=yaw;return g;
 }
 function volume(p,x,y,z,a,i){
  const b=group(p,x,y,z,a),cover=[velvet,green,ink][i%3];
  add(b,box,paper,0,.058,0,.39,.086,.52);
  for(const dy of [.009,.107])add(b,box,cover,0,dy,0,.42,.018,.55);
  add(b,box,cover,-.2,.058,0,.03,.1,.55);
  for(const k of [-1,1]){
   add(b,box,gold,0,.118,k*.222,.35,.004,.009);
   add(b,box,gold,-.2,.058,k*.188,.034,.12,.017);
  }
  add(b,post,gold,0,.118,0,.056,.006,.073);
 }
 function chair(p,upright){
  const c=group(p,upright?.16:.52,upright?0:.427,upright?1.18:1.35,upright?-.12:.34);
  if(!upright)c.rotation.z=-Math.PI/2;
  for(const side of [-1,1]){
   for(const back of [-1,1]){
    const h=back>0?1.54:.55;
    add(c,post,wood,side*.37,h/2,back*.34,.052,h,.052);
    add(c,post,gold,side*.37,.09,back*.34,.056,.047,.056);
   }
   add(c,oval,gold,side*.37,1.56,.34,.065,.092,.065);
  }
  add(c,box,wood,0,.54,0,.84,.11,.8);
  add(c,box,velvet,0,.624,0,.78,.087,.75);
  add(c,box,wood,0,1.29,.34,.74,.46,.093);
  add(c,box,velvet,0,1.29,.34,.62,.36,.103);
  for(const y of [1.08,1.49])add(c,box,gold,0,y,.34,.74,.019,.11);
  add(c,oval,gold,0,1.29,.4,.052,.097,.015);
 }
 function desk(p,lit,tidy,hero){
  add(p,plane,shadow,0,.014,.15,4.6,3.5).rotation.x=-Math.PI/2;
  for(const x of [-1.15,1.15])for(const z of [-.51,.51]){
   add(p,post,wood,x,.56,z,.083,1.12,.083);
   for(const h of [.1,.84])add(p,post,gold,x,h,z,.104,.063,.104);
   add(p,oval,wood,x,.72,z,.127,.127,.127);
  }
  add(p,box,wood,0,.99,0,2.54,.23,1.23);
  add(p,box,gold,0,.91,0,2.56,.019,1.24);
  add(p,box,wood,0,1.15,0,2.88,.14,1.48);
  add(p,box,gold,0,1.145,0,2.89,.023,1.49);
  add(p,box,green,0,1.224,.04,1.42,.008,1.25);
  for(const s of [-1,1])add(p,box,gold,.68*s,1.23,.04,.012,.004,1.21);
  const lamp=group(p,-1,1.22,-.33);
  for(const [y,r,h] of [[.04,.234,.08],[.1,.165,.05],[.51,.031,.81],[.91,.37,.034],[1.22,.044,.12]])add(lamp,post,gold,0,y,0,r,h,r);
  add(lamp,oval,gold,0,.23,0,.098,.148,.098);
  add(lamp,shade,lamps[+lit],0,.92,0,.36,.28,.36);
  if(lit){
   add(lamp,plane,glow,0,.95,.01,1.45,1.45);
   add(lamp,plane,glow,.34,.012,.12,2.42,2).rotation.x=-Math.PI/2;
  }
  chair(p,tidy||!hero);
  for(let i=0;i<3;i++){
   if(tidy||!hero||i===0)volume(p,1,1.22+i*.121,-.34,(i-1)*.12,i);
   else volume(p,-1.8+i*.38,.01,.3+i*.58,i*1.3,i);
  }
  if(!hero){volume(p,0,1.23,0,.22,1);return}
  const open=group(p,-.055,1.232,.13,-.12);
  add(open,box,velvet,0,.018,0,1.09,.034,.715);
  add(open,box,paper,0,.068,0,1.048,.072,.665);
  add(open,plane,book,0,.106,0,1.045,.66).rotation.x=-Math.PI/2;
  add(open,box,velvet,.024,.111,.338,.035,.007,.16);
  add(p,post,ink,.89,1.314,.33,.116,.183,.116);
  add(p,post,gold,.89,1.408,.33,.092,.038,.092);
  add(p,post,ink,.89,1.43,.33,.068,.009,.068);
  add(p,plane,quill,1.065,1.785,.33,.212,.83).rotation.z=-.455;
  if(!tidy){
   for(let i=0;i<9;i++)add(p,oval,ink,.87-.22*Math.sin(i),1.223,.52+.084*Math.cos(4*i),i?.018:.125,.005,i?.014:.08);
   for(let i=0;i<5;i++)add(p,box,paper,Math.cos(i*4)*1.22,.012+i*.003,1.64+.38*Math.sin(i),.41,.004,.54).rotation.y=i;
  }
 }
 let batch;
 function release(){if(batch){scene.remove(batch);batch.children.forEach(o=>o.dispose())}}
 function set(t){
  release();
  const source=new T.Group();
  wood.color.setRGB(.38+.62*t,.34+.66*t,.37+.63*t);
  gold.roughness=.84-.54*t;
  gold.color.setRGB(.24+.51*t,.15+.22*t,.078);
  book.color.setRGB(.63+.37*t,.66+.34*t,.83+.17*t);
  // Keep the last line unfinished even after the desks are put in order.
  desk(group(source,8.91,landing,4,-Math.PI/2),t>=.75,t>=.5,true);
  for(const s of [-1,1])for(const z of [-12,-4]){
   desk(group(source,s*12.26,landing,z,-s*Math.PI/2),t>=(z===-12?.25:1),t>=(s<0?.25:.5),false);
  }
  batch=instanceBays(source,1);scene.add(batch);
 }
 return {set,dispose(){release();[box,plane,post,oval,shade,pages,...owned].forEach(o=>o.dispose())}};
}
