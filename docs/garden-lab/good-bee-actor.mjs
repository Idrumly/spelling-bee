import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {disposePlant} from './garden-models.mjs';

// Small insect-specific morph rig; Meshy's humanoid skeleton does not support six limbs.
export function createGoodBee(kind='splling',{height=kind==='clover'?2.8:1.5}={}){
 if(!['splling','clover'].includes(kind))throw new Error('Unknown bee character');
 const root=new T.Group(),body=new T.Group();root.name=kind;root.add(body);
 let disposed=false;const meshes=[];
 const ready=new GLTFLoader().loadAsync('/spelling-bee/assets/good-bees/'+kind+'-v1.glb').then(g=>{
  if(disposed){disposePlant(g.scene);return;}
  const box=new T.Box3().setFromObject(g.scene),center=box.getCenter(new T.Vector3()),s=height/box.getSize(new T.Vector3()).y;
  g.scene.scale.setScalar(s);g.scene.position.set(-center.x*s,-box.min.y*s,-center.z*s);
  g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;meshes.push(o);for(const m of Array.isArray(o.material)?o.material:[o.material]){m.roughness=.85;if(m.map)m.map.anisotropy=2;}});
  body.add(g.scene);root.userData.loaded=true;
 });
 return {root,body,ready,update(time,motion=true,{flying=true,speaking=false}={}){
  for(const mesh of meshes){const w=mesh.morphTargetInfluences;if(!w)continue;
   w[0]=motion&&flying?Math.sin(time*26)*.8:0;w[1]=motion&&flying?Math.sin(time*26+.18)*.8:0;
   w[2]=motion?Math.sin(time*(speaking?3.3:1.3))*(speaking?.8:.18):0;
   w[3]=motion?Math.sin(time*1.7)*.45:0;
  }
  body.rotation.z=motion?Math.sin(time*1.4)*.008:0;
 },dispose(){disposed=true;disposePlant(root);root.removeFromParent();}};
}
