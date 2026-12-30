import {snap,fracture,firstLight,breach,drive} from './sacrifice-timing.mjs?v=grand-1';
import {lastTurn} from './last-turn.mjs?v=grand-1';
import {createDais} from './hall-dais.mjs?v=grand-1';
import * as T from 'three';
import {createHall} from './hall-shell-geometry.mjs?v=grand-1';
import {createLibrary} from './hall-library.mjs?v=grand-1';
import {hallDaylight} from './hall-daylight.mjs?v=grand-1';
import {createHallFinish} from './hall-finish.mjs';
import {forgottenScholars} from './gallery-copybook.mjs?v=grand-1';

// The recordings already include the workshop speed and pitch adjustments.
const lines=[
 ['library','The Word Warden’s Library…',.78,1.9,1.78],
 ['memory','It has indeed been a long time since it was used.',.95,1.5,3.79],
 ['aside','A very long time indeed.',.09,1.7,3.05]
];
function cloverVoice(ctx,notice,music){
 const controller=new AbortController(),{signal}=controller;
 const recordings=Promise.all(lines.map(async ([name])=>{
  if(!ctx)return null;
  try{
   const response=await fetch(new URL('./assets/garden/sounds/reveal-'+name+'.mp3',import.meta.url),{signal});
   if(response.ok)return await ctx.decodeAudioData(await response.arrayBuffer());
  }catch{/* Keep the caption on screen for the original take length. */}
  return null;
 }));
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let source;
 function fade(from,to,ms){
  const start=performance.now();
  function tick(){
   if(signal.aborted)return;
   const u=ease(performance.now()-start,0,ms);
   music(from+(to-from)*u);
   if(u<1)requestAnimationFrame(tick);
  }
  tick();
 }
 return {
  stop(){controller.abort();source?.stop()},
  async play(){
   music(.12);await wait(900);
   const buffers=await Promise.race([recordings,wait(2500)]);
   for(const [i,[,text,volume,pause,duration]] of lines.entries()){
    if(signal.aborted)return;

    notice.textContent='Elder Clover  “'+text+'”';notice.hidden=false;
    const buffer=buffers?.[i];
    if(buffer&&ctx.state==='running'){
     source=ctx.createBufferSource();
     const gain=ctx.createGain();
     source.buffer=buffer;gain.gain.value=volume;
     source.connect(gain).connect(ctx.destination);
     const ended=new Promise(resolve=>{source.onended=resolve});
     source.start();
     await Promise.race([ended,wait(buffer.duration*1000+1000)]);
     source.stop();source.disconnect();gain.disconnect();source=null;
    }else await wait(duration*1000);
    if(i===1)fade(.12,.025,1450);
    await wait(300);notice.hidden=true;
    await wait(pause*1000-300);
   }
   fade(.025,1,4800);
  }
 };
}

