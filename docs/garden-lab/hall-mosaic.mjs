import * as T from 'three';

// Red is the repair threshold, green is the surface of the ash, blue is its edge.
function burial(rand){
 const n=512,data=new Uint8Array(n*n*4),grain=new Float32Array(n*n);
 for(let step=64;step>=1;step/=2){
  const w=n/step+1,grid=Float32Array.from({length:w*w},()=>rand()-.5);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=Math.floor(y/step)*w+Math.floor(x/step),u=x%step/step,v=y%step/step;
   grain[y*n+x]+=((grid[i]*(1-u)+grid[i+1]*u)*(1-v)+(grid[i+w]*(1-u)+grid[i+w+1]*u)*v)*step**.24;
  }
 }
 // Open a few scattered windows onto the field, never the faces or seed.
 const holes=[[-.18,-.51,.13,.07],[.39,-.55,.105,.065],[-.62,.19,.065,.09],[.03,.28,.075,.06],[.48,.48,.11,.09]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,a=(x/256-1)*1.25,b=(1-y/256)*1.25,r=Math.sqrt(a*a+b*b),g=grain[i];
  const angle=Math.atan2(b,a);
  let t=.76-.49*r+.106*g;
  const arc=Math.min(Math.abs(angle+2.22),Math.abs(angle-.01),Math.abs(angle-2.45));
  if(r>.82)t=Math.min(t,Math.max((arc-.26)*1.4,(.9-r)*4)+.074*g);
  const core=((a+.23)/.47)**2+((b+.04)/.32)**2;
  t=Math.max(t,.74+.052*g-.32*Math.max(0,core-.62));
  for(const [cx,cy,rx,ry] of holes)t=Math.min(t,(((a-cx)/rx)**2+((b-cy)/ry)**2-1)*.22+.067*g);
  if(r>.98)t=Math.min(t,.12+.13*g);
  data[4*i]=T.MathUtils.clamp(t*223+21,0,236);
  data[4*i+1]=T.MathUtils.clamp(130+g*22+65*(g-grain[i-1]||0),0,255);
  data[4*i+2]=T.MathUtils.clamp((1.12-r+.053*g)*1400,0,255);
  data[4*i+3]=255;
 }
 const mask=new T.DataTexture(data,n,n);mask.magFilter=T.LinearFilter;mask.minFilter=T.LinearMipmapLinearFilter;
 mask.generateMipmaps=true;mask.needsUpdate=true;return mask;
}

export function firstMemorySeed(stone,repaint){
 let seed=117;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const root=new T.Group();root.position.set(0,.088,3.5);
 const mask=burial(rand),progress={value:0},time={value:-1};
 let loaded=false,disposed=false;
 const art=new T.TextureLoader().load(new URL('./first-memory-seed.png',import.meta.url).href,()=>{
  if(!disposed){loaded=true;floor.visible=true;repaint?.();}
 });
 art.colorSpace=T.SRGBColorSpace;art.anisotropy=4;
 const material=new T.MeshStandardMaterial({map:art,roughness:.58});
 material.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{buried:{value:mask},restored:progress,seconds:time});
  s.fragmentShader='uniform sampler2D buried; uniform float restored, seconds;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    vec2 q=(vMapUv-.5)*2.5;
    vec4 wear=texture2D(buried,vMapUv);
    float r=length(q);
    float clear=smoothstep(wear.r-.05,wear.r+.05,.094+.906*restored);
    vec3 tile=texture2D(map,.5+q*.5).rgb;
    float gold=smoothstep(.15,.62,tile.r-tile.b);
    float dirt=.09+.48*wear.g*wear.g;
    vec3 ash=vec3(.53,.49,.47)*dirt;
    if(r>1.22)discard;
    if(r>.982 && (clear>.52 || wear.b<.5))discard;
    float inlay=clear*(1.-smoothstep(.981,.982,r));
    vec3 faded=mix(vec3(dot(tile,vec3(.3,.6,.1))),tile,.63+.37*restored);
    diffuseColor.rgb=mix(ash,faded*(.61+.39*restored),inlay);
   `).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.96,.52-.23*gold,inlay*restored);')
   .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=.55*gold*inlay*restored;')
   .replace('#include <emissivemap_fragment>',`
    if(seconds>=0.){
     float wave=seconds*.73;
     float path=length(q-vec2(0.,.09));
     float flash=1.-smoothstep(.01,.16,abs(path-wave));
     float seedGlow=1.-smoothstep(.01,.12,path);
     float crystal=1.-smoothstep(.02,.115,length(q-vec2(0.,-.557)));
     float pulse=1.-smoothstep(0.,.65,abs(seconds-3.24));
     float orbit=atan(q.x,q.y+.00001)+3.14159;
     float petals=(1.-smoothstep(.04,.21,abs(r-.76)))*(1.-smoothstep(.0,.54,abs(orbit-(seconds-1.)*3.4)));
     totalEmissiveRadiance+=tile*petals*1.7;
     totalEmissiveRadiance+=vec3(1.,.52,.08)*(gold*flash*1.6+seedGlow*.56)
        +vec3(.03,.65,1.)*crystal*(.18+1.8*pulse);
    }
   `);
 };
 const geo=new T.PlaneGeometry(15.875,15.875),floor=new T.Mesh(geo,material);
 floor.rotation.x=-Math.PI/2;floor.visible=false;root.add(floor);
 const rock=new T.DodecahedronGeometry(1),mat=new T.MeshStandardMaterial({map:stone.map,color:0x847d80,flatShading:true});
 const chips=new T.InstancedMesh(rock,mat,420),pose=new T.Object3D();
 root.add(chips);
 const pieces=Array.from({length:420},(_,i)=>{
  const angle=rand()*6.28,r=Math.sqrt(rand())*7.2;
  const size=i<12?.37+rand()*.54:.035+rand()**3*.24;
  pose.position.set(Math.sin(angle)*r,.012,Math.cos(angle)*r);
  pose.rotation.set(rand()*.13,rand()*6.28,rand()*.09);
  pose.scale.set(size,size*(.14+rand()*.24),size*(.42+rand()*.52));
  pose.updateMatrix();return {matrix:pose.matrix.clone(),until:.06+.46*rand()+.39*(1-r/7.2)};
 }).sort((a,b)=>b.until-a.until);
 pieces.forEach(({matrix},i)=>{chips.setMatrixAt(i,matrix);chips.setColorAt(i,new T.Color().setScalar(.45+.54*rand()))});
 let start=null;
 return {root,floor,set(t){
  progress.value=t;chips.count=pieces.filter(x=>x.until>t).length;chips.visible=chips.count>0;
  start=null;time.value=t===1?4:-1;
 },animate(now){
  if(!loaded||progress.value<1)return false;
  start??=now;time.value=Math.min(4,(now-start)/1000);return time.value<4;
 },dispose(){disposed=true;for(const o of [art,mask,geo,material,chips,rock,mat])o.dispose()}};
}
