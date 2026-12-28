import {gardenWind, gustGLSL} from './garden-wind.mjs';
import * as T from 'three';
import {hallRestoration} from './hall-restoration.mjs';
import {heightAt} from './garden-exploration.mjs';

// Broken light through the smoke. Each opening has a few narrow rays and a
// wider penumbra. Keep them fixed in the garden as the bee turns.
const openings=[[-7,15],[6,10],[-15,3],[11,28],[-19,24],[21,15],
 [26,-5],[14,-21],[-3,-25],[-21,-18],[-28,-3],[-9,-10],[3,-3],[2,34]];
export function createGardenAir(scene,wins){
 const {restored}=hallRestoration(wins);
 const root=new T.Group();root.name='Moonbloom air';scene.add(root);
 const time={value:0},uniforms={time,visibility:{value:1},life:{value:restored}};
 scene.fog.color.set('#938696').lerp(new T.Color('#afa1bd'),restored);
 scene.fog.density=.014-.005*restored;
 let seed=573;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pos=[],shape=[],idx=[],dust=[],seeds=[];
 function ribbon(x,z,width,height,strength,phase){
  const first=pos.length/3,y=heightAt(x,z);
  for(let i=0;i<4;i++){
   pos.push(x,y,z);
   shape.push((i%2?1:-1)*width,i<2?0:height,strength,phase);
  }
  idx.push(first,first+1,first+2,first+2,first+1,first+3);
 }
 for(const [x,z] of openings){
  const phase=rand()*6.28;
  ribbon(x,z,3.7,17,.105,phase);
  for(let i=0;i<4;i++){
   const off=rand()*3-1.5;
   ribbon(x+off,z+off*.8,.18+rand()*.87,16+rand()*3,.09+rand()*.11,phase+rand());
  }
  ribbon(x+2,z-1,7+rand()*4,1.4+rand()*1.5,-.26,phase);
  for(let i=0;i<48;i++){
   dust.push(x+rand()*8-4,heightAt(x,z)+rand()*6,z+rand()*8-4);
   seeds.push(rand()*6.28,rand());
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('shape',new T.Float32BufferAttribute(shape,4));
 geometry.setIndex(idx);
 const sheets=new T.Mesh(geometry,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
   attribute vec4 shape;
   uniform float time,life,visibility;
   varying vec2 coord;
   varying vec4 tint;
   void main(){
    bool mist=shape.z<0.;
    float phase=shape.w+time*.31;
    coord=vec2(sign(shape.x),step(.01,shape.y));
    vec3 p=position;
    p+=mist?vec3(1.4*sin(phase),shape.y-.28,0.):vec3(-.5,1.,.333)*shape.y;
    vec4 v=viewMatrix*vec4(p,1.);
    v.x+=shape.x*(mist?1.:1.-.48*coord.y);
    float a=visibility*abs(shape.z)*(.85+.15*sin(phase));
    if(mist)tint=vec4(.48,.47,.6,a*(1.-.55*life));
    else tint=vec4(mix(vec3(.68,.69,.85),vec3(1.,.78,.43),life),a*(.33+.67*life));
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying vec2 coord;
   varying vec4 tint;
   void main(){
    float d=1./gl_FragCoord.w;
    float edge=1.-coord.x*coord.x;
    float fade=smoothstep(2.,7.,d)*(1.-smoothstep(22.,39.,d));
    gl_FragColor=vec4(tint.rgb,tint.a*edge*edge*fade*smoothstep(0.,.19,coord.y)*(1.-smoothstep(.53,1.,coord.y)));
    #include <colorspace_fragment>
   }`
 }));
 sheets.frustumCulled=false;root.add(sheets);
 const grains=new T.BufferGeometry();
 grains.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 grains.setAttribute('seed',new T.Float32BufferAttribute(seeds,2));
 const pollen=new T.Points(grains,new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:gustGLSL+`
   attribute vec2 seed;
   uniform float time,life,visibility;
   varying vec4 tint;
   void main(){
    float phase=seed.x+time*(.39+seed.y*.42);
    vec3 p=position+vec3(.55*sin(phase),.32*sin(phase*1.3),.44*cos(phase));
    p+=vec3(.86,.22,-.43)*windGust(position.xz,time);
    vec4 v=viewMatrix*vec4(p,1.);
    float d=-v.z;
    float a=visibility*smoothstep(1.,3.,d)*(1.-smoothstep(9.,19.,d));
    tint=vec4(mix(vec3(.56,.52,.55),vec3(1.,.82,.29),life),a*(.42+.53*life)*(.7+.3*sin(phase*2.)));
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp((12.+seed.y*24.)/max(1.,d),1.,8.);
   }`,
  fragmentShader:`
   varying vec4 tint;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.14,.5,r)));
    #include <colorspace_fragment>
   }`
 }));
 root.add(pollen,gardenWind(uniforms,restored));
 return {root,update(dt,motion,study=0){
  uniforms.visibility.value=1-study;
  root.visible=study<1;
  if(motion)time.value+=dt;
 }};
}
