import {colouredFlowerImage} from './flower-colour-image.mjs';
import {defaultGardenSpecies,newPlantDetails} from './plant-catalog.mjs';
import {inGuardianApproach} from './garden-stones-layout.mjs';
import {createCloverEscort,cloverByLumen} from './tutorial-reunion.mjs?v=clover-1';
import {collectorProps} from './tutorial-collector-props.mjs';
import {cloverByShed,shedWalkable} from './tutorial-collector.mjs?v=clover-1';
import {gardenScale,gardenPoint,entranceZ,moonPool} from './garden-layout.mjs';
import {faceFlowerPose,flowerFaceHeight} from './flower-conversation.mjs';
import {createGardenLandscape,soilTexture} from './garden-landscape.mjs';
import {createGardenStones} from './garden-stones.mjs';
import {studyCameraPosition} from './garden-study-camera.mjs';
import {createGardenBloom} from './garden-bloom.mjs?v=bloom5';
import {createGardenHabitats} from './garden-habitats.mjs';
import {inHabitat,nurseryPositions} from './habitat-designs.mjs';
import {createGardenTrails} from './garden-trails.mjs';
import {onGardenPath,trailAt} from './garden-routes.mjs';
import {sceneAssetGate,warmScene} from './scene-ready.mjs';
import {createWelcomeClearing} from './welcome-clearing.mjs';
import {createEntranceArch,createArrivalBee} from './entrance-arch.mjs';
import {arrivalPose,shouldPlayArrival,ARRIVAL_SECONDS} from './garden-arrival.mjs';
import * as T from 'three';
import {createGoodBee} from './good-bee-actor.mjs';
import {createSanctuary} from './sanctuary-world.mjs';
import {GLTFLoader} from './vendor/three-addons-0.187.0.mjs';
import {createGardenPlant,disposePlant,speciesNames,speciesSlugs} from './garden-models.mjs';
import {habitats,landmarks,spawn,heightAt,restoreExploration,nearestUnfound,bearing,moveThroughGarden} from './garden-exploration.mjs';
import {botanicalTexture} from './botanical-textures.mjs';

