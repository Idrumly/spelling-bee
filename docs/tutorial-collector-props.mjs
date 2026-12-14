import {inFirstWord} from './tutorial-first-word-state.mjs';
import {createMemorySeed} from './memory-seed-model.mjs';
import * as T from 'three';
import {runeDefinitions} from './tutorial-runes.mjs';
import {runeTexture} from './tutorial-rune-art.mjs';
import {heightAt} from './garden-exploration.mjs';
import {shedPlace,hasCollector,collectorPowered,collectorAction,shedWalkable} from './tutorial-collector.mjs';
export function collectorProps(getState,onAction,shedOnly=false){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=new T.Group(),shed=new T.Group(),device=new T.Group(),cameraPoint=new T.Vector3();root.add(shed,device);const floorY=Math.max(...[-3,3].flatMap(x=>[-2.2,2.2].map(z=>heightAt(shedPlace.x+x,shedPlace.z+z))))+.08;shed.position.set(shedPlace.x,floorY,shedPlace.z);let player,camera,lastStage=null,pickup=1,flight=null;
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.86,...extra});
 const woodCanvas=document.createElement('canvas');woodCanvas.width=128;woodCanvas.height=256;const ctx=woodCanvas.getContext('2d');ctx.fillStyle='#584030';ctx.fillRect(0,0,128,256);for(let i=0;i<70;i++){ctx.strokeStyle=i%3?'#70513a':'#302d26';ctx.lineWidth=i%4===0?2:1;ctx.beginPath();ctx.moveTo(i*1.9,0);ctx.bezierCurveTo(i*1.9+6,75,i*1.9-5,150,i*1.9,256);ctx.stroke();}const woodMap=new T.CanvasTexture(woodCanvas);woodMap.colorSpace=T.SRGBColorSpace;
 const wood=material('#b4a18a',{map:woodMap,bumpMap:woodMap,bumpScale:.025,emissive:'#674e38',emissiveIntensity:.12}),dark=material('#392c25'),brass=material('#bd9752',{metalness:.65,roughness:.45}),stone=material('#827365'),clay=material('#a77452'),screen=material('#142d2b',{emissive:'#1b5148',emissiveIntensity:0}),socket=material('#303a37');
 const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12),ball=new T.SphereGeometry(1,10,6);
 function mesh(g,m,pos,scale,parent=shed){const o=new T.Mesh(g,m);o.position.set(...pos);o.scale.set(...scale);parent.add(o);return o;}
 // A weathered open-front tool shed, just beyond the entrance arch.
 for(const x of [-3,3])mesh(box,wood,[x,1.9,0],[.22,3.8,4.3]);
 for(let i=0;i<12;i++)mesh(box,wood,[-2.75+i*.5,1.8,2.1],[.47,3.6,.18]);
 for(const x of [-2.85,2.85])mesh(box,dark,[x,1.9,-2],[.24,3.8,.26]);
 mesh(box,wood,[0,3.75,0],[6.5,.22,4.8]).rotation.x=.07;
 mesh(box,dark,[0,3.45,-2],[6.2,.22,.25]);
 mesh(box,stone,[0,-.06,0],[6.1,.12,4.5]);
 // Workbench with clear space for the collector; clutter lives at the sides.
 mesh(box,wood,[0,1.15,.45],[5,.18,1.4]);for(const x of [-2.2,2.2])mesh(box,dark,[x,.55,.45],[.16,1.1,1.1]);
 for(let i=0;i<5;i++){const x=i<3?-2.3:2.2,z=i<3?-.8+i*.48:.3+(i-3)*.65;mesh(cylinder,clay,[x,.22,z],[.35,.44,.35]);mesh(cylinder,dark,[x,.445,z],[.28,.01,.28]);}
 for(let i=0;i<3;i++){const crate=mesh(box,wood,[-1.9+i*.1,.3+i*.48,1.4],[.95,.45,.7]);crate.rotation.y=i*.13;}
 for(let i=0;i<3;i++){const rake=mesh(cylinder,wood,[2.6-i*.22,1.25,1.5],[.04,2.4,.04]);rake.rotation.z=.15;mesh(box,brass,[2.8-i*.22,2.4,1.5],[.6,.06,.08]);}
 // Simple low-cost ivy leaves, shared geometry and material.
 const leaf=material('#5b7651');for(let i=0;i<12;i++){mesh(ball,leaf,[-3.08+Math.sin(i)*.12,.3+i*.27,-1.4],[.16,.25,.06]).rotation.z=Math.sin(i)*.7;}
 function label(text,width,height,parent,pos){const c=document.createElement('canvas');c.width=512;c.height=128;const cx=c.getContext('2d');cx.fillStyle='#352b22';cx.fillRect(0,0,512,128);cx.strokeStyle='#caa766';cx.lineWidth=6;cx.strokeRect(7,7,498,114);cx.fillStyle='#efdaae';cx.textAlign='center';cx.textBaseline='middle';cx.font='bold 36px Georgia';cx.fillText(text,256,64);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const sign=mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}),pos,[1,1,1],parent);sign.rotation.y=Math.PI;return sign;}
 label('CLOVER’S SHED',2.8,.7,shed,[0,3.3,-2.15]);
 if(shedOnly)return shed;
 const shape=new T.Shape();shape.moveTo(-.6,-.625);shape.lineTo(.6,-.625);shape.quadraticCurveTo(.75,-.625,.75,-.47);shape.lineTo(.75,.45);shape.quadraticCurveTo(.75,.68,.48,.68);shape.lineTo(-.48,.68);shape.quadraticCurveTo(-.75,.68,-.75,.45);shape.lineTo(-.75,-.47);shape.quadraticCurveTo(-.75,-.625,-.6,-.625);mesh(new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2,steps:1,curveSegments:6}),brass,[0,0,-.12],[1,1,1],device);
 for(const x of [-.65,.65])for(const y of [-.52,.53])mesh(ball,brass,[x,y,-.24],[.035,.035,.025],device);mesh(box,wood,[0,0,-.15],[1.4,1.15,.12],device);mesh(box,screen,[.18,.05,-.22],[.9,.72,.05],device);
 const runeButtons=runeDefinitions.map((r,i)=>{const b=mesh(new T.CylinderGeometry(.11,.11,.08,6),socket,[-.55,.45-i*.18,-.24],[1,1,1],device);b.rotation.x=Math.PI/2;b.userData.rune=r.id;return b;});
 const runeIcons=runeDefinitions.map((r,i)=>{const icon=mesh(new T.PlaneGeometry(.16,.16),new T.MeshBasicMaterial({map:runeTexture(r.glyph),color:'#f6db91',transparent:true,depthWrite:false,toneMapped:false}),[-.55,.45-i*.18,-.295],[1,1,1],device);icon.rotation.y=Math.PI;icon.visible=false;return icon;});
 const seed=createMemorySeed('hive');seed.position.set(.18,.05,-.45);seed.scale.setScalar(.95);seed.visible=false;device.add(seed);
 label('SEED COLLECTOR',1.16,.27,device,[0,-.46,-.25]);
 const power=mesh(cylinder,brass,[.58,.44,-.27],[.10,.09,.10],device);power.rotation.x=Math.PI/2;
 // The battery pair travels with the collector, not a second inventory puzzle.
 const batteries=new T.Group();shed.add(batteries);for(const x of [-.2,.2]){mesh(cylinder,brass,[x,1.37,-.35],[.10,.28,.10],batteries);mesh(cylinder,dark,[x,1.38,-.35],[.104,.06,.104],batteries);mesh(ball,material('#c7d8c6'),[x+.1,1.45,-.35],[.14,.05,.09],batteries);}
 const benchPosition=new T.Vector3(shedPlace.x,floorY+1.85,shedPlace.z+.2);device.position.copy(benchPosition);
 function target(ray){if(!player)return null;const state=getState(),stage=state.stage;if(inFirstWord(stage)){
  if(stage==='opening-complete'||flight)return null;
  if(state.firstWord?.phase==='collect'&&ray.intersectObject(seed,true).length)return {label:'Take seed to my pouch',action:'seed'};
  if(state.firstWord?.phase!=='clues')return null;
  const hit=ray.intersectObjects(runeButtons,true)[0];if(hit)return {label:'Touch rune',action:'rune:'+hit.object.userData.rune};return null;
 }const action=stage==='shed-search'?'take':stage==='power-collector'?'power':null;if(!action||!collectorAction(stage,action,player))return null;const hits=ray.intersectObject(device,true);if(!hits.length)return null;const wallHit=ray.intersectObject(shed,true)[0];if(!hasCollector(stage)&&wallHit&&wallHit.distance<hits[0].distance)return null;return {label:action==='take'?'Take Seed Collector':'Switch on Seed Collector',action};}
 return {seedTarget:{getBoundingClientRect(){device.updateMatrixWorld(true);const v=seed.getWorldPosition(new T.Vector3()).project(camera);return {left:(v.x+1)*innerWidth/2-20,top:(1-v.y)*innerHeight/2-20,width:40,height:40};}},async collect(){if(reduced.matches)return;return new Promise(resolve=>{flight={time:0,resolve};});},cancelFlight(){flight?.resolve(false);flight=null;},mount(scene){scene.add(root);},canMove:shedWalkable,target,use(ray,{centerAction=false}={}){if(centerAction&&player&&collectorAction(getState().stage,'power',player)){onAction('power');return true;}const t=target(ray);if(!t)return false;onAction(t.action);return true;},update(context){player=context.player;camera=context.camera;const stage=getState().stage,held=hasCollector(stage);if(stage!==lastStage){if(lastStage!==null&&held&&!hasCollector(lastStage))pickup=0;lastStage=stage;}batteries.visible=!held;screen.emissiveIntensity=collectorPowered(stage)?.75:0;const lesson=getState().firstWord,inLesson=inFirstWord(stage),lessonControls=inLesson&&['clues','collect'].includes(lesson?.phase);runeIcons.forEach((icon,i)=>{icon.visible=!!getState().runes?.includes(runeDefinitions[i].id);icon.material.color.set(inLesson&&lesson?.study?.listened.includes(runeDefinitions[i].id)?'#69786c':inLesson?'#b8ffb2':'#f6db91');});
 const n=lesson?.study?.listened.filter(k=>k!=='show').length||0;seed.visible=inLesson&&n>0&&!lesson?.owned;seed.userData.setProgress(n/5);seed.rotation.y=reduced.matches?0:context.time*.5;
 if(flight){flight.time+=context.dt;const t=Math.min(1,flight.time/.9);seed.position.set(.18+t*.85,.05-t*1.6,-.45);seed.scale.setScalar(.95*(1-t*.85));if(t===1){const done=flight.resolve;flight=null;done(true);}}else{seed.position.set(.18,.05,-.45);seed.scale.setScalar(.95);}
 if(held){pickup=Math.min(1,pickup+context.dt*2);const portrait=camera.aspect<.8,walkingRunes=['runes-next','runes-return'].includes(stage);cameraPoint.set(portrait?(lessonControls?0:walkingRunes?.27:.18):.95,portrait?(lessonControls?-.46:walkingRunes?-.63:-.2):-.65,-1.85).applyQuaternion(camera.quaternion).add(camera.position);device.position.lerpVectors(benchPosition,cameraPoint,reduced.matches?1:pickup);device.quaternion.copy(camera.quaternion);device.rotateY(Math.PI);device.scale.setScalar(portrait?(lessonControls?.50:walkingRunes?.26:.34):.65);}else{device.position.copy(benchPosition);device.rotation.set(0,0,0);device.scale.setScalar(1);}
 if(inLesson){device.updateMatrixWorld(true);for(const [i,button]of runeButtons.entries()){const v=button.getWorldPosition(new T.Vector3()).project(camera),el=document.querySelector('[data-first-rune="'+runeDefinitions[i].id+'"]');if(el){el.style.left=(v.x+1)*innerWidth/2+'px';el.style.top=(1-v.y)*innerHeight/2+'px';el.hidden=!lessonControls||lesson?.phase!=='clues';}}const v=seed.getWorldPosition(new T.Vector3()).project(camera),el=document.getElementById('first-seed-touch');if(el){el.style.left=(v.x+1)*innerWidth/2+'px';el.style.top=(1-v.y)*innerHeight/2+'px';el.hidden=lesson?.phase!=='collect'||!!flight;}}
 document.body.dataset.collector=held?(collectorPowered(stage)?'powered':'carried'):'shelf';
 }};
}
