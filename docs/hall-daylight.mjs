import {hallAir} from './hall-air.mjs?v=grand-1';
import * as T from 'three';

// The projected light is evaluated on existing surfaces, so there is no
// second render pass, shadow map or per-window point light.
export function hallDaylight(scene,hall,old){
 const clock={value:0},repair={value:0},owned=new Set();
 scene.environmentIntensity=old?.32:.44;
 scene.fog=new T.FogExp2(old?'#545372':'#5a435d',old?.015:.008);
 for(const l of scene.children){
  if(l.isHemisphereLight){l.intensity=old?1.02:.91;l.color.set('#b7cbff');l.groundColor.set('#72506c')}
  if(l.isDirectionalLight)l.intensity*=old?.68:.65;
 }
 const spill=hall.source.userData.spill;
 const clearAir=old?null:hallAir(scene,repair,clock);
 hall.mesh.traverse(o=>{
  const m=o.material;
  if(!m?.isMeshStandardMaterial||owned.has(m))return;
  owned.add(m);
  const previous=m.onBeforeCompile;
  const priorKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>priorKey+'-daylight-'+old;
  m.onBeforeCompile=function(s,r){
   previous.call(this,s,r);
   s.uniforms.repairLight=repair;
   s.vertexShader='varying vec3 hallP;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 hp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     hp=instanceMatrix*hp;
    #endif
    hallP=(modelMatrix*hp).xyz;`);
   s.fragmentShader='varying vec3 hallP; uniform float repairLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    {
     vec3 p=hallP;
     float floorMask=1.-smoothstep(.08,.26,p.y);
     float station=length((p.xz-vec2(0.,-7.7))*vec2(.76,1.));
     float contact=smoothstep(.58,1.68,station);
     ${old?vestibule:grand}
     outgoingLight*=mix(1.,.28+.72*contact,floorMask);
    }
    #include <opaque_fragment>`);
  };
 });
 const beam=new T.BufferGeometry(),pos=[],uv=[],indices=[];
 function shaft(x,y,z,dx,dz,wx,wz){
  const n=pos.length/3;
  for(const t of [0,1])for(const sign of [-1,1]){
   pos.push(x+dx*t+wx*sign*(1.4-.4*t),t*y,z+dz*t+wz*sign*(1.4-.4*t));
   uv.push(sign,t);
  }
  indices.push(n,n+1,n+2,n+1,n+3,n+2);
 }
 if(old){
  shaft(0,7.25,-8,3,-2.5,1.75,.35);
  shaft(-.94,7.25,-8.6,3,-2.5,.29,.08);
  shaft(.8,7.25,-7.7,3,-2.5,.45,.09);
 }else for(let z=-20;z<=20;z+=8)for(const side of [-1,1]){
  shaft(side*2.3,7.1,z+2,side*8,-2,.18,2.2);
  if((z===4)===(side>0))shaft(side*2.3,7.1,z+1,side*8,-2,.12,.44);
 }
 if(!old){
  // Narrow gaps in the gallery tracery, and moonlight through the high lantern.
  for(const z of [-4,4,12]){
   shaft(-5,14,z+4.9,18.5,-4.9,.56,2.04);
   shaft(-5,14,z+4.25,18.5,-4.9,.09,.25);
   shaft(-5,14,z+5.6,18.5,-4.9,.12,.47);
  }
  for(const [x,z,w] of [[-3,2,2.48],[-4,2,.28],[-1,4,.81],[3,-1,1.5],[2.4,-1,.24]]){
   shaft(x,21,z,3,-6,w,w*.4);
  }
 }
 beam.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 beam.setAttribute('uv',new T.Float32BufferAttribute(uv,2));beam.setIndex(indices);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{lightAge:repair,oldRoom:{value:old}},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform float lightAge; uniform bool oldRoom;
  void main(){
   float a=1.-st.x*st.x;
   if(!oldRoom)a*=.86+.14*cos(15.*st.x);
   a=a*a*smoothstep(0.,.38,st.y)*(1.-smoothstep(.76,1.,st.y))*smoothstep(1.,5.,1./gl_FragCoord.w);
   gl_FragColor=oldRoom?vec4(.64,.8,1.,.16*a):vec4(mix(vec3(.38,.61,1.),vec3(1.,.68,.28),lightAge),a*(.15-.033*lightAge));
   #include <colorspace_fragment>
  }`});
 const rays=new T.Mesh(beam,mat);scene.add(rays);
 return {
  set(t){repair.value=t},
  drift(seconds){
   clock.value=seconds;
   if(spill){
    spill.map.offset.set(.028*Math.sin(seconds*.18),.021*Math.cos(seconds*.13));
    spill.map.rotation=.036*Math.sin(seconds*.12);
    spill.map.center.set(.5,.5);
   }
  },
  dispose(){clearAir?.();scene.remove(rays);beam.dispose();mat.dispose()}
 };
}

const vestibule=`
 float wall=1.-smoothstep(4.3,6.35,abs(p.x));
 float roof=1.-smoothstep(5.1,7.4,p.y);
 float patchLight=1.-smoothstep(.38,1.3,length((p.xz-vec2(.42*p.y,-8.-.33*p.y))*vec2(.37,.28)));
 float lamp=exp(-.49*length(p-vec3(-3.78,1.93,-4.45)));
 float gold=exp(-.52*length(p-vec3(0.,2.,-14.)));
 float line=.37+.13*sin(p.z*3.+p.x)+.09*cos(9.*p.z-7.*p.x);
 float soot=1.-smoothstep(line,line+.64,p.y);
 outgoingLight*=1.-.49*soot*smoothstep(4.6,6.2,abs(p.x));
 outgoingLight*=vec3(.53,.65,.88)*(.57+.43*wall)*(.35+.65*roof);
 outgoingLight+=diffuseColor.rgb*(vec3(1.5,2.,2.9)*patchLight+vec3(2.9,1.33,.32)*(lamp+gold));
 outgoingLight*=1.-floorMask*.78*(1.-smoothstep(.25,1.5,length((p.xz-vec2(-4.5,-4.5))*vec2(.68,1.))));
