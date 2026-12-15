import * as T from '../docs/vendor/three-0.187.0.mjs';
import fs from 'node:fs';
const {sin,cos,PI}=Math, tau=PI*2, v=(...p)=>new T.Vector3(...p),color=c=>new T.Color(c);
for(const name of ['hareheart','pearltide']){
const hare=name==='hareheart',p=[],c=[],idx=[];
function grid(n,m,fn){
 const start=p.length/3;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
 const [pt,tint]=fn(i/n,j/m);p.push(...pt.toArray());c.push(...tint.toArray());
 if(i<n&&j<m){let k=start+j*(n+1)+i;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
 }
}
function bulb(x,y,z,w,h,d,base,tip=base,n=12){
 grid(n,Math.ceil(n*.67),(s,t)=>{const a=tau*s,b=PI*(t-.5);return [v(x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)),color(base).lerp(color(tip),t*t)]});
}
function tendril(path,r,base,tip,m=10){
 grid(6,m,(s,t)=>{const a=s*tau,pt=path(t),dir=path(Math.min(1,t+.001)).sub(path(Math.max(0,t-.001))).normalize(),u=v(0,0,1).cross(dir).normalize(),b=dir.clone().cross(u);
 return [pt.addScaledVector(u,r(t)*cos(a)).addScaledVector(b,r(t)*sin(a)),color(base).lerp(color(tip),t)]})
}
function petal(x,y,z,a,len,w,depth,curl,lo,hi,edge,turn=0,tilt=0){
 grid(10,14,(s,t)=>{const u=s*2-1,b=a+turn*t,r=len*t,W=w*Math.pow(sin(PI*t),.68)*(.72+.52*t),side=W*u;
 let pt=v(x+r*sin(b)+side*cos(b),y+r*cos(b)-side*sin(b),z+t*depth+curl*sin(t*PI)+W*(.42*u*u+.07*cos(13*u))+.1*W*sin(20*t)*u);
 if(tilt)pt.sub(v(x,y,z)).applyAxisAngle(v(0,1,0),tilt).add(v(x,y,z));
 return [pt,color(lo).lerp(color(hi),t*.85).lerp(color(edge),Math.max(Math.pow(Math.abs(u),5),.6*Math.pow(t,6),.22*Math.pow(1-Math.abs(u),8)))];
 });
}
const y=hare?2.55:2.72;
const curve=points=>{const spline=new T.CatmullRomCurve3(points.map(a=>v(...a)));return t=>spline.getPoint(Math.min(1,Math.max(0,t)))};
const line=(points,r,base,tip,m=16)=>tendril(curve(points),t=>r*(1.01-.97*t)**.76,base,tip,m);
// Ribbed rhizome and tapering feeder roots.
for(let i=0;i<14;i++){
 const a=i*tau/14,reach=.47+.35*cos(i*7.3)**2;
 const root=t=>{const r=.065+reach*t,b=a+.13*sin(t*7+i);return v(r*sin(b),.04+.28*(1-t)**3+.05*sin(t*7+i)**2,r*cos(b))};
 tendril(root,t=>(.096+.025*sin(i))*(1-t)**1.8+.007,'#957032','#d29b58',13);
 const o=root(.43);
 tendril(t=>o.clone().add(v(t*.46*sin(a+.5),-.045*t+.017*sin(t*7),t*.48*cos(a+.5))),t=>.025*(1-t)+.002,'#a47241','#eead6b',9);
}
const stem=t=>v((hare?.11:-.19)*sin(t*tau),.11+t*(y-.11),-.12*sin(t*PI));
tendril(stem,t=>.084+.1*(1-t)**5+.06*t**7,'#887529','#173e37',26);
for(let i=0;i<7;i++){
 const a=i*tau/7;
 tendril(t=>stem(t).add(v(sin(a+t*4),0,cos(a+t*4)).multiplyScalar(.082+.092*(1-t)**5+.058*t**7)),t=>.015,'#b9af40','#4c7761',22);
}
// Basal leaves with fluted margins and a raised midrib.
for(let i=0;i<8;i++){
 const k=i%2?-1:1,a=k*(1.15+.65*sin(i*1.7)),start=stem(.11+i*.034),l=.74+.39*sin(i*3.9)**2;
 const leaf=(u,t)=>{
  const w=.365*sin(PI*t)**.76*u, r=l*t, h=.39*sin(PI*t)+t*(.025+.038*i)+.31*w*w+.08*Math.abs(u)*sin(t*6)+.02*u*sin(17*t);
  return start.clone().add(v(r*sin(a)+w*cos(a),h,r*cos(a)-w*sin(a)));
 };
 grid(12,16,(s,t)=>{const u=2*s-1;return [leaf(u,t),color(hare?'#122c31':'#143833').lerp(color(hare?'#397770':'#679550'),t*.65+.14*sin(21*t-4*Math.abs(u))).lerp(color('#d3b661'),.53*Math.abs(u)**10+.16*Math.max(0,cos(t*41-5*Math.abs(u)))**5)]});
 tendril(t=>leaf(0,t).add(v(0,.01,0)),t=>.016*(1-t)+.003,'#aec359','#f8d47b',16)
}
if(hare){
 // Two pleated bracts rise from the same narrow throat.
 for(const k of [-1,1]){
  grid(64,22,(s,t)=>{
   const a=.086+s*2.16,r=t*(1.46-.48*s+.055*sin(7*s)+.026*cos(53*s)),rib=cos(PI*32*s);
   const x=.048+sin(a)*r*(.74+.23*sin(PI*t)),h=r*cos(a)+.11*t;
   const z=-.37*sin(PI*t)+.065*t+.054*r*rib+.15*sin(7*s+t*3)*t*t;
   return [v(k*x,y+h,z),color('#120e23').lerp(color('#8889c4'),t*t*(.64+.34*rib)).lerp(color('#bccef5'),.93*t**14+.11*t*Math.max(0,rib)**4)];
  });
  for(let i=0;i<5;i++){
   const w=1.35-i*.119,h=.62-i*.12;
   line([[k*.12,y,.02],[k*w*.62,y+h*.62,-.39],[k*w,y+h-.21,-.15],[k*(w+.05),y-.51-i*.1,.12],[k*(w-.28),y-1.16-.12*i,.22],[k*(w-.37),y-1.05-.12*i,.24]],.056-i*.005,'#29132e',i%2?'#956691':'#589b9a',28)
  }
  for(let i=0;i<4;i++){
   const w=.24+.22*i;
   line([[k*.1,y-.05,.19],[k*(.14+i*.051),y-.4,.29],[k*(.17+i*.054),y-1.08+i*.1,.42],[k*w,y-1.55+i*.14,.44],[k*(w+.14),y-1.31+i*.14,.42]],.035,'#43365d','#e0a2a9',20);
  }
 }
 for(let i=-1;i<=1;i++)petal(0,y,.05,i*.13,.83-.24*Math.abs(i),.065,.19,.08,'#4c223a','#cb743d','#ffe392',i*.04)
}else{
 // Spiral tepals taper around their own tips, each edged in opalescent glands.
 for(let j=0;j<7;j++){
  const a=tau*j/7+.07,scale=.92+.095*sin(j*4.6);
  const path=curve([[0,0,0],[-.09,.47,-.13],[.04,.93,.0],[.38,1.24,.09],[.65,1.14,.15],[.66,.93,.2],[.52,.89,.21],[.48,.98,.23]]);
  const ribbon=(u,t)=>{
   const q=path(t),d=path(t+.0005).sub(path(t-.0005));d.z=0;d.normalize();
   const w=.32*(.14+.86*sin(Math.min(1,t*1.48)*PI*.97)**.76)*(1-t**2),side=w*u;
   const x=q.x+d.y*side,h=q.y-d.x*side;
   return v(scale*(x*cos(a)+h*sin(a)),y+scale*(h*cos(a)-x*sin(a)),q.z+.15*sin(PI*t)*u+.1*u*u*sin(PI*t)+.021*cos(11*u)*sin(PI*t)+.07*sin(j*2)*t);
  };
  grid(16,38,(s,t)=>{const u=s*2-1;
   return [ribbon(u,t),color('#260d49').lerp(color('#9d4fbd'),.10+.51*t+.125*sin(15*u+5*t)).lerp(color('#ffe2da'),.96*Math.abs(u)**12+.13*t+.16*cos(19*u+8*t)**10)]});
  for(let i=0;i<13;i++){
   const t=.15+i*.053,r=.038*(1.19-t);
   const o=ribbon(.74,t);o.z+=.009;
   bulb(...o.toArray(),r,r,.017,'#9e65d7','#fff6da',6);
  }
  petal(0,y,.12,a-.25,.62,.20,.24,-.12,'#24103c','#84237f','#ffb0aa',.7)
 }
}
// Eyes sit in the shadow of two folded sepals, with no separate face disc.
const base=hare?'#140f23':'#240b42',light=hare?'#8a6195':'#b05292',edge=hare?'#edab79':'#ffd7ac';
bulb(0,y,.18,.309,.34,.19,base,base,18);
for(const k of [-1,1]){
 if(!hare)continue;
 const X=k*.134;
 bulb(X,y,.364,.096,.09,.048,'#47120b',hare?'#fff38b':'#62fdd9',18);
 bulb(X,y,.385,.076,.077,.042,hare?'#ffaf25':'#54e5d3','#57272a',16);
 bulb(X,y,.409,.047,.062,.026,'#090519','#180d21');
 bulb(X-.018,y+.028,.436,.016,.015,.007,'#fffbdc','#ffffff',8);
 for(const sign of [-1,1]){
  grid(18,12,(s,t)=>{
   const lid=sin(PI*s)**.72;
   const x=.017+.267*s+.057*t*sin(s*PI),h=sign*(lid*(.084+.125*t)+t*.04)-.022*(s-.5)-.03*t;
   const z=.424-.075*s**3-.199*t*t+.046*sin(PI*t)+.009*cos(s*PI*8)*t;
   return [v(k*x,y+h,z),color(base).lerp(color(light),.51*sin(PI*t)+.18*cos(s*18)*t).lerp(color(edge),.68*(1-t)**12)];
  })
 }
}
if(hare)for(let i=-1;i<=1;i++)petal(0,y+.1,.425,PI+.085*i,.44,.042,.056,.029,base,light,edge,.04*i)
if(!hare){
 // A pair of little seed eyes under a twisted, overhanging lip.
 for(const k of [-1,1]){
  // The eye follows the slant of the surrounding petal. Its tips meet at the canthi.
  const x=.134*k,h=y+.19*x;
  function eye(s,t){
   const u=2*s-1,dx=u*k*.089,arc=sin(PI*s);
   return v(x+dx,h+.19*dx+.013*u+arc*(.092*t-.043),.402+.031*arc*(1-(2*t-1)**2)-.009*u);
  }
  grid(32,16,(s,t)=>{
   const r=Math.hypot((s-.48)*.178,(t-.54)*.092);
   const iris=color('#0a0719').lerp(color('#40e3ae'),T.MathUtils.smoothstep(r,.024,.034))
    .lerp(color('#16383b'),T.MathUtils.smoothstep(r,.037,.049))
    .lerp(color('#e3edcc'),T.MathUtils.smoothstep(r,.049,.060));
   return [eye(s,t),iris.multiplyScalar(1-.74*t**3)];
  });
  for(const upper of [0,1])grid(24,5,(s,t)=>{
   const pt=eye(s,upper),arch=sin(PI*s);
   pt.y+=(upper?1:-1)*arch*t*(upper?.036:.021);
   pt.z+=.004*sin(PI*t)-.062*t*t;
   return [pt,color(upper?'#894068':'#a55872').lerp(color('#240b42'),t)];
  });
  const shine=eye(.48-.085*k,.72);
  bulb(shine.x,shine.y,shine.z+.003,.010,.010,.006,'#fffdeb','#ffffff',8);
  tendril(t=>eye(t,1),t=>.003+.009*sin(PI*t)**.6+.004*t,'#2a102d','#160c24',18);
  tendril(t=>eye(t,0),t=>.002+.003*sin(PI*t),'#bd8796','#441d47',16);
  // Tapered filaments grow out of the petal rim.
  for(let j=0;j<3;j++){
   const a=eye(.72+.09*j,1);
   tendril(t=>a.clone().add(v(k*t*(.022+j*.012),.036*t*t+.014*t*k,.017*t)),t=>.007*(1-t)+.0005,'#200e26','#581947',7);
  }
  grid(20,12,(s,t)=>{
   const x=(s-.5)*.76,arch=sin(PI*s);
   return [v(x,y+.19*x+k*(.111*arch+.204*t*arch)+.05*sin(t*PI)*sin(5*s)*arch,.45-.21*(1-arch)-.19*t*t+.045*sin(PI*t)-.012*cos(t*PI*6)),
    color('#320c55').lerp(color('#b263bc'),.42+.26*cos(15*t+6*s)).lerp(color('#ffddaa'),.84*(1-t)**9)]
  })
 }
 for(let i=0;i<3;i++)petal(.02,y-.235,.36,PI+i*.54,.37-.07*i,.09,.04,.014,'#391356','#7d4398','#ffc98d',.9);
}
if(!p.every(Number.isFinite)||!c.every(Number.isFinite))throw Error("Invalid vertex");
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingBox();
const buffers=[],views=[],accessors=[];
for(const [array,type,componentType]of [[new Float32Array(p),'VEC3',5126],[geo.attributes.normal.array,'VEC3',5126],[new Float32Array(c),'VEC3',5126],[new Uint16Array(idx),'SCALAR',5123]]){
 views.push({buffer:0,byteOffset:buffers.reduce((a,b)=>a+b.length,0),byteLength:array.byteLength});buffers.push(Buffer.from(array.buffer));accessors.push({bufferView:views.length-1,componentType,type,count:array.length/(type==='VEC3'?3:1)});
}
if(p.length/3>65535)throw Error('index');
Object.assign(accessors[0],{min:geo.boundingBox.min.toArray(),max:geo.boundingBox.max.toArray()});
const bin=Buffer.concat(buffers),doc={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{name,mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},indices:3,material:0}]}],materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.68}}],buffers:[{byteLength:bin.length}],bufferViews:views,accessors};
const str=JSON.stringify(doc),json=Buffer.from(str.padEnd(Math.ceil(str.length/4)*4)),header=(...a)=>Buffer.from(new Uint32Array(a).buffer);
fs.writeFileSync('docs/assets/plants/'+name+'.glb',Buffer.concat([header(0x46546c67,2,28+json.length+bin.length,json.length,0x4e4f534a),json,header(bin.length,0x004e4942),bin]));console.log(name,idx.length/3,bin.length)
}
