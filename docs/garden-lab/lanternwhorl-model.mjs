import {inclineFlowerHead} from './plant-bow.mjs';
import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {createFlowerAwakening} from './flower-awakening.mjs';
import {prepareLanternMotion} from './lanternwhorl-motion.mjs';
export function createLanternwhorl({awake=true}={}){
 const root=new T.Group(),body=new T.Group(),anchors={},bud=createFlowerAwakening({height:1.85,color:'#3e7363',edge:'#a25b42',count:6,sepals:false,shrink:.88});root.add(body,bud.root);bud.root.position.y=1.55;
 body.visible=false;
 let disposed=false,loaded=false,isAwake=awake,animation;bud.setAwake(awake);
 const positions={sentence:[-.8,1.65,.4],definition:[.65,1.9,.4],show:[-.6,1,.45],human:[.8,1.2,.4],wordHistory:[-.45,.65,.5],partOfSpeech:[.35,.65,.5],hear:[0,2.45,.5],test:[0,.25,.5]};
 for(const [key,pos]of Object.entries(positions)){const a=new T.Object3D();a.position.set(...pos);root.add(a);anchors[key]=a;}
 const ready=new GLTFLoader().loadAsync('/spelling-bee/assets/lanternwhorl/lanternwhorl-botanical.glb?v=2').then(gltf=>{
  if(disposed){release(gltf.scene);return;}
  inclineFlowerHead(gltf.scene);
  const box=new T.Box3().setFromObject(gltf.scene),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),scale=3.3/size.y;
  gltf.scene.scale.setScalar(scale);gltf.scene.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
  animation=prepareLanternMotion(gltf.scene);
  gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});body.add(gltf.scene);body.visible=true;loaded=true;
 });
 function release(tree){const geometries=new Set(),materials=new Set(),textures=new Set();tree.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}
 return {root,body,anchors,ready,state(){},get progress(){return bud.progress;},get moving(){return bud.moving;},setAwake(value){isAwake=value;bud.setAwake(value);},
 update(time,{motion=true,near=false,active='',speaking=false}={}){if(!loaded)return;bud.update(time,{motion,near});const reveal=T.MathUtils.smoothstep(bud.progress,.12,.9);animation.update(time,reveal,{motion,speaking:isAwake&&(speaking||Boolean(active))});},
 dispose(){disposed=true;release(body);bud.dispose();root.clear();}};
}
