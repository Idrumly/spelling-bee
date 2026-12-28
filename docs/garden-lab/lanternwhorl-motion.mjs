import * as T from 'three';

// Animate the bloom only; the generated roots and leaves remain the same plant.
// Read through accessors because GLB vertex buffers can be interleaved.
export function prepareLanternMotion(root){
 const meshes=[],glow={value:0};
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const g=mesh.geometry,p=g.attributes.position;g.computeBoundingBox();
  const box=g.boundingBox,h=box.max.y-box.min.y;
  let cx=0,cz=0,n=0;
  for(let i=0;i<p.count;i++)if((p.getY(i)-box.min.y)/h>.7){cx+=p.getX(i);cz+=p.getZ(i);n++;}
  cx/=n||1;cz/=n||1;
  const base=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)base.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);
  const closed=base.slice(),sway=base.slice(),nod=base.slice();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=(y-box.min.y)/h;
   const bloom=T.MathUtils.smoothstep(u,.50,.64),stem=T.MathUtils.smoothstep(u,.13,1);
   closed[i*3]=x+(cx-x)*bloom*.94;closed[i*3+2]=z+(cz-z)*bloom*.94;
   sway[i*3]=x+h*.012*stem*stem;
   nod[i*3+2]=z+h*.012*bloom;nod[i*3+1]=y-(z-cz)*.035*bloom;
  }
  g.morphTargetsRelative=false;
  g.morphAttributes.position=[closed,sway,nod].map(a=>new T.BufferAttribute(a,3));
  g.morphAttributes.normal=[closed,sway,nod].map(a=>{
   const temp=new T.BufferGeometry();if(g.index)temp.setIndex(g.index.clone());temp.setAttribute('position',new T.BufferAttribute(a,3));temp.computeVertexNormals();const normal=temp.attributes.normal.clone();temp.dispose();return normal;
  });
  mesh.updateMorphTargets();mesh.morphTargetInfluences[0]=1;meshes.push(mesh);
  for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
   mat.onBeforeCompile=shader=>{
    shader.uniforms.lanternGlow=glow;
    shader.fragmentShader='uniform float lanternGlow;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat amberMask = smoothstep(0.08,0.35,diffuseColor.r-diffuseColor.b)*smoothstep(0.03,0.2,diffuseColor.g-diffuseColor.b);\ntotalEmissiveRadiance += vec3(1.0,0.38,0.035)*amberMask*lanternGlow;');
   };mat.customProgramCacheKey=()=> 'lanternwhorl-amber-v2';
  }
 });
 return {update(time,reveal,{motion=true,speaking=false}={}){
  for(const mesh of meshes){mesh.morphTargetInfluences[0]=1-reveal;mesh.morphTargetInfluences[1]=motion?Math.sin(time*.65)*reveal:0;mesh.morphTargetInfluences[2]=motion&&speaking?(.5+.5*Math.sin(time*2))*reveal:0;}
  glow.value=reveal*(speaking?(motion?.45+.12*Math.sin(time*2):.45):.12);
 }};
}
