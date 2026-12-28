import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';

function amber(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [r,a] of [[0,1],[.17,.74],[.41,.21],[1,0]])gradient.addColorStop(r,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 return new T.CanvasTexture(canvas);
}

// Dormant at first. A second light answers the first two perfect tests later.
export function scholarsLight(scene,{outside=false,repaint=()=>{}}={}){
 const loader=new GLTFLoader(new T.LoadingManager()),models=new Map();
 const halo=amber(),root=new T.Group();
 root.name='Scholar’s Light';scene.add(root);
 const height=outside?3.55:2.85;
 const stations=[-1,1].map(side=>{
   const anchor=new T.Group();
   anchor.position.set(side*(outside?3.72:3.25),outside?1.1:.025,outside?4.8:14.35);
   anchor.rotation.y=-side*.19;
   root.add(anchor);
   return {anchor,goal:side<0?3:5};
 });
 let disposed=false;
 async function model(lit){
   const name=lit?'restored':'ruined';
   const url=new URL('/spelling-bee/garden-lab/assets/garden/scholar-'+name+'.glb',import.meta.url);
   const {scene:asset}=await loader.loadAsync(url.href);
   const mesh=asset.children[0],{geometry,material}=mesh;
   geometry.computeBoundingBox();
   const {min,max}=geometry.boundingBox;
   const scale=height/(max.y-min.y);
   mesh.scale.setScalar(scale);mesh.position.y=-min.y*scale;
   mesh.raycast=()=>{};material.roughness=.77;material.metalness=.05;
   if(lit){
     // Restrict the amber emission to the pendant and a soft reflection on the pages.
     material.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 scholar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nscholar=position;');
       s.fragmentShader='varying vec3 scholar;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
         #include <emissivemap_fragment>
         float gem = 1.0-smoothstep(.93,1.1,length((scholar.xy-vec2(0.,.28))/vec2(.071,.096)));
         float pages = 1.-smoothstep(.04,.19,length(scholar.xy-vec2(0.,.15)));
         totalEmissiveRadiance += vec3(1.,.32,.036)*(gem*.68 + pages*.42)*diffuseColor.r;
       `);
     };
   }
   return mesh;
 }
 function release(mesh){mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose();}
 async function set(wins){
   await Promise.all(stations.map(async station=>{
     const {anchor,goal}=station,lit=wins>=goal;
     if(station.lit===lit)return;
     station.lit=lit;
     if(!models.has(lit))models.set(lit,model(lit));
     const src=await models.get(lit);
     if(disposed||station.lit!==lit)return;
     anchor.clear();
     const lantern=src.clone();lantern.raycast=()=>{};anchor.add(lantern);
     if(lit){
       if(!station.glow){
         const glow=new T.Sprite(new T.SpriteMaterial({map:halo,color:'#ffad36',opacity:.38,depthWrite:false,blending:T.AdditiveBlending}));
         glow.position.set(0,.78*height,.12*height);glow.scale.setScalar(height*.6);
         glow.raycast=()=>{};station.glow=glow;
       }
       anchor.add(station.glow);
     }
     repaint();
   })).catch(error=>console.warn('Scholar’s Light unavailable',error));
 }
 return {set,dispose(){
   if(disposed)return;
   disposed=true;root.removeFromParent();halo.dispose();
   for(const station of stations)station.glow?.material.dispose();
   for(const asset of models.values())asset.then(release,()=>{});
 }};
}