const ease=T.MathUtils.smoothstep;
export function revealHall(scene,materials,wall,grit,dais,reduced){
 // Switch rooms only under the opaque cloud. Keep each room's lighting
 // and local camera coordinates independent, including the floor projection.
 const next=new T.Scene();
 next.environment=scene.environment;next.background=new T.Color(0x494760);
 const sun=new T.DirectionalLight(0xffe3b0,2.6),fill=new T.DirectionalLight(0xbdc9ff,.8);
 sun.position.set(0,14,-18);fill.position.set(9,6,-8);
 next.add(sun,fill,new T.HemisphereLight(0xf2e6ff,0x6e5460,1.6));
 const hall=createHall(materials),studyLight=new T.PointLight(0xa2bae5,15,8);
 const library=createLibrary(materials,studyLight),desks=forgottenScholars(next,library.surfaces,materials);
 next.add(hall.mesh,library.root,studyLight);
 const station=createDais(materials);
 station.setProjectionVisible(false);next.add(station.root);
 const light=hallDaylight(next,hall,false),finish=createHallFinish(materials,hall.source);
 next.add(finish.root);finish.set(0);desks.set(0);hall.source.userData.restoreGlass(0);
 hall.bees.set(0);hall.banner.set(0);hall.mosaic.set(0);
 const style=document.createElement('style');
 style.textContent=`
 body.revealing>:not(#scene):not(.reveal-layer){visibility:hidden!important}
 body.revealing #scene{pointer-events:none}
 .reveal-layer{position:fixed;pointer-events:none;z-index:99999}
 .collapse-dust{inset:0;background:radial-gradient(ellipse at 48% 62%,#c6bed0,#746f81 63%,#474255);opacity:0}
 .reveal-words{bottom:max(15%,86px);box-sizing:border-box;left:50%;transform:translateX(-50%);width:min(90%,680px);text-align:center;color:#fff4cb;font:clamp(17px,2vw,24px)/1.4 Georgia;background:#110d1edb;padding:14px;border-radius:10px}
 `;
 const cloud=document.createElement('div'),notice=document.createElement('div');
 cloud.className='reveal-layer collapse-dust';notice.className='reveal-layer reveal-words';
 notice.hidden=true;notice.setAttribute('role','status');
 document.head.append(style);document.body.append(cloud,notice);document.body.classList.add('revealing');
 const chipGeo=new T.DodecahedronGeometry(1),chipMat=new T.MeshStandardMaterial({color:0x766555});
 const chips=new T.InstancedMesh(chipGeo,chipMat,36),pose=new T.Object3D();
 chips.frustumCulled=false;wall.add(chips);
 let seed=803;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const debris=Array.from({length:36},()=>[rand()*5-2.5,rand()*2+.2,rand()*.083+.024]);
 const music=gain=>window.dispatchEvent(new CustomEvent('hall-score',{detail:gain}));
 const failure=reduced?null:lastTurn(dais,grit,wall);
 const voice=cloverVoice(grit.audioContext,notice,music);
 music(0);
 dais.setProjectionVisible(false);
 // Line the far entrance up with the opening while the blocks come down.
 const beyond=new T.Group();beyond.position.z=-44.54;scene.add(beyond);
 beyond.add(hall.mesh,station.root,library.root);beyond.visible=false;
 let cut=false,cue=0;
 function frame(seconds,camera){
  // Preserve the previous Hall camera path after the wall opens.
  const t=seconds-breach+12;
  const motion=drive(seconds);
  failure?.frame(seconds,motion);
  if(!reduced)grit.sacrifice(seconds,motion);
  if(!cut&&t>=16.5){
   cut=true;next.add(hall.mesh,station.root,library.root);scene.remove(beyond);
  }
  beyond.visible=t>=11.9&&!cut;
  const rise=ease(t,17,23),tilt=ease(t,22,28),study=ease(t,28,34);

  chips.visible=t>=12&&t<16;
  if(chips.visible){
   debris.forEach(([x,delay,r],i)=>{
    const u=Math.max(0,t-12-delay*.22);
    pose.position.set(x,Math.max(r,6.57-5*u*u)+.16*Math.abs(Math.sin(u*9))*ease(u,1.15,1.3)*(1-ease(u,1.3,1.86)),-19.4+u*2.4);
    pose.rotation.set(i,u*3,i+u);pose.scale.setScalar(r);pose.updateMatrix();chips.setMatrixAt(i,pose.matrix);
   });chips.instanceMatrix.needsUpdate=true;
  }
  if(!reduced){
   const times=[12,12.34,13.32,14.3];
   if(cue<times.length&&t>=times[cue]){
    if(cue===0)grit.burst();
    else if(cue===1)grit.rumble(3);
    else grit.impact();
    cue++;
   }
  }
  cloud.style.opacity=String(ease(t,13.1,16.15)*(1-ease(t,17,21.7)));
  const push=ease(seconds,firstLight+3,breach-.02),approach=ease(t,12,15.5),shake=.045*ease(t,12,12.12)*(1-ease(t,12.12,13.7));
  cloud.style.background=t<12.5?'radial-gradient(ellipse,#fffef2,#ffe1a0)':'';
  if(t<12.5)cloud.style.opacity=String(.74*ease(t,11.8,12.08)*(1-ease(t,12.08,12.5)));
  if(!cut){
   const look=ease(seconds,.1,fracture)*(1-push);
   const kick=.047*ease(seconds,fracture,fracture+.13)*(1-ease(seconds,fracture+.13,fracture+.65))
    +.022*ease(seconds,snap,snap+.065)*(1-ease(seconds,snap+.065,snap+.38));
   const high=ease(seconds,fracture+.4,firstLight-2)*(1-push);
   camera.position.set(3.26*(1-push)-2.45*high+shake*Math.sin(42*t),3.25+1.35*push+2.05*look+.72*high,-8.45-1.9*push-2.1*approach+.55*look-.85*high);
   camera.rotation.set(-.235+.17*push-.22*look-.21*high+(shake+kick)*Math.cos(36*t),.49*(1-push)-.1*look-.28*high,0,'YXZ');
  }else{
   camera.position.set(-5.27*study,3.8+1.6*rise+7.12*study,22.7-7*rise-4.3*tilt-5.18*study);
   camera.rotation.set(-.15+.32*rise+.65*tilt-1.03*study,1.21*study,0,'YXZ');
   if(!reduced){hall.banner.flutter(t);light.drift(t)}
  }
  camera.fov=Math.min(115,Math.max(62+16*rise-22*study,2*Math.atan((.5+.21*rise-.13*study)/camera.aspect)*180/Math.PI));
  camera.updateProjectionMatrix();
  if(!reduced)music((.12+1.48*ease(t,20,28))*(1-.925*ease(t,28,34))*ease(t,17,20));
  document.body.dataset.reveal=String(Math.floor(seconds));
 }
 return {
  frame,library,get scene(){return cut?next:scene},
  async end(){
   cloud.remove();
   try{await voice.play()}finally{
   document.body.classList.remove('revealing');notice.remove();
   }
  },
  dispose(){
   failure?.dispose();voice.stop();style.remove();cloud.remove();notice.remove();document.body.classList.remove('revealing');
   chipMat.dispose();chipGeo.dispose();chips.dispose();
   station.dispose();desks.dispose();light.dispose();finish.dispose();library.dispose();hall.dispose();
   hall.mesh.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose()});
  }
 };
}
