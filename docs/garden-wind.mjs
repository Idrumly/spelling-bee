import * as T from 'three';
import {heightAt} from './garden-exploration.mjs';
import {gardenRadius} from './garden-layout.mjs';

// Shared advancing wavefront for the fronds and everything riding the breeze.
export const gustGLSL=`
 float windGust(vec2 p,float t){
  float wave=.5+.5*sin(t*1.55-dot(p,vec2(.42,-.21)));
  return wave*wave;
 }
`;

// One atlas, with a curled oak leaf, a cupped petal and two kinds of seed.
function windAtlas(random){
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d');
 function line(x,y,u,v,color,w){
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
 }
 function fill(path,a,b){
  const paint=g.createLinearGradient(48,170,188,82);
  paint.addColorStop(0,a);paint.addColorStop(.56,b);paint.addColorStop(1,a);
  g.fillStyle=paint;g.fill(new Path2D(path));
 }
 fill('M48 199 Q18 156 45 119 L66 126 Q42 87 82 61 L100 78 L119 42 L144 49 L217 21 L205 95 L184 93 L189 126 L148 136 Q178 157 130 179 L118 164 Q107 213 48 199','#773514','#ffb54c');
 line(21,230,201,39,'#703112',6);
 for(let i=0;i<5;i++){
  const x=63+i*25;
  line(x,245-x,x-5,202-x,'#964514',3);line(x,245-x,x+45,243-x,'#91401b',3);
 }
 g.translate(256,0);
 fill('M42 216 Q0 41 100 29 Q134 21 148 57 Q211 14 226 89 Q239 183 42 216','#c82b72','#ffb7cd');
 fill('M42 216 Q167 172 226 89 Q195 214 42 216','#982354','#fc709b');
 for(let i=0;i<2;i++){
  g.setTransform(1,0,0,1,256*i,256);
  const y=i?128:96;
  const glow=g.createRadialGradient(128,y,0,128,y,106);
  glow.addColorStop(0,'#fffde7');glow.addColorStop(.32,'#fff5b961');glow.addColorStop(1,'#ffe69a00');
  g.fillStyle=glow;g.fillRect(0,0,256,256);
  if(!i){
   line(128,y,112,214,'#fff9d4',3);line(112,198,107,233,'#ffbb57',10);
  }
  for(let j=0;j<112;j++){
   const a=i?random()*6.28:Math.PI*(1.04+.92*random()),r=33+random()*77;
   const dx=r*Math.cos(a),dy=r*Math.sin(a)*(i?.87:.59);
   g.strokeStyle=j%4?'#fffff5d0':'#fffbc97a';g.lineWidth=1+random()*2;
   g.beginPath();g.moveTo(128,y);g.quadraticCurveTo(128+dx*.42,y+dy*.58+13,128+dx,y+dy);g.stroke();
  }
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}

export function gardenWind(uniforms,age){
 let state=187;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const positions=[],routes=[],traits=[],index=[];
 // Short hops for litter, longer for petals. Outer seed routes cross the
 // henge while inner routes let players see the seeds leave the flowers.
 for(let i=0;i<1120;i++){
  const a=random()*6.283,dx=Math.cos(a),dz=Math.sin(a);
  const seed=random()<Math.max(0,(age-.68)*2.65);
  const petal=!seed&&random()<Math.min(.8,age*1.32);
  const type=seed?(i%2?2:3):petal?1:0;
  const radius=seed&&i%3===0?gardenRadius-11-random()*7:Math.sqrt(random())*37;
  const length=seed?23:petal?11:7;
  const u=seed?dx:.89,v=seed?dz:-.45;
  const x=dx*radius-(seed?0:u*length*.5),z=dz*radius-(seed?0:v*length*.5);
  const start=heightAt(x,z),end=heightAt(x+u*length,z+v*length);
  const mid=heightAt(x+u*length*.5,z+v*length*.5);
  const phase=random(),size=(seed?.32:petal?.21:.29)*(.57+random()*.7),lift=random();
  const k=i*4;
  for(let j=0;j<4;j++){
   positions.push(x,start,z);
   routes.push(u*length,v*length,end-start,mid-(start+end)*.5);
   traits.push(type,phase,size,lift);
  }
  index.push(k,k+1,k+2,k+2,k+1,k+3);
 }
 const geo=new T.BufferGeometry();
 geo.setIndex(index);
 for(const [key,data,n] of [['position',positions,3],['route',routes,4],['traits',traits,4]])
  geo.setAttribute(key,new T.Float32BufferAttribute(data,n));
 const atlas=windAtlas(random);
 const mat=new T.ShaderMaterial({
  uniforms:{...uniforms,atlas:{value:atlas}},transparent:true,depthWrite:false,
  vertexShader:gustGLSL+`
   attribute vec4 route,traits;
   uniform float time,life,visibility;
   varying vec2 st;
   varying vec4 colorWind;
   void main(){
    float kind=traits.x,phase=traits.y*6.283,lift=traits.w;
    bool seed=kind>1.5;
    float t=fract(traits.y+time*(.7+.6*lift)*(seed?.036:kind>.5?.112:.19));
    vec3 p=position+vec3(route.x,route.z,route.y)*t;
    float gust=windGust(p.xz,time);
    float beat=phase+time*(1.4+lift);
    p.y+=4.*route.w*t*(1.-t);
    p.xz+=normalize(vec2(-route.y,route.x))*(.42*sin(beat*.73)+.31*gust);
    if(seed)p.y+=.65+lift*3.+t*t*5.2+.4*sin(beat)+.35*gust;
    else if(kind>.5)p.y+=.5+2.65*lift+.39*sin(beat)+.62*gust;
    else p.y+=.19+.23*abs(sin(beat*2.))+(gust+.46*life)*(.42+lift);
    vec4 view=viewMatrix*vec4(p,1.);
    float d=-view.z;
    float alpha=smoothstep(0.,.1,t)*(1.-smoothstep(.86,1.,t))*smoothstep(.65,2.,d)*(1.-smoothstep(14.,26.,d));
    vec2 corner=vec2(gl_VertexID%2,(gl_VertexID/2)%2);
    st=(vec2(mod(kind,2.),1.-floor(kind*.5))+.02+.96*corner)*.5;
    vec2 q=corner-.5;
    float roll=seed?.48*sin(beat)+.28*route.x/23.:phase+beat*1.6;
    if(!seed)q.y*=.12+.88*abs(cos(beat*2.3));
    view.xy+=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*q*traits.z;
    vec3 hue=vec3(1.);
    if(kind<.5)hue=mix(vec3(.75,.56,.46),vec3(.42,1.8,.68),smoothstep(.15,.6,life));
    if(kind==1.&&lift<.5)hue=vec3(.63,.91,1.55);
    colorWind=vec4(hue,alpha*visibility);
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform sampler2D atlas;
   varying vec2 st;
   varying vec4 colorWind;
   void main(){
    gl_FragColor=texture2D(atlas,st)*colorWind;
    #include <colorspace_fragment>
   }`
 });
 mat.map=atlas; // scene disposal collects material texture properties
 const wind=new T.Mesh(geo,mat);wind.name='Windborne seeds';wind.frustumCulled=false;
 return wind;
}
