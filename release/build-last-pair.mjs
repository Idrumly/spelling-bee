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
 grid(6,m,(s,t)=>{const a=s*tau,pt=path(t),dir=path(t+.001).sub(pt).normalize(),u=v(0,0,1).cross(dir).normalize(),b=dir.clone().cross(u);
 return [pt.addScaledVector(u,r(t)*cos(a)).addScaledVector(b,r(t)*sin(a)),color(base).lerp(color(tip),t)]})
}
function petal(x,y,z,a,len,w,depth,curl,lo,hi,edge,turn=0,tilt=0){
 grid(10,14,(s,t)=>{const u=s*2-1,b=a+turn*t,r=len*t,W=w*Math.pow(sin(PI*t),.68)*(.72+.52*t),side=W*u;
 let pt=v(x+r*sin(b)+side*cos(b),y+r*cos(b)-side*sin(b),z+t*depth+curl*sin(t*PI)+W*(.42*u*u+.07*cos(13*u))+.1*W*sin(20*t)*u);
 if(tilt)pt.sub(v(x,y,z)).applyAxisAngle(v(0,1,0),tilt).add(v(x,y,z));
 return [pt,color(lo).lerp(color(hi),t*.85).lerp(color(edge),Math.max(Math.pow(Math.abs(u),5),.6*Math.pow(t,6),.22*Math.pow(1-Math.abs(u),8)))];
 });
}
const y=2.38;
for(let i=0;i<13;i++){
 const a=i*tau/13;
 tendril(t=>v((.08+.65*t)*sin(a+.4*t),.42*(1-t)**3+.04*sin(9*t)+.08,(.08+.58*t)*cos(a+.4*t)),t=>.083*(1-t)+.009,'#95562c','#ffd392');
}
tendril(t=>v(.08*sin(t*tau),.22+t*(y-.22),0),t=>.142+.046*cos(6*t),'#633233','#67a643',20);
for(let i=0;i<10;i++){
 const a=i*2.4;
 petal(0,.46+.104*i,0, .45+(i%3)*.17,1.13-.034*i,.32,.08,.19,'#153128',hare?'#729f34':'#298479','#c4e58c',1.01+.19*sin(i*3),a)
}
if(hare){
 for(const k of [-1,1]){
 petal(k*.14,y,.01,k*.14,1.5,.33,.06,-.29,'#941851','#ff608a','#ffd69f',k*.24);
 petal(k*.14,y+.08,.08,k*.14,1.32,.18,.06,-.28,'#f45661','#fff0bb','#ffc874',k*.24);
 for(let j=0;j<4;j++)petal(0,y,0,k*(1.03+j*.52),1.13-j*.09,.32,.11,-.2,'#981345','#f65369','#ffbf79',k*.25)
 for(let j=0;j<3;j++){
 const f=t=>v(k*(.28+.67*t),y-.1+t*(.4-j*.24)+.085*sin(t*PI),.32+.15*t);
 tendril(f,t=>.014,'#c57b24','#ffed87');bulb(...f(1).toArray(),.045,.055,.045,'#ff9020','#fffdcf',7)
 }
 }
}else{
 for(let j=0;j<15;j++){const a=tau*j/15;
 petal(0,y,0,a,1.24+.10*cos(5*a),.31,.06,-.22,'#262268','#13acc3','#b8fff8',.36);
 petal(0,y,.1,a+.16,.91,.208,.17,-.07,'#552a8f','#6996ea','#e1f3ff',.38);
 const f=t=>v(.96*t*sin(a+.44*t),y+.96*t*cos(a+.44*t),.23+.16*t);
 tendril(f,t=>.017,'#7b60c4','#a7f9fd');bulb(...f(1).toArray(),.082,.082,.08,'#b87592','#fff6cf',9);
 }
}
bulb(0,y,.28,.54,.49,.32,hare?'#d0502c':'#683386',hare?'#ffed97':'#e7b8ff',28);
for(let i=0;i<24;i++){const a=tau*i/24;bulb(.524*sin(a),y+.48*cos(a),.325,.064,.064,.05,'#b86424','#ffe48a',7)}
for(let k of [-1,1]){
 bulb(k*.21,y+.035,.568,.132,.163,.067,'#59202b','#431130',16);
 bulb(k*.21,y+.035,.598,.108,.142,.062,hare?'#109584':'#ed933b','#141226',16);
 bulb(k*.21,y+.055,.638,.083,.111,.04,'#110a21','#26132b',14);
 bulb(k*.21-.03,y+.106,.682,.038,.043,.015,'#fffdf2');
 bulb(k*.21+.04,y+.009,.676,.016,.016,.009,'#ffefbf',7);
 for(let j=0;j<3;j++)bulb(k*(.28+.041*j),y-.147+.035*(j%2),.544-.016*j,.018,.018,.016,'#fff19a',6);
}
tendril(t=>v((t-.5)*.256,y-.145-.055*sin(t*PI),.583-.01*sin(t*PI)),t=>.016,'#541328','#4c1729');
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
