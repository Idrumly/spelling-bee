import * as T from 'three';

// One point field, with stable world positions even when the camera turns.
export function hallAir(scene,age,clock){
 let seed=42;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const positions=[],phases=[];
 for(let i=0;i<1900;i++){
  const y=rand()*19;
  positions.push(rand()*19-9.5,y,rand()*36-17);
  phases.push(rand()*6.283,rand());
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('phase',new T.Float32BufferAttribute(phases,2));
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{age,clock},
  vertexShader:`attribute vec2 phase;
   uniform float age,clock;
   varying float shine;
   void main(){
    float t=clock*(.36+phase.y*.32)+phase.x;
    vec3 p=position+vec3(.36*sin(t),.49*sin(.8*t)+.18*cos(t),.28*cos(t*.6));
    vec4 eye=modelViewMatrix*vec4(p,1.);
    float d=-eye.z;
    float beam=1.-smoothstep(.6,2.5,abs(mod(p.z+.28*p.y,8.)-4.));
    float twinkle=.5+.5*sin(t*2.2);
    shine=smoothstep(1.,3.,d)*(1.-smoothstep(12.,30.,d))*
      (.16+.79*beam)*(.35+.65*twinkle)*(.83+.55*age);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp((20.+phase.y*19.+age*11.)/max(1.,d),1.5,9.);
   }`,
  fragmentShader:`uniform float age;
   varying float shine;
   void main(){
    vec2 q=gl_PointCoord*2.-1.;
    float r=dot(q,q);
    float a=max(0.,1.-r);
    gl_FragColor=vec4(mix(vec3(.69,.82,1.),vec3(1.,.62,.12),age),shine*a*a);
    #include <colorspace_fragment>
   }`
 });
 const field=new T.Points(geometry,material);scene.add(field);
 return ()=>{scene.remove(field);geometry.dispose();material.dispose()};
}