`;
const grand=`
 float x=abs(p.x);
 float age=repairLight;
 float bay=mod(p.z+.25*x,8.)-4.;
 float windowMask=(1.-smoothstep(1.78,2.62,abs(bay)))*smoothstep(.8,3.,x)*(1.-smoothstep(8.,10.,x));
 float band=mod(x,.99)-.495;
 float cell=mod(bay+.4*floor(x/.99),.8)-.4;
 float rim=max(abs(cell),abs(band)*.86+abs(cell)*.5);
 float honey=1.-.46*smoothstep(.33,.48,rim);
 float stage=1.-smoothstep(2.,7.,length(p.xz-vec2(0.,-16.)));
 float mural=1.-smoothstep(5.9,7.1,length(p.xz-vec2(0.,3.5)));
 float amber=windowMask*floorMask*honey*(1.-.83*mural);
 float cornice=smoothstep(6.4,8.4,p.y);
 outgoingLight*=mix(vec3(.42,.41,.63),vec3(.76,.72,.91),age)*(.98-.24*cornice);
 // Project the gallery piers diagonally across the landings and stair turns.
 float deck=smoothstep(5.4,8.4,p.y)*(1.-smoothstep(10.,13.,p.y));
 float slat=abs(mod(p.z+.27*(p.x-13.5)-.38*p.y+4.,8.)-4.);
 float shade=smoothstep(.28,.88,slat);
 float moon=deck*shade*(1.-smoothstep(8.,13.,x));
 vec3 tint=mix(vec3(.42,.71,1.42),vec3(1.65,.91,.34),age);
 outgoingLight*=1.-deck*.42*(1.-shade);
 outgoingLight+=tint*(diffuseColor.rgb+.053)*moon*(.135+.27*windowMask);
 float shaft=1.-smoothstep(1.,4.8,length((p.xz-vec2(-2.5,2.5))*vec2(1.,.68)));
 outgoingLight+=tint*floorMask*shaft*(diffuseColor.rgb*.46+.028);
 outgoingLight+=diffuseColor.rgb*vec3(1.,.56,.16)*((.31+1.78*age)*amber+(.24+age)*stage);
 outgoingLight+=vec3(1.,.47,.09)*(.04+.18*age)*amber;
`;