import {flightGuide} from './flight-guide.mjs';
export async function createGroveWorld({canvas,onFailure,onDiscover=()=>{},onInteract=()=>{},onSave=()=>{},onWildlife=()=>{},onNotice=()=>{},onElder=null,atShed=false,getCollected=()=>[],tutorial=null,activity=null,scannerReady=()=>false,species=defaultGardenSpecies,colours=[],exploration}){
 const first=habitats[0];
 const {x:elderX,z:elderZ}=atShed?cloverByShed:cloverByLumen;const state=restoreExploration(exploration);let player={...state.position},found=state.found,wildlife=state.wildlife,total=10,enabled=true,studying=false,disposed=false,paused=false,frame=0,last=0,paint=0,lastStream=0,lastSave=0,nearest=-1,drag=null,hintTarget=null;
 let arrival=null,arrivalSeen=state.arrivalSeen,archReady=false;const introWanted=shouldPlayArrival(exploration,new URLSearchParams(location.search).get('arrival')==='1');if(introWanted)arrival={elapsed:0,waiting:true};
 let studyIndex=-1,studyBlend=0,studyTarget=null,studyCamera=null,studySpeaking=false;const look=new T.Vector3();
 const keys=new Set(),models=new Map(),posters=[],critters=[],textures=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 const waitAssets=sceneAssetGate();let preparing=true;const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.1,170);scene.fog=new T.FogExp2('#706582',.006);
 const sky=document.createElement('canvas');sky.width=16;sky.height=512;const skyCtx=sky.getContext('2d'),gradient=skyCtx.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#1e284c');gradient.addColorStop(.55,'#5c557a');gradient.addColorStop(1,'#cf9e9c');skyCtx.fillStyle=gradient;skyCtx.fillRect(0,0,16,512);const skyMap=new T.CanvasTexture(sky);skyMap.colorSpace=T.SRGBColorSpace;textures.add(skyMap);scene.background=skyMap;
 scene.add(new T.HemisphereLight('#cbded6','#432b50',2));const sun=new T.DirectionalLight('#ffdab2',2.8);sun.position.set(-15,30,10);scene.add(sun);const rim=new T.DirectionalLight('#a0d6ef',1.3);rim.position.set(20,15,-20);scene.add(rim);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.85,...extra});
 function add(g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 let seed=719;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const soilMap=soilTexture();textures.add(soilMap);const soil=mat('#977fa5',{vertexColors:true,map:soilMap,bumpMap:soilMap,bumpScale:.08}),ground=new T.PlaneGeometry(150,150,120,120);ground.rotateX(-Math.PI/2);const p=ground.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,heightAt(x,z));const c=new T.Color().setHSL(.76+.025*Math.sin(x*.4),.17,.28+.035*Math.sin(x*.9+z*.7));colors.push(c.r,c.g,c.b);}ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();add(ground,soil);
 const rockGeo=new T.SphereGeometry(1,24,16),stone=mat('#927c9a'),moss=mat('#577f79');const rp=rockGeo.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),v=1+.06*Math.sin(x*19+y*11)*Math.cos(z*17);rp.setXYZ(i,x*v,y*v,z*v);}rockGeo.computeVertexNormals();
 // An enclosing henge, with an entrance gap behind the player and varied inner ruins.
 // A visible network of stepping stones suggests routes without exposing flower locations.
 const stepGeo=new T.CylinderGeometry(.6,.7,.13,7),stepMat=mat('#b09aaa'),steps=new T.InstancedMesh(stepGeo,stepMat,220),stepDummy=new T.Object3D();scene.add(steps);let stepIndex=0;
 for(let k=0;k<60;k++){const x=(k%3-1)*.85,z=(40-Math.floor(k/3)*.85)*gardenScale;stepDummy.position.set(x,heightAt(x,z)+.04,z);stepDummy.scale.set(1.1,.65,.9);stepDummy.rotation.y=k*.4;stepDummy.updateMatrix();steps.setMatrixAt(stepIndex++,stepDummy.matrix);}
 steps.count=stepIndex;createGardenTrails(scene);createGardenHabitats(scene);
 const water=add(new T.CircleGeometry(3.8,48),mat('#49b9b3',{metalness:.45,roughness:.2,transparent:true,opacity:.73}),moonPool.x,heightAt(moonPool.x,moonPool.z)+.09,moonPool.z);water.rotation.x=-Math.PI/2;
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=moonPool.x+Math.sin(a)*4,z=moonPool.z+Math.cos(a)*4;add(rockGeo,stone,x,heightAt(x,z)+.1,z,.5,.35,.6);}
 // Instanced undergrowth: coral, teal and gold foliage, not a green lawn.
 const leafMap=botanicalTexture('leaf');textures.add(leafMap);const leafGeo=new T.SphereGeometry(1,10,8),leafMat=mat('#ffffff',{map:leafMap}),leafBatch=new T.InstancedMesh(leafGeo,leafMat,3600),bloomBatch=new T.InstancedMesh(leafGeo,mat('#ffffff',{map:leafMap,emissive:'#284e45',emissiveIntensity:.3}),1800),dummy=new T.Object3D();scene.add(leafBatch,bloomBatch);let li=0,bi=0;
 const palette=['#598b83','#74b9ac','#9e64ac','#c385af','#9aad69','#559ba3'];
 function stamp(batch,i,x,y,z,sx,sy,sz,ry,rz,color){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(.1,ry,rz);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);batch.setColorAt(i,new T.Color(color));}
 for(let c=0;c<600;c++){const a=random()*Math.PI*2,r=(5+random()*27)*gardenScale,x=Math.sin(a)*r,z=Math.cos(a)*r,y=heightAt(x,z);if(inGuardianApproach(x,z)||onGardenPath(x,z,.4)||(inHabitat(x,z)&&c%4))continue;for(let k=0;k<6;k++)stamp(leafBatch,li++,x+Math.sin(k)*.3,y+.25,z+Math.cos(k)*.3,.09,.18+random()*.25,.035,k*1.05,k*.08,palette[c%6]);if(c<300){const size=.3+random()*.3;for(let k=0;k<6;k++)stamp(bloomBatch,bi++,x+Math.sin(k*1.05)*.23,y+.6,z+Math.cos(k*1.05)*.23,.12,size,.07,k*1.05,.9,['#ed987b','#b19de3','#71d9cc','#d7c47c'][c%4]);}}
 leafBatch.count=li;bloomBatch.count=bi;
 // Umbrella fungi and curled reed trees create height, cover, and recognisable landmarks.
 const trunk=mat('#53646b'),cap=mat('#679b99',{emissive:'#224b50',emissiveIntensity:.25});
 for(let i=0;i<9;i++){const a=random()*Math.PI*2,r=(16+random()*14)*gardenScale,x=Math.sin(a)*r,z=Math.cos(a)*r,y=heightAt(x,z),h=3+random()*4;if(onGardenPath(x,z,1.5)||(Math.abs(x)<4&&z>10))continue;add(new T.CylinderGeometry(.12,.3,h,7),trunk,x,y+h/2,z);const top=add(new T.SphereGeometry(1,14,8),cap,x,y+h,z,1.5+random(),.45,1.5+random());for(let k=0;k<5;k++){const b=k*1.26;add(new T.SphereGeometry(.13,7,5),mat('#bbe9c4',{emissive:'#77b8a1',emissiveIntensity:.7}),x+Math.sin(b),y+h-.2,z+Math.cos(b));}}
 const sparks=new Float32Array(150*3);for(let i=0;i<150;i++)sparks.set([(random()-.5)*58*gardenScale,1+random()*4,(random()-.5)*58*gardenScale],i*3);const sparkGeo=new T.BufferGeometry();sparkGeo.setAttribute('position',new T.BufferAttribute(sparks,3));const fireflies=new T.Points(sparkGeo,new T.PointsMaterial({color:'#b3ffd2',size:.075,transparent:true,opacity:.85}));scene.add(fireflies);
 const sanctuary=createSanctuary(scene,stone,wake);createGardenStones(scene,stone);const landscape=createGardenLandscape(scene,stone,rockGeo);const clearing=createWelcomeClearing(scene,{heightAt,originZ:spawn.z});
 const arch=createEntranceArch();arch.root.position.set(0,heightAt(0,entranceZ),entranceZ);scene.add(arch.root);let arrivalBee,replaying=false;
 function loadArrivalBee(){
  if(!arrivalBee){
   arrivalBee=createArrivalBee();arrivalBee.root.visible=false;scene.add(arrivalBee.root);
   arrivalBee.ready.then(wake).catch(()=>onNotice('Sp’lling could not load. Please retry the arrival.'));
  }
  return arrivalBee.ready;
 }
 if(introWanted)loadArrivalBee();
 async function replayArrival(){
  if(blocked()||replaying)return;
  replaying=true;
  if(!arrivalBee)onNotice('Preparing Sp’lling’s arrival…');
  try{await loadArrivalBee();if(!disposed&&!blocked())startArrival();}
  catch{arrivalBee?.dispose();arrivalBee=null;}finally{replaying=false;}
 }
 const entryOverlay=document.createElement('div');entryOverlay.className='garden-arrival';entryOverlay.hidden=true;entryOverlay.innerHTML='<span>MOONBLOOM GARDEN</span><h2>Every word begins with wonder.</h2><button type="button">Skip arrival</button>';document.body.append(entryOverlay);entryOverlay.querySelector('button').onclick=finishArrival;
 function startArrival(){if(disposed||!archReady||studying)return;keys.clear();if(document.pointerLockElement===canvas)document.exitPointerLock();arrival={elapsed:0};elderCalled=false;elderFlight=null;elder.visible=false;arrivalBee.root.visible=true;entryOverlay.hidden=false;document.body.classList.add('arriving');if(reduced.matches)finishArrival();paint=0;wake();}
 function finishArrival(){if(!arrival)return;arrival=null;arrivalSeen=true;if(atShed){elderCalled=true;elder.visible=true;}arrivalBee.root.visible=false;entryOverlay.hidden=true;document.body.classList.remove('arriving');player={...spawn};last=performance.now();persist();onNotice('Welcome to Moonbloom Garden. Fly with WASD and look with the arrow keys.');paint=0;wake();}
 arch.ready.then(()=>{if(disposed)return;archReady=true;wake();}).catch(()=>{arrival=null;onNotice('The entrance could not load. You can explore now or reload to retry.');});
 const bloom=createGardenBloom(scene,species);
 const textureLoader=new T.TextureLoader();
 // A flat portrait is only needed if a bloom is visible without its full model.
 for(const [i,h] of habitats.entries()){
  const o=new T.Sprite(new T.SpriteMaterial({color:'#e7e6df',transparent:true,opacity:0,alphaTest:.05}));
  o.scale.set(4.7,6,1);o.position.set(h.x,heightAt(h.x,h.z)+3,h.z);
  o.visible=false;scene.add(o);posters.push(o);
 }
 function showPoster(i,visible){
  const o=posters[i];o.visible=visible;
  if(!visible||o.userData.requested)return;
  o.userData.requested=true;
  const src='assets/plants/'+speciesSlugs[species[i]]+'.png';
  colouredFlowerImage(src,colours[i]).catch(()=>src).then(url=>{
   if(disposed)return;
   const tex=textureLoader.load(url,()=>{
    if(disposed)return;
    o.material.map=tex;o.material.opacity=1;o.material.needsUpdate=true;wake();
   },undefined,()=>{o.userData.requested=false;});
   tex.colorSpace=T.SRGBColorSpace;textures.add(tex);
  });
 }
 const wildlifeInfo=[['Professor Fuzzlet','fuzzy-lock',-13,14],['Sir Wobbleworth','jelly-lock',-5,-5],['Doctor Roly Poly','pebble-lock',17,-10],['Madame Frill','ribbon-lock',-18,-19]];
 wildlifeInfo.forEach(([name,slug,x,z],i)=>{const tex=textureLoader.load('assets/wildlife/'+slug+'.webp',wake);tex.colorSpace=T.SRGBColorSpace;textures.add(tex);const o=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,alphaTest:.08}));o.scale.set(2.5,1.35,1);scene.add(o);critters.push({o,name,...gardenPoint({x,z}),i});});
 let elderEscort=null,elderDeparture=null,elderFlight=null,elderCalled=atShed;const elder=new T.Group();elder.visible=elderCalled;elder.position.set(elderX,heightAt(elderX,elderZ),elderZ);scene.add(elder);
 if(atShed)scene.add(collectorProps(null,null,true));
 const nearClover=()=>atShed&&elder.visible&&!elderFlight&&Math.hypot(player.x-elder.position.x,player.z-elder.position.z)<6;
 function askClover(){
  keys.clear();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  onElder();
 }
 const elderActor=createGoodBee('clover');elder.add(elderActor.root);elderActor.ready.then(()=>{if(disposed){elderActor.dispose();return;}wake();}).catch(()=>onNotice('Clover could not load. Please reload the garden.'));

 function stream(){posters.forEach((p,i)=>showPoster(i,bloom.visiblePortrait(i)&&!studying&&i<total&&!models.get(i)?.loaded&&(i===0||Math.hypot(habitats[i].x-player.x,habitats[i].z-player.z)<26)));const closest=habitats.slice(0,total).map((h,i)=>({i,d:Math.hypot(h.x-player.x,h.z-player.z)})).sort((a,b)=>a.d-b.d).filter(h=>h.d<(preparing?8:24)&&(!activity||h.i===0||scannerReady())).slice(0,4),wanted=new Set(closest.map(h=>h.i));
  for(const [i,m]of models)if(!wanted.has(i)){scene.remove(m.group);m.dispose();models.delete(i);showPoster(i,bloom.visiblePortrait(i)&&i<total&&!studying&&(i===0||Math.hypot(habitats[i].x-player.x,habitats[i].z-player.z)<26));}
  // Spread background decoding across frames. A nearby pod always gets priority.
  let background=0;
  for(const {i,d}of closest)if(!models.has(i)&&!bloom.illustrated(i)){
   if(d>8&&background++>0)continue;const h=habitats[i],m=createGardenPlant(species[i],{awake:true,colour:colours[i]});m.group=new T.Group();m.group.position.set(h.x,heightAt(h.x,h.z),h.z);m.nursery=[];m.root.visible=bloom.progress(i)>0;m.root.scale.setScalar(1.7);m.group.add(m.root);m.group.visible=false;scene.add(m.group);models.set(i,m);m.ready.then(()=>{if(disposed||models.get(i)!==m)return;m.update(0,{motion:false});for(const [n,pos]of nurseryPositions(i).entries()){const baby=m.body.clone(true);const bx=pos.x-h.x,bz=pos.z-h.z;baby.position.set(bx,heightAt(h.x+bx,h.z+bz)-heightAt(h.x,h.z),bz);baby.scale.setScalar(.33+n*.09);baby.rotation.y=(n-1)*.6;baby.visible=bloom.progress(i)===1;m.nursery.push(baby);m.group.add(baby);}m.loaded=true;m.group.visible=!studying;posters[i].visible=false;wake();}).catch(()=>{if(models.get(i)===m){scene.remove(m.group);m.dispose();models.delete(i);}});}
 }
 const guide=flightGuide(canvas);
 const typing=()=>activity?.typing?.()||false;
 const limitPitch=value=>Math.max(-.7,Math.min(.7,value));
 function blocked(){return preparing||!!arrival||paused||studying||!enabled||document.hidden||!!document.querySelector('dialog[open]');}
 function persist(){if(arrival)return;onSave({arrivalSeen,elderCalled,found:[...found],wildlife:[...wildlife],position:{...player}});}
 function canStudy(i){
  return i>=0&&bloom.progress(i)>=.98&&(models.get(i)?.loaded||bloom.illustrated(i));
 }
 function interact(){if(!blocked()&&nearClover()){askClover();return;}if(!blocked()&&activity){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(0,0),camera);if(activity.use?.(ray,{centerAction:true}))return;}if(blocked()||!canStudy(nearest))return;keys.clear();player=faceFlowerPose(player,{...habitats[nearest],faceHeight:newPlantDetails[species[nearest]]?.faceHeight});if(document.pointerLockElement===canvas)document.exitPointerLock();onInteract(nearest);}
 function checkNearby(){nearest=-1;let d=5.8;habitats.slice(0,total).forEach((h,i)=>{const n=Math.hypot(h.x-player.x,h.z-player.z);if(n<d){d=n;nearest=i;}});if(nearest>=0&&bloom.progress(nearest)>=.98&&!found.includes(nearest)){found.push(nearest);onDiscover(nearest);persist();if(!atShed)onNotice('Discovered '+speciesNames[species[nearest]]+' in '+habitats[nearest].name+'.');}const b=document.getElementById('explore-interact');if(b&&nearClover()){b.hidden=false;b.disabled=false;b.textContent=getCollected().length===total?'Go to the test with Elder Clover · E':'Ask Elder Clover · E';}else if(b){b.hidden=nearest<0;b.disabled=nearest>=0&&!canStudy(nearest);b.textContent=nearest<0?'': (b.disabled?(scannerReady()?'Stop here · Flower awakening…':'Sleeping pod · Seed Collector needed'):(getCollected().includes(nearest)?'Review ':'Study ')+speciesNames[species[nearest]].replace(/^Lumenfrond$/i,'Lumen Frond')+' · E');}canvas.dataset.nearest=String(nearest);}
 function callElder(){if(elderCalled)return;elderCalled=true;elder.visible=true;elderFlight=reduced.matches?null:{elapsed:0};if(!elderFlight)elder.position.set(elderX,heightAt(elderX,elderZ),elderZ);wake();}
 function nextFlower(){
  const collected=getCollected(),unseen=nearestUnfound(player,[...found,...collected],total);
  return unseen>=0?unseen:nearestUnfound(player,collected,total);
 }
 function pointToFlower(){if(blocked())return -1;callElder();const i=nextFlower(),undiscovered=i>=0&&!found.includes(i);if(i<0){onNotice('Elder Clover: Every seed in this garden is safe in your pouch. You can revisit any flower to practise.');return -1;}hintTarget=bearing(player,habitats[i]);if(reduced.matches){player.yaw=hintTarget;hintTarget=null;}player.pitch=0;onNotice('Elder Clover: Look this way, toward '+habitats[i].name+(!undiscovered?'. You have met this flower; its memory seed is still waiting.':'. Follow the paths and look beyond the stones.'));keys.clear();persist();wake();return i;}
 function tick(time){frame=0;if(disposed||!enabled||document.hidden)return;const dt=Math.min(.05,(time-last)/1000||.016);last=time;if(!preparing&&arrival&&!arrival.waiting&&!paused&&!document.querySelector('dialog[open]')){arrival.elapsed+=dt;if(arrival.elapsed>=ARRIVAL_SECONDS)finishArrival();}if(elderFlight&&!blocked()){elderFlight.elapsed+=dt;const t=Math.min(1,elderFlight.elapsed/2.3),u=t*t*(3-2*t);elder.position.set(elderX+7-7*u,heightAt(elderX,elderZ)+(1-u)*4+Math.sin(t*Math.PI),elderZ+3*(1-u));if(t===1)elderFlight=null;}if(elderDeparture&&!preparing&&!paused&&!document.hidden&&!document.querySelector('dialog[open]')){elderDeparture.t+=dt;const d=elderDeparture,t=Math.min(1,d.t/3);if(d.destination){const u=t*t*(3-2*t),arc=Math.sin(t*Math.PI);
   // Bank away from the player before crossing the garden to the shed.
   const homeward=d.destination===cloverByShed;
   const x=T.MathUtils.lerp(d.start.x,d.destination.x,u)+(homeward?arc*6:0);
   const z=T.MathUtils.lerp(d.start.z,d.destination.z,u);
   elder.position.set(x,T.MathUtils.lerp(d.start.y,heightAt(x,z)+.25,u)+arc*(homeward?6:2),z);}else elder.position.set(d.start.x+t*12,d.start.y+Math.sin(t*Math.PI/2)*5,d.start.z-t*8);if(t===1){elder.visible=!!d.destination;elderDeparture=null;}}const canMove=!blocked(),motion=!reduced.matches&&document.getElementById('garden-motion')?.checked!==false;
  if(canMove){const forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),side=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));player.yaw+=(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))*dt*1.4;player.pitch=limitPitch(player.pitch+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt*1.1);player=moveThroughGarden(player,forward,side,dt,atShed?shedWalkable:activity?.canMove);if(hintTarget!==null){let diff=Math.atan2(Math.sin(hintTarget-player.yaw),Math.cos(hintTarget-player.yaw));player.yaw+=diff*Math.min(1,dt*5);if(Math.abs(diff)<.01){player.yaw=hintTarget;hintTarget=null;persist();}}if(tutorial&&!tutorial.complete()&&Math.hypot(player.x-(first.x+spawn.x)/2,player.z-(first.z+spawn.z)/2)>Math.hypot(first.x-spawn.x,first.z-spawn.z)/2+6){player=faceFlowerPose({x:first.x,z:first.z+5.5,yaw:0,pitch:0},habitats[0]);keys.clear();hintTarget=null;tutorial.onReturn();}checkNearby();const label=document.getElementById('trail-name'),trail=trailAt(player.x,player.z);if(label&&label.textContent!==trail)label.textContent=trail;}
  if(!blocked()&&elderEscort){const p=elderEscort.step(player,dt);elder.position.set(p.x,heightAt(p.x,p.z)+.25,p.z);}
  if(!blocked())activity?.update?.({dt,time:time/1000,player,camera,elder});
  bloom.update(time/1000,player,models,{motion,active:!blocked(),scannerReady:scannerReady()});
  if(!preparing&&time-lastStream>600&&!studying&&!paused){stream();lastStream=time;}if(time-lastSave>1800&&canMove){persist();lastSave=time;}
  if(time-paint>33){paint=time;camera.position.set(player.x,heightAt(player.x,player.z)+2.25,player.z);camera.lookAt(player.x+Math.sin(player.yaw)*10,camera.position.y+Math.sin(player.pitch)*10,player.z-Math.cos(player.yaw)*10);if(!paused){clearing.update(time/1000,motion);landscape.update(time/1000,motion);sanctuary.update(time/1000,!reduced.matches&&document.getElementById('garden-motion')?.checked!==false,player);for(const [i,m]of models)m.update(time/1000,{motion,engaged:i===studyIndex,speaking:i===studyIndex&&studySpeaking});fireflies.position.y=!motion?0:Math.sin(time*.0008)*.2;critters.forEach(c=>{const x=c.x+(!motion?0:Math.sin(time*.00015+c.i)*.9);c.o.position.set(x,heightAt(x,c.z)+.6,c.z);if(canMove&&Math.hypot(x-player.x,c.z-player.z)<4&&!wildlife.includes(c.i)){wildlife.push(c.i);onWildlife(c.i,c.name);persist();onNotice(c.name+' spotted! A familiar living Lock is visiting the garden.');}});}elderActor.update(time/1000,motion&&!paused,{flying:!!elderFlight||!!elderDeparture||!!elderEscort});
   const targetBlend=studyIndex>=0?1:0;studyBlend=motion?T.MathUtils.lerp(studyBlend,targetBlend,1-Math.exp(-dt*10)):targetBlend;if(Math.abs(studyBlend-targetBlend)<.001)studyBlend=targetBlend;
   camera.fov=arrival?(camera.aspect<.8?60:50):T.MathUtils.lerp(62,76,studyBlend);camera.updateProjectionMatrix();
   if(studyTarget&&studyBlend>0){const h=studyTarget,dx=h.x-player.x,dz=h.z-player.z,d=Math.max(1,Math.hypot(dx,dz)),side=camera.aspect>1?1.2:0;camera.position.lerp(new T.Vector3(studyCamera.x,studyCamera.y,studyCamera.z),studyBlend);look.set(player.x+Math.sin(player.yaw)*10,camera.position.y+Math.sin(player.pitch)*10,player.z-Math.cos(player.yaw)*10);look.lerp(new T.Vector3(h.x-dz/d*side,heightAt(h.x,h.z)+(newPlantDetails[species[studyIndex]]?.faceHeight||flowerFaceHeight),h.z+dx/d*side),studyBlend);camera.lookAt(look);}
   canvas.dataset.studyIndex=String(studyIndex);canvas.dataset.studyBlend=studyBlend.toFixed(3);if(arrival){const pose=arrivalPose(arrival.elapsed);camera.position.set(pose.camera.x,pose.camera.y,pose.camera.z+(camera.aspect<.8?14*(1-pose.t):0));camera.lookAt(pose.look.x,pose.look.y,pose.look.z);arrivalBee.root.position.set(pose.hero.x,pose.hero.y,pose.hero.z);arrivalBee.update(time/1000,motion);}canvas.dataset.elderX=elder.position.x.toFixed(2);canvas.dataset.elderZ=elder.position.z.toFixed(2);canvas.dataset.elderFollowing=String(!!elderEscort);canvas.dataset.elderVisible=String(elder.visible);canvas.dataset.elderFlight=String(!!elderFlight||!!elderDeparture);canvas.dataset.arrival=String(!!arrival);canvas.dataset.archReady=String(archReady);
   if(elder.visible){
    // Use a separate conversation shot so the saved exploration pose stays intact.
    if(atShed&&document.getElementById('clover-journey')?.open){
     const {x,y,z}=elder.position,wide=camera.aspect>=1.25;
     camera.position.set(x,y+1.95,z-(wide?3.6:4.5));
     camera.lookAt(x,y+(wide?1.55:.9),z);
     if(wide)camera.translateX(.235*camera.aspect*3.6);
    }
    // Clover's local forward is +Z. Aim after all camera moves, keeping him upright.
    const target=elderDeparture?.destination===cloverByShed?cloverByShed:camera.position;
    elder.lookAt(target.x,elder.position.y,target.z);
   }
   try{renderer.render(scene,camera);if(!paused&&!preparing&&!studying)window.beeMetrics?.frame();else window.beeMetrics?.idle?.();}catch{onFailure();return;}canvas.dataset.blooms=JSON.stringify(habitats.map((_,i)=>Number(bloom.progress(i).toFixed(2))));canvas.dataset.flowerTurns=JSON.stringify(habitats.map((_,i)=>Number((models.get(i)?.root.rotation.y||0).toFixed(3))));canvas.dataset.trail=trailAt(player.x,player.z);canvas.dataset.x=player.x.toFixed(2);canvas.dataset.z=player.z.toFixed(2);canvas.dataset.pitch=player.pitch.toFixed(3);canvas.dataset.yaw=player.yaw.toFixed(3);canvas.dataset.models=String(models.size);canvas.dataset.found=String(found.length);canvas.dataset.drawCalls=String(renderer.info.render.calls);
  }if(arrival||canMove||(!paused&&(elderDeparture||elderFlight))||(!paused&&!reduced.matches)||studyBlend!==(studyIndex>=0?1:0)||hintTarget!==null)wake();else window.beeMetrics?.idle?.();
 }
 function wake(){if(!frame&&!disposed&&enabled&&!document.hidden)frame=requestAnimationFrame(tick);}
 function clear(){keys.clear();drag=null;persist();}
 function keydown(e){if(blocked()||typing()||e.defaultPrevented||e.target.isContentEditable||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code==='KeyH'&&!e.repeat){guide?.flip();return;}
  if(e.key==='Escape'){player.pitch=0;if(document.pointerLockElement===canvas)document.exitPointerLock();wake();return;}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();keys.add(e.code);hintTarget=null;wake();}if(e.code==='KeyE'){e.preventDefault();interact();}}
 function keyup(e){keys.delete(e.code);}
 function down(e){if(blocked()||e.button!==0)return;canvas.focus();drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};if(document.pointerLockElement!==canvas)canvas.setPointerCapture(e.pointerId);}
 function move(e){if(blocked())return;const locked=document.pointerLockElement===canvas;if(!drag&&!locked)return;player.yaw+=(locked?e.movementX:e.clientX-drag.x)*.004;player.pitch=limitPitch(player.pitch-(locked?e.movementY:e.clientY-drag.y)*.003);hintTarget=null;if(drag){drag.x=e.clientX;drag.y=e.clientY;}wake();}
 function up(e){if(blocked()){drag=null;return;}if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<8){const rect=canvas.getBoundingClientRect(),pointer=new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),ray=new T.Raycaster();if(document.pointerLockElement===canvas)pointer.set(0,0);ray.setFromCamera(pointer,camera);if(activity?.use?.(ray)){drag=null;return;}if(elder.visible&&ray.intersectObject(elder,true).length){
    if(nearClover())askClover();
    else if(atShed)onNotice('Fly closer to Elder Clover by the shed, then press E.');
    else if(!activity&&Math.hypot(player.x-elder.position.x,player.z-elder.position.z)<7)pointToFlower();
   }else{const m=models.get(nearest);const target=m?.loaded?m.root:posters[nearest];if(target?.visible&&ray.intersectObject(target,true).length)interact();else if(e.pointerType==='mouse'&&!document.pointerLockElement)void mouseLook();}}drag=null;}
 function captureLost(){drag=null;}
 function lockChanged(){
  const locked=document.pointerLockElement===canvas;
  if(!locked&&canvas.dataset.mouseLocked==='true'&&!blocked()&&!typing())player.pitch=0;
  clear();canvas.dataset.mouseLocked=String(locked);guide?.message(locked);wake();
 }
 async function mouseLook(){
  if(blocked()||typing())return;
  canvas.focus({preventScroll:true});
  try{await canvas.requestPointerLock();}
  catch{guide?.message(false,true);onNotice('Mouse look unavailable. Drag or use the arrow keys to look.');}
 }
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();paint=0;wake();}
 function visibility(){clear();cancelAnimationFrame(frame);frame=0;if(!document.hidden){last=performance.now();wake();}}
 function loss(e){e.preventDefault();clear();cancelAnimationFrame(frame);onFailure();}
 document.addEventListener('keydown',keydown);document.addEventListener('keyup',keyup);window.addEventListener('blur',clear);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',clear);canvas.addEventListener('lostpointercapture',captureLost);document.addEventListener('pointerlockchange',lockChanged);canvas.addEventListener('webglcontextlost',loss);reduced.addEventListener('change',wake);
 activity?.mount?.(scene);resize();stream();const ready=(async()=>{await Promise.allSettled([arch.ready,...[...models.values()].map(m=>m.ready)]);await waitAssets();await Promise.all([arrivalBee?.ready,elderActor.ready]);await activity?.ready;if(disposed)return;const pose=arrivalPose(0);if(introWanted){camera.position.set(pose.camera.x,pose.camera.y,pose.camera.z+(camera.aspect<.8?14:0));camera.lookAt(pose.look.x,pose.look.y,pose.look.z);}await warmScene(renderer,scene,camera);})();return {ready,
 positionElder(destination){elderEscort=null;elderFlight=null;elderDeparture=null;elderCalled=true;elder.visible=true;elder.position.set(destination.x,heightAt(destination.x,destination.z)+.25,destination.z);wake();},
 followElder(){elderDeparture=null;elderFlight=null;elderCalled=true;elder.visible=true;elderEscort=createCloverEscort(elder.position);wake();},
 settleElder(){elderEscort=null;if(reduced.matches){elderDeparture=null;elder.position.set(elderX,heightAt(elderX,elderZ)+.25,elderZ);}else elderDeparture={t:0,start:elder.position.clone(),destination:{x:elderX,z:elderZ}};wake();},
 lookAtFlower(index){player=faceFlowerPose(player,habitats[index]);keys.clear();wake();},
 facePoint(point){hintTarget=bearing(player,point);player.pitch=0;if(reduced.matches){player.yaw=hintTarget;hintTarget=null;}wake();},
 flyToShed(){this.departElder(cloverByShed);},departElder(destination){elderEscort=null;elderFlight=null;elderCalled=true;if(destination&&reduced.matches){elder.position.set(destination.x,heightAt(destination.x,destination.z)+.25,destination.z);elder.visible=true;elderDeparture=null;}else elderDeparture={t:0,start:elder.position.clone(),destination};wake();},get arriving(){return !!arrival;},callElder,resetElder(){elderEscort=null;elderCalled=false;elderFlight=null;elderDeparture=null;elder.visible=false;},placeAtFirst(){player=faceFlowerPose({x:first.x,z:first.z+5.5,yaw:0,pitch:0},habitats[0]);keys.clear();stream();wake();},get inWorldStudy(){return studyIndex>=0;},react(kind){models.get(studyIndex)?.react(kind);wake();},setSpeaking(value){studySpeaking=Boolean(value);wake();},activate(){preparing=false;if(introWanted)startArrival();last=performance.now();wake();},show(index,count,inStudy){total=count;studying=inStudy;if(inStudy&&document.pointerLockElement===canvas)document.exitPointerLock();studySpeaking=false;studyIndex=inStudy&&models.get(index)?.loaded&&bloom.progress(index)>=.98&&Math.hypot(player.x-habitats[index].x,player.z-habitats[index].z)<8?index:-1;if(studyIndex>=0){models.get(studyIndex)?.react('greet');studyTarget=habitats[index];studyCamera=studyCameraPosition(player,studyTarget);}bloom.show(true,count);for(const m of models.values())m.group.visible=!!m.loaded;posters.forEach((p,i)=>showPoster(i,bloom.visiblePortrait(i)&&!inStudy&&i<count&&!models.get(i)?.loaded&&(i===0||Math.hypot(habitats[i].x-player.x,habitats[i].z-player.z)<26)));keys.clear();if(inStudy&&document.pointerLockElement===canvas)document.exitPointerLock();paint=0;wake();},setEnabled(value){enabled=value;canvas.hidden=!value;clear();if(value)wake();else{cancelAnimationFrame(frame);frame=0;}},setPaused(value){paused=value;clear();if(value&&document.pointerLockElement===canvas)document.exitPointerLock();paint=0;wake();},faceFlower(index){if(blocked()||!Number.isInteger(index)||index<0||index>=total)return;hintTarget=bearing(player,habitats[index]);if(reduced.matches){player.yaw=hintTarget;hintTarget=null;}player.pitch=0;keys.clear();onNotice('Facing '+speciesNames[species[index]]+' in '+habitats[index].name+'. Follow the garden paths.');wake();},faceClover(){
  if(blocked())return;
  hintTarget=bearing(player,{x:elderX,z:elderZ});player.pitch=0;keys.clear();
  if(reduced.matches){player.yaw=hintTarget;hintTarget=null;}
  onNotice('Fly to Clover outside his shed by the entrance arch. Click him or press E.');wake();
 },get navigation(){
  return {position:{...player},clover:{x:elderX,z:elderZ},nearClover:nearClover(),nearest,ready:canStudy(nearest)};
 },nextFlower,hint:pointToFlower,interact,replayArrival,home(){studying=false;studyIndex=-1;studyTarget=null;studyBlend=0;player={...spawn};hintTarget=null;callElder();stream();clear();onNotice('Back at Elder Clover’s welcome glade.');wake();},moveKey(code,pressed){if(pressed&&!blocked()){keys.add(code);hintTarget=null;}else keys.delete(code);wake();},mouseLook,dispose(){guide?.dispose();disposed=true;elderActor.dispose();arrivalBee?.dispose();bloom.dispose();arch.dispose();entryOverlay.remove();document.body.classList.remove('arriving');clear();cancelAnimationFrame(frame);if(document.pointerLockElement===canvas)document.exitPointerLock();document.removeEventListener('keydown',keydown);document.removeEventListener('keyup',keyup);window.removeEventListener('blur',clear);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',clear);canvas.removeEventListener('lostpointercapture',captureLost);document.removeEventListener('pointerlockchange',lockChanged);canvas.removeEventListener('webglcontextlost',loss);reduced.removeEventListener('change',wake);for(const m of models.values()){scene.remove(m.group);m.dispose();}disposePlant(scene);textures.forEach(t=>t.dispose());renderer.dispose();}};
}

