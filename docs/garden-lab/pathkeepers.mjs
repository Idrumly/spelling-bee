import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {heightAt} from './garden-exploration.mjs';
import {lightFalloff} from './clover-garden.mjs';

// Perfect tests, x, z, direction towards the approach. No separate save or countdown.
export const pathkeepers=[
 [1,5,36.8,2.85],[3,-.8,22,-.84],[5,11,27.4,-2.3],
 [9,-16,15.5,2.15],[15,31,1,-.7],[24,-36,3,.9],
 [36,11.4,-10.5,-.6],[52,26,-27,.8],[72,-26,-23,-.8],[100,0,-37.1,-.28]
];

// Stand off the path near selected colonies, never on a flower's interaction spot.
export const queensBlooms=[
 [2,17.47,20.33,-.15],[4,-25.92,4.56,-1.33],[7,-17.94,-28.62,-2.19],
 [12,30.12,-10.08,.62],[20,11.23,-34.96,-.81]
];

const families=[
 {title:'Pathkeeper',file:'pathkeeper',locations:pathkeepers,height:1.24,centre:.56,offset:.48},
 {title:'Queen’s Bloom',file:'queens-bloom',locations:queensBlooms,height:1.54,centre:1.09,offset:.69,flower:true}
];

export function placePathkeepers(root,wins,wake=()=>{}){
 const loader=new GLTFLoader(new T.LoadingManager()),halo=lightFalloff();
 const lamps=[],groups=[],dummy=new T.Object3D(),forward=new T.Vector3(),toLamp=new T.Vector3();
 let disposed=false,noticed=false,elapsed=0;
 async function build(lit,family){
   const sites=family.locations.filter(([goal])=>(goal<=wins)===lit);
   if(!sites.length)return;
   const name=lit?'restored':'ruined';
   const url=new URL('/spelling-bee/garden-lab/assets/garden/'+family.file+'-'+name+'.glb',import.meta.url);
   const {scene}=await loader.loadAsync(url.href);
   const {geometry,material}=scene.children[0];
   if(disposed){geometry.dispose();material.map.dispose();material.dispose();return;}
   geometry.computeBoundingBox();
   const bounds=geometry.boundingBox;
   const size=(lit?family.height:family.height-.06)/(bounds.max.y-bounds.min.y);
   const batch=new T.InstancedMesh(geometry,material,sites.length);
   batch.name=family.title+' · '+name;batch.raycast=()=>{};
   material.roughness=.93;material.metalness=0;
   const power=new T.InstancedBufferAttribute(new Float32Array(sites.length).fill(1),1);
   if(lit){
     // Illuminate only amber panes, preserving the brass tracery and stone.
     geometry.setAttribute('lampPower',power);
     if(family.flower)material.defines={...material.defines,QUEENS_BLOOM:1};
     material.onBeforeCompile=s=>{
       s.vertexShader='attribute float lampPower; varying vec2 vLamp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp=vec2(position.y,lampPower);');
       s.fragmentShader='varying vec2 vLamp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          float glass = smoothstep(.12,.43,diffuseColor.g)*smoothstep(.16,.48,diffuseColor.r-diffuseColor.b);
          #ifdef QUEENS_BLOOM
            glass *= .54*(1.-smoothstep(.14,.19,abs(vLamp.x-.245)));
          #else
            glass *= 1.-smoothstep(.145,.19,abs(vLamp.x));
          #endif
          totalEmissiveRadiance += glass*vec3(1.22,.35,.013)*vLamp.y;
       `);
     };
   }
   const matrices=[];
   const entries=sites.map(([goal,x,z,yaw],i)=>{
     const y=heightAt(x,z);
     dummy.position.set(x,y-bounds.min.y*size-.05,z);
     dummy.rotation.set(0,yaw,0);dummy.scale.setScalar(size);dummy.updateMatrix();
     matrices.push(dummy.matrix.clone());
     batch.setMatrixAt(i,dummy.matrix);
     if(!lit)return null;
     const glow=new T.Sprite(new T.SpriteMaterial({map:halo,color:'#ffac40',opacity:.47,blending:T.AdditiveBlending,depthWrite:false}));
     glow.raycast=()=>{};glow.scale.setScalar(family.flower?1.64:2.12);glow.position.set(x,y+family.centre,z);
     root.add(glow);
     const lamp={family,glow,x,y,z,goal,power,i,age:goal===wins?0:10};
     lamps.push(lamp);return lamp;
   });
   batch.computeBoundingSphere();
   root.add(batch);groups.push({batch,sites,entries,matrices});
   // Warm the existing surfaces without another light pass or extra meshes.
   if(lit)for(const mesh of root.children){
     if(!['Forgotten honeycomb paving','Moonbloom roots and undergrowth'].includes(mesh.name))continue;
     const {position,color}=mesh.geometry.attributes;
     for(let j=0;j<position.count;j++){
       for(const [,x,z] of sites){
         const d2=(position.getX(j)-x)**2+(position.getZ(j)-z)**2;
         if(d2>=4.84)continue;
         const light=(1-d2/4.84)**3;
         color.setXYZ(j,color.getX(j)*(1+2.9*light),color.getY(j)*(1+.82*light),color.getZ(j)*(1-.42*light));
       }
     }
     color.needsUpdate=true;
   }
   wake();
 }
 // Loading never blocks flight or access to the workshop.
 root.lanternsReady=Promise.all(families.flatMap(family=>[false,true].map(lit=>build(lit,family).catch(e=>console.warn(family.title+' unavailable',e)))));
 root.stopLanterns=()=>{disposed=true;halo.dispose();};
 root.updateLanterns=(camera,dt,motion,notice)=>{
   if(motion)elapsed+=dt;
   const {x,z}=camera.position;
   camera.getWorldDirection(forward);
   for(const {batch,sites,entries,matrices} of groups){
     let n=0;
     sites.forEach(([,px,pz,yaw],i)=>{
       if((px-x)**2+(pz-z)**2>32**2)return;
       batch.setMatrixAt(n,matrices[i]);
       if(entries[i])entries[i].i=n;
       n++;
     });
     batch.count=n;batch.instanceMatrix.needsUpdate=true;
   }
   for(const lamp of lamps){
     const {glow,goal,power,i,family}=lamp;
     const d=Math.hypot(x-lamp.x,z-lamp.z);
     glow.visible=d<32;
     if(!glow.visible)continue;
     glow.position.set(lamp.x,lamp.y+family.centre,lamp.z).addScaledVector(toLamp.copy(camera.position).sub(glow.position).normalize(),family.offset);
     if(notice&&d<7&&lamp.age<5&&forward.dot(toLamp)<-.52){
       if(!noticed){
         noticed=true;
         if(family.flower)notice('Queen’s Bloom is glowing. Can FireBee see the garden waking up?');
         else notice(goal<5?'A Pathkeeper has lit up. Can FireBee see it too?':'Another Pathkeeper shines. FireBee is watching the garden.');
       }
       lamp.age+=motion?dt:6;
     }
     const t=lamp.age;
     const pulse=family.flower&&motion ? .89+.16*Math.sin(elapsed*1.22+goal) : 1;
     const flicker=motion&&d<7&&t>0&&t<1.6 ? .12+.88*Math.cos(t*10)**2 : pulse;
     const signal=motion&&t>2.1&&t<3.8 ? Math.sin((t-2.1)*Math.PI/1.7)**2:0;
     glow.material.color.set('#ffac40').lerp(red,signal);
     glow.material.opacity=.47*flicker+.36*signal;
     if(Math.abs(power.getX(i)-flicker)>.001){power.setX(i,flicker);power.needsUpdate=true;}
   }
 };
}
const red=new T.Color('#ff3008');
