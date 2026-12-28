import {defaultGardenSpecies,newPlantDetails} from './plant-catalog.mjs';
import * as T from 'three';
import {createFlowerAwakening} from './flower-awakening.mjs';
import {habitats,heightAt} from './garden-exploration.mjs';
import {habitatDesigns} from './habitat-designs.mjs';
import {BLOOM_DISTANCE,shouldBloom,facePlayer,createBloomDeadline} from './flower-presence.mjs?v=bloom5';

// Pods stay in the lightweight world even when the full GLBs are streamed out.
export function createGardenBloom(scene,species=defaultGardenSpecies){
 const deadline=createBloomDeadline(),waiting=new Map();
 const awake=new Set([0]),turns=habitats.map(()=>0),pods=habitats.map((h,i)=>{
  if(!i)return null;
  const d=habitatDesigns[i],detail=newPlantDetails[species[i]],pod=createFlowerAwakening({height:1.05,color:d.color,edge:d.glow,count:6,shrink:.7,...detail});
  pod.root.position.set(h.x,heightAt(h.x,h.z),h.z);scene.add(pod.root);
  pod.setAwake(awake.has(i));pod.update(0,{motion:false});return pod;
 });
 let last=null;
 function progress(i){return i===0?1:pods[i].progress;}
 return {
  progress,
  illustrated:deadline.available,
  visiblePortrait(i){return awake.has(i)&&progress(i)===1;},
  update(time,player,models,{motion=true,active=true,scannerReady=false}={}){
   const dt=last===null?0:Math.min(.05,Math.max(0,time-last));last=time;
   if(!active){waiting.clear();return;}
   habitats.forEach((h,i)=>{
    const distance=Math.hypot(player.x-h.x,player.z-h.z),m=models.get(i),pod=pods[i];
    const eligible=shouldBloom(i,awake.has(i),distance,scannerReady);
    const fallback=deadline.update(i,time,distance,eligible,m?.loaded&&progress(i)===1);
    if(!eligible||distance>BLOOM_DISTANCE)waiting.delete(i);
    else if(waiting.has(i)){
     if(m?.loaded||fallback){waiting.get(i)?.(fallback&&!m?.loaded);waiting.delete(i);}
    }else if(!m?.loaded&&!fallback)waiting.set(i,window.beeMetrics?.timer?.('flower',species[i]));
    if(eligible&&(m?.loaded||fallback)){awake.add(i);pod?.setAwake(true);}
    pod?.update(time,{motion:motion&&!fallback,near:distance<7.5});
    turns[i]=facePlayer(turns[i],player.x-h.x,player.z-h.z,dt,motion);
    if(!m?.loaded)return;
    const growth=T.MathUtils.smoothstep(progress(i),.12,.94);
    m.root.visible=i===0||growth>0;
    m.root.scale.setScalar(1.7*Math.max(.015,growth));
    m.root.rotation.y=turns[i];
    for(const baby of m.nursery||[])baby.visible=growth>.95;
   });
  },
  show(visible,total){pods.forEach((p,i)=>{if(p)p.root.visible=visible&&i<total;});},
  dispose(){pods.forEach(p=>{if(p){scene.remove(p.root);p.dispose();}});}
 };
}
