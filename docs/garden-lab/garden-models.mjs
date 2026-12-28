import {addFlowerPersonality} from './flower-personality.mjs';
import {applyFlowerColour} from './flower-colour-material.mjs';
import {inclineFlowerHead} from './plant-bow.mjs';
import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {createLumenfrond} from './lumenfrond-model.mjs';
import {createLanternwhorl} from './lanternwhorl-model.mjs';

import {speciesSlugs,speciesNames,normalizeSpecies,newPlantDetails} from './plant-catalog.mjs';
export {speciesSlugs,speciesNames};
export function disposePlant(tree){const gs=new Set(),ms=new Set(),ts=new Set();tree.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){ms.add(m);for(const t of Object.values(m))if(t?.isTexture)ts.add(t);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());tree.clear();}
// Two gentle GPU morphs, anchored at the roots. Never treat interleaved GLB data as XYZ.
export function preparePlantMotion(root,species=2){const meshes=[];root.traverse(mesh=>{
 if(!mesh.isMesh)return;const g=mesh.geometry,p=g.attributes.position;g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y;if(!h)return;
 const sway=new Float32Array(p.count*3),nod=sway.slice();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=(y-b.min.y)/h,w=T.MathUtils.smoothstep(u,.12,1),bloom=T.MathUtils.smoothstep(u,.5,.85);sway.set([x+h*.009*w*w,y,z],i*3);nod.set([x,y-h*.004*bloom,z+h*.009*bloom],i*3);}
 g.morphTargetsRelative=false;g.morphAttributes.position=[sway,nod].map(a=>new T.BufferAttribute(a,3));g.morphAttributes.normal=[sway,nod].map(a=>{const t=new T.BufferGeometry();if(g.index)t.setIndex(g.index.clone());t.setAttribute('position',new T.BufferAttribute(a,3));t.computeVertexNormals();const n=t.attributes.normal.clone();t.dispose();return n;});mesh.updateMorphTargets();mesh.castShadow=mesh.receiveShadow=true;meshes.push(mesh);
 });return {update(time,{motion=true,speaking=false}={}){for(const m of meshes){m.morphTargetInfluences[0]=motion?Math.sin(time*(.55+species*.025)+species)*.8:0;m.morphTargetInfluences[1]=motion&&speaking?(.5+.5*Math.sin(time*2.3)):0;}}};}

export function createGardenPlant(species=0,options={}){const plant=addFlowerPersonality(createPlant(species,options),normalizeSpecies(species));const ready=plant.ready;plant.ready=ready.then(()=>applyFlowerColour(plant.body,options.colour));return plant;}
function createPlant(species=0,{awake=true}={}){
 species=normalizeSpecies(species);if(species===1)return createLanternwhorl({awake});
 const root=new T.Group(),body=new T.Group(),anchors={};root.add(body);let disposed=false,animation,lumen,last=0;
 const positions={sentence:[-.8,1.65,.4],definition:[.65,1.9,.4],show:[-.6,1,.45],human:[.8,1.2,.4],wordHistory:[-.45,.65,.5],partOfSpeech:[.35,.65,.5],hear:[0,2.45,.5],test:[0,.25,.5]};
 for(const [key,pos]of Object.entries(positions)){const a=new T.Object3D();a.position.set(...pos);root.add(a);anchors[key]=a;}
 const ready=(species===0?createLumenfrond().then(m=>{lumen=m;m.setAwake(awake,{immediate:true});return m.root;}):new GLTFLoader().loadAsync('/spelling-bee/assets/plants/'+speciesSlugs[species]+'.glb?v=face-detail-2').then(g=>g.scene)).then(tree=>{
  if(disposed){disposePlant(tree);return;}if(!lumen)inclineFlowerHead(tree,newPlantDetails[species]?.bow??(species>=10?8:20));const box=new T.Box3().setFromObject(tree),center=box.getCenter(new T.Vector3()),scale=(newPlantDetails[species]?.adultHeight||3.3)/box.getSize(new T.Vector3()).y;
  tree.scale.setScalar(scale);tree.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);body.add(tree);if(!lumen)animation=preparePlantMotion(tree,species);
 });
 return {root,body,anchors,ready,state(){},setAwake(value){awake=value;lumen?.setAwake(value);},update(time,options={}){if(lumen)lumen.update(Math.min(Math.max(time-last,0),.06),{...options,speaking:options.speaking||Boolean(options.active)});else animation?.update(time,{...options,speaking:options.speaking||Boolean(options.active)});last=time;},dispose(){disposed=true;disposePlant(root);}};
}
