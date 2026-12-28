import {inclineFlowerHead} from './plant-bow.mjs';
import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';

// Morph targets are built once. The GPU animates the existing mesh without a rig.
export async function createLumenfrond(){
 const {scene:root}=await new GLTFLoader().loadAsync('/spelling-bee/assets/lumenfrond/lumenfrond.glb?v=1');
 inclineFlowerHead(root);
 const meshes=[],glow={value:0};
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  mesh.castShadow=true;mesh.receiveShadow=true;
  const g=mesh.geometry;g.computeBoundingBox();
  const box=g.boundingBox,h=box.max.y-box.min.y,p=g.attributes.position;
  let cx=0,cz=0,n=0;
  for(let i=0;i<p.count;i++)if((p.getY(i)-box.min.y)/h>.72){cx+=p.getX(i);cz+=p.getZ(i);n++;}
  cx/=n||1;cz/=n||1;
  // GLTF packs positions, normals and UVs in an interleaved buffer. Read
  // decoded XYZ values, never copy its raw array as tightly packed positions.
  const base=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)base.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);
  const targets=[base.slice(),base.slice(),base.slice()];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=(y-box.min.y)/h;
   const bloom=T.MathUtils.smoothstep(u,.64,.9);
   targets[0][i*3]=x+(cx-x)*bloom*.42;
   targets[0][i*3+1]=y-h*bloom*.035;
   targets[0][i*3+2]=z+(cz-z)*bloom*.28;
   const rooted=T.MathUtils.smoothstep(u,.12,1);
   targets[1][i*3]=x+h*.025*rooted*rooted;
   // A slight forward inclination of the bloom, anchored below its throat.
   targets[2][i*3+2]=z+h*.018*bloom;
   targets[2][i*3+1]=y-(z-cz)*.06*bloom;
  }
  g.morphTargetsRelative=false;
  g.morphAttributes.position=targets.map(a=>new T.BufferAttribute(a,3));
  // Matching normals prevent the folded petals retaining their open-pose lighting.
  g.morphAttributes.normal=targets.map(a=>{
   const temp=new T.BufferGeometry();temp.setIndex(g.index.clone());temp.setAttribute('position',new T.BufferAttribute(a,3));temp.computeVertexNormals();
   const normal=temp.attributes.normal.clone();temp.dispose();return normal;
  });
  mesh.updateMorphTargets();mesh.morphTargetInfluences[0]=1;meshes.push(mesh);
  for(const mat of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
   mat.onBeforeCompile=shader=>{
    shader.uniforms.lumenGlow=glow;
    shader.fragmentShader='uniform float lumenGlow;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\nfloat veinMask = smoothstep(0.015, 0.16, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));\ntotalEmissiveRadiance += vec3(0.34,0.68,0.12) * veinMask * lumenGlow;');
   };
   mat.customProgramCacheKey=()=> 'lumenfrond-veins-v1';
  }
 });
 let awake=0,target=0,clock=0;
 function setAwake(value,{immediate=false}={}){target=value?1:0;if(immediate)awake=target;}
 function update(dt,{motion=true,speaking=false,paused=false}={}){
  if(paused)return;
  if(!motion)awake=target;
  else {clock+=Math.min(dt,.06);awake+=Math.sign(target-awake)*Math.min(Math.abs(target-awake),Math.min(dt,.06)/2.4);}
  const ease=awake*awake*(3-2*awake);
  for(const mesh of meshes){
   mesh.morphTargetInfluences[0]=1-ease;
   mesh.morphTargetInfluences[1]=motion?Math.sin(clock*.75)*ease:0;
   mesh.morphTargetInfluences[2]=motion&&speaking?(.5+.5*Math.sin(clock*2.4))*ease:0;
  }
  glow.value=ease*(speaking?(motion?.55+.2*Math.sin(clock*2.1):.6):.13);
 }
 return {root,setAwake,update,get awake(){return awake;}};
}
