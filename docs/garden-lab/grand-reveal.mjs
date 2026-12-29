import {lastTurn} from './last-turn.mjs';
import {createDais} from './hall-dais.mjs';
import * as T from 'three';
import {createHall} from './hall-shell-geometry.mjs';
import {createLibrary} from './hall-library.mjs';
import {hallDaylight} from './hall-daylight.mjs';
import {createHallFinish} from './hall-finish.mjs';
import {forgottenScholars} from './gallery-copybook.mjs';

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
 // Split the mortar with progressively longer forks of icy light.
 const cracks=new T.Group();wall.add(cracks);
 const blue=new T.MeshBasicMaterial({color:0xb8edff,toneMapped:false});
 let seed=803;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const [x,y,dx,dy] of [[.67,6.74,-1.6,-6.55],[.27,5.3,2.7,-2.33],[-.24,3.54,-2.74,-1.3],[-.52,2.23,2.8,-2.2],[.35,5.7,-3.24,-1.25]]){
  const path=[];
  for(let i=0;i<=23;i++)path.push(new T.Vector3(x+dx*i/23+(i?rand()-.5:0)*.29,y+dy*i/23,-19.38));
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(path),46,.018,4);
  cracks.add(new T.Mesh(g,blue));
 }
 const chipGeo=new T.DodecahedronGeometry(1),chipMat=new T.MeshStandardMaterial({color:0x766555});
 const chips=new T.InstancedMesh(chipGeo,chipMat,36),pose=new T.Object3D();
 chips.frustumCulled=false;wall.add(chips);
 const debris=Array.from({length:36},()=>[rand()*5-2.5,rand()*2+.2,rand()*.083+.024]);
 const music=gain=>window.dispatchEvent(new CustomEvent('hall-score',{detail:gain}));
 const failure=reduced?null:lastTurn(dais,grit);
 const voice=cloverVoice(grit.audioContext,notice,music);
 music(0);
 if(!reduced)dais.turnTo((dais.state.index+3)%dais.state.count,false,false,3.85);
 // Line the far entrance up with the opening while the blocks come down.
 const beyond=new T.Group();beyond.position.z=-44.54;scene.add(beyond);
 beyond.add(hall.mesh,station.root,library.root);beyond.visible=false;
 let cut=false,cue=0;
 function frame(t,camera){
  failure?.frame(t);
  if(!cut&&t>=16.5){
   cut=true;next.add(hall.mesh,station.root,library.root);scene.remove(beyond);
  }
  beyond.visible=t>=11.9&&!cut;
  const rise=ease(t,17,23),tilt=ease(t,22,28),study=ease(t,28,34);
  const breach=ease(t,7,12);
  cracks.visible=t>=7&&t<12.05;
  cracks.children.forEach(({geometry:g},i)=>g.setDrawRange(0,24*Math.floor(46*ease(t,7+i*.64,11.98))));
  chips.visible=t>=4&&t<8;
  if(chips.visible){
   debris.forEach(([x,delay,r],i)=>{
    const u=Math.max(0,t-4-delay);
    pose.position.set(x,Math.max(r,6.57-5*u*u)+.16*Math.abs(Math.sin(u*9))*ease(u,1.15,1.3)*(1-ease(u,1.3,1.86)),-19.4+u*.42);
    pose.rotation.set(i,u*3,i+u);pose.scale.setScalar(r);pose.updateMatrix();chips.setMatrixAt(i,pose.matrix);
   });chips.instanceMatrix.needsUpdate=true;
  }
  if(!reduced){
   const times=[4,5.25,7.6,12,13.6,15.2];
   if(cue<times.length&&t>=times[cue]){
    if(cue===0)grit.quiet();
    else if(cue===3)grit.rumble(3);
    else if(cue>=4)grit.impact();
    else grit.rumble(1);
    cue++;
   }
  }
  cloud.style.opacity=String(ease(t,13.1,16.15)*(1-ease(t,17,21.7)));
  const push=ease(t,5,8.1),approach=ease(t,7,13),shake=.027*breach*(1-ease(t,13,15));
  if(!cut){
   const look=ease(t,.1,2.7)*(1-push),kick=.055*ease(t,2.65,2.74)*(1-ease(t,2.74,3.18));
   camera.position.set(3.26*(1-push)+shake*Math.sin(42*t),3.25+1.35*push+.05*breach+1.68*look,-8.45-1.9*push-2.1*approach);
   camera.rotation.set(-.235+.23*push-.22*look+(shake+kick)*Math.cos(36*t),.49*(1-push)-.09*look,0,'YXZ');
  }else{
   camera.position.set(-5.27*study,3.8+1.6*rise+7.12*study,22.7-7*rise-4.3*tilt-5.18*study);
   camera.rotation.set(-.15+.32*rise+.65*tilt-1.03*study,1.21*study,0,'YXZ');
   if(!reduced){hall.banner.flutter(t);light.drift(t)}
  }
  camera.fov=Math.min(115,Math.max(62+16*rise-22*study,2*Math.atan((.5+.21*rise-.13*study)/camera.aspect)*180/Math.PI));
  camera.updateProjectionMatrix();
  if(!reduced)music((.12+1.48*ease(t,20,28))*(1-.925*ease(t,28,34))*ease(t,17,20));
  document.body.dataset.reveal=String(Math.floor(t));
 }
 return {
  frame,get scene(){return cut?next:scene},
  async end(){
   cloud.remove();
   try{await voice.play()}finally{
   document.body.classList.remove('revealing');notice.remove();
   }
  },
  dispose(){
   failure?.dispose();voice.stop();style.remove();cloud.remove();notice.remove();document.body.classList.remove('revealing');
   cracks.children.forEach(o=>o.geometry.dispose());blue.dispose();chipMat.dispose();chipGeo.dispose();chips.dispose();
   station.dispose();desks.dispose();light.dispose();finish.dispose();library.dispose();hall.dispose();
   hall.mesh.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose()});
  }
 };
}
