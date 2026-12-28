import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';

export const tutorialWeeds=[
 {slug:'puffroot',name:'Puffroot',height:1.25},
 {slug:'squintleaf',name:'Squintleaf',height:1.65},
 {slug:'thistlewick',name:'Thistlewick',height:1.35}
];

export function createTutorialWeed(index){
 const spec=tutorialWeeds[index],root=new T.Group();root.name=spec.name;
 const ready=new GLTFLoader().loadAsync('assets/weeds/'+spec.slug+'.glb?v=1').then(({scene})=>{
  const box=new T.Box3().setFromObject(scene),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  if(!Number.isFinite(size.y)||size.y<=0)throw Error('Invalid '+spec.name+' model.');
  const scale=spec.height/size.y;scene.scale.multiplyScalar(scale);
  scene.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
  scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
  root.add(scene);return root;
 });
 return {root,ready,spec};
}
