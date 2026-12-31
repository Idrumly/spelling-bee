import {installTablets} from './lore-wall.mjs';
let tablets;
import {forgottenScholars} from './gallery-copybook.mjs?v=grand-1';
import {landing,flightHeight} from './grand-galleries.mjs?v=grand-1';
import {secretWall} from './vestibule-secret.mjs?v=grand-1';
import {hallRevival} from './hall-revival.mjs?v=grand-1';
let revival;
import {machineLab} from './machine-lab.mjs?v=grand-1';
import {exploreStudy} from './study-flight.mjs?v=grand-1';
let secret,flight;
const directFlight=new URLSearchParams(location.search).get('view')==='explore';
import {stoneMotion} from './vestibule-grit.mjs?v=grand-1';
let grit,watchingDais=false;
import {hallDaylight} from './hall-daylight.mjs?v=grand-1';
let desks;
let daylight;
import {scholarsLight} from './scholars-light.mjs';
import {createHallFinish} from './hall-finish.mjs';
import {hallRestoration} from './hall-restoration.mjs';
import {hallJourney} from './hall-journey.mjs';
import {createHallCelebration} from './hall-celebration.mjs';
import {createEntryStand} from './hall-entry-stand.mjs?v=memory-1';
import * as T from 'three';
import {connectAdmission} from './hall-admission.mjs?v=seals-1';
const gardenRoute=new URL('flower-garden.html?source=teacher&bee=',location.href).href;
const liveScan=new URLSearchParams(location.search).get('play')==='1';let admission=null;
import {bayMaterials} from './hall-bay-materials.mjs';
import {createDais} from './hall-dais.mjs?v=grand-1';
import {createHallQuestion,createRetestButton} from './hall-question.mjs?v=memory-1';
import {createLibrary} from './hall-library.mjs?v=grand-1';
import {createLibraryMemory} from './library-memory.mjs?v=grand-1';
import {createHall} from './hall-shell-geometry.mjs?v=grand-1';
import {createAlcove} from './hall-alcove.mjs?v=grand-1';
import {hutchMaterials} from './hall-hutch-materials.mjs?v=grand-1';
// The final vestibule test hands control to the furnished Hall after the reveal.
const entryState=liveScan?await hallJourney(new URLSearchParams(location.search).get('bee')||'preview','status').catch(()=>null):null;
const previewReveal=!liveScan&&new URLSearchParams(location.search).get('view')==='reveal';
const alcove=previewReveal||(liveScan&&!entryState?.hallUnlocked);
const daisZ=alcove?-14.5:-16,daisRadius=alcove?3.8:6;
// A steady bee-height hover keeps the ceremonial tabletop in view.
const HOVER_HEIGHT=3.2;
const $=id=>document.getElementById(id),keys=new Set();
let scholars,memory,finish,celebration,renderer,scene,camera,materials,roomMaterials,hall,dais,scanner,library,question,entryStand,frame=0,last=0,drag=null,yaw=0,pitch=.1,dead=false,test=null,pendingQuestion=false;
const syncRetest=createRetestButton();
const reducedAir=matchMedia('(prefers-reduced-motion: reduce)').matches;
function paint(animating=false){if(dead||document.hidden||!renderer)return;tablets?.hide(!!question?.active);flight?.update(performance.now());camera.rotation.set(pitch,yaw,0,'YXZ');document.body.dataset.libraryLocked=String(!!memory?.locked);if(entryStand){syncRetest(question,admission,!memory?.locked&&!memory?.active&&!pendingQuestion&&!scanner?.busy&&!dais?.busy&&!celebration?.active,camera.position.distanceTo(entryStand.root.position)<10.5);const detail=question?.active?question.snapshot():{title:'The memory stone',status:admission?.summary||'Touch the coin slot to scan your seed pouch.',enabled:[]};entryStand.sync({...detail,...(memory?.locked?{title:'The dormant testing stone',status:'A faint line of honey light leads toward the library desk.',enabled:[]}:{}),prepared:!!admission?.prepared,fee:admission?.fee,status:memory?.locked?'A faint line of honey light leads toward the library desk.':['payment','scanning'].includes(entryStand.phase)?'Remembering the seeds in your pouch…':detail.status});}if(!alcove&&!reducedAir)daylight?.drift(performance.now()*.001);renderer.render(secret?.scene||scene,camera);window.beeMetrics?.frame(animating===true);if(dais){document.body.dataset.dais=JSON.stringify(dais.state);$('turn').disabled=dais.busy||scanner?.busy;$('sockets').disabled=dais.busy||scanner?.busy;$('dais-status').textContent=dais.busy?({lowering:'Flower projection fading…',turning:'Turning to the next flower…',rising:'Flower awakening…'}[dais.state.phase]):`Flower ${dais.state.index+1} of ${dais.state.count} · Lumenfrond motion preview`;}if(scanner){$('scan').disabled=scanner.busy||dais?.busy||admission?.busy;document.body.dataset.scanner=scanner.phase;$('scan-status').textContent=({idle:'Scanner preview · no saved HoneyHexes are charged.',payment:'Preview: inserting 5 HoneyHexes…',scanning:'Scanning the memory-seed pouch…',ready:'Scan complete · flower projectors ready. Preview only.'})[scanner.phase];}if(liveScan&&admission){$('begin-question').hidden=!admission.prepared;$('begin-question').disabled=scanner.busy||dais.busy||admission.busy;$('scan-status').textContent=scanner.busy?'Scanning your memory seeds…':admission.summary;$('dais-status').textContent=admission.prepared?'Test prepared and saved':'Projectors awaiting the test';}const hint=document.getElementById('station-help');if(hint){const near=camera.position.distanceTo(entryStand.root.position)<10.5;const byLibrary=memory?.locked&&memory.near(camera);hint.hidden=watchingDais||(!near&&!byLibrary);const testState=question?.active?question.snapshot():null;
 hint.textContent=testState?.readyForAnswer?(testState.canSubmit?'Press Enter or tap ✓ Submit to send your answer':testState.typing?'Type the word, then press Enter':'Tap the spelling field to type or use the stone keys'):testState?.inTest?testState.status:byLibrary?'Touch the desk’s hexagon · E to use':memory?.locked&&near?'The stone is dormant. Explore the library desk.':question?.typing?'Type your spelling · Enter to submit · Esc to move':near?'Touch the stone · E to use · Click the spelling field to type · Esc to move':'';}const r=renderer.info;$('budget').textContent=`${r.render.calls} draw calls · ${r.render.triangles.toLocaleString()} triangles · ${r.memory.textures} textures`;}
function stopTest(message){if(!test)return;test=null;$('measure').disabled=false;$('stats').textContent=message;}
let pan=null;
function shot(target){
 const stone=target==='stone',aspect=camera.aspect;
 const distance=Math.max(3.25,3.65/aspect);
 const y=4.65,z=entryStand.root.position.z+distance;
 const end={x:0,y,z,pitch:Math.atan2(stone?2.12-y:4.65-y,distance),yaw:0};
 keys.clear();drag=null;
 pan={start:performance.now(),from:{...camera.position,pitch,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw))},end};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)moveShot(Infinity);
 wake();
}
function moveShot(now){
 if(!pan)return;
 const {from,end,start}=pan,t=T.MathUtils.clamp((now-start)/680,0,1);
 const at=k=>T.MathUtils.lerp(from[k],end[k],t*t*(3-2*t));
 camera.position.set(at('x'),at('y'),at('z'));pitch=at('pitch');yaw=at('yaw');
 if(end.fov){camera.fov=at('fov');camera.updateProjectionMatrix()}
 if(t===1)pan=null;
}
function wake(){if(!frame&&!dead&&!document.hidden)frame=requestAnimationFrame(tick);}
let lastFrame=0;
function tick(now){frame=0;const dt=Math.min(.05,last?(now-last)/1000:0);last=now;
 if(test){if(test.last&&now-test.start>1000)test.samples.push(now-test.last);test.last=now;yaw=test.yaw+Math.sin((now-test.start)/1800)*.2;if(now-test.start>=10000){const a=test.samples.sort((a,b)=>a-b),mean=a.reduce((s,x)=>s+x,0)/a.length;stopTest(`${(1000/mean).toFixed(0)} observed FPS · ${a[Math.floor(a.length*.95)].toFixed(1)} ms 95th-percentile frame interval.\nHall and one flower hologram.`);}}
 const rolling=secret?.active&&secret.stage===3;
 const step=rolling&&lastFrame?Math.min(1,(now-lastFrame)/1000):dt;
 lastFrame=rolling?now:0;
 moveShot(now);dais?.update(step);if(grit)grit.update(step,dais.state,renderer.domElement.height);scanner?.update(dt);celebration?.update(dt);
 if((previewReveal&&!flight)||flight?.focused||secret?.active||memory?.active||question?.typing||question?.practicing||celebration?.active)keys.clear();if(!flight)memory?.inspect(camera);if(!memory?.locked&&pendingQuestion&&scanner.phase==='ready'&&admission?.prepared){pendingQuestion=false;question.open(admission.attemptId);}
 const f=(keys.has('w')?1:0)-(keys.has('s')?1:0),s=(keys.has('d')?1:0)-(keys.has('a')?1:0),len=Math.hypot(f,s)||1;
 if((f||s)&&document.body.classList.contains('reading-decree'))view('dais');
 if(flight&&!pan&&!flight.focused){
  if(f||s){
   const p=camera.position;
   p.x=T.MathUtils.clamp(p.x+(-Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*5/len,-8.6,8.6);
   p.z=T.MathUtils.clamp(p.z+(-Math.cos(yaw)*f-Math.sin(yaw)*s)*dt*5/len,-20,22);
   const r=Math.hypot(p.x,p.z+16);
   if(r<5.8){p.x*=5.8/(r||1);p.z=-16+(p.z+16)*5.8/(r||1)}
  }
  const height=HOVER_HEIGHT+flightHeight(camera.position.x,camera.position.z);
  const lift=Number(keys.has('r'))-Number(keys.has('f'));
  if(lift){flight.manual=true;flight.leveling=false;camera.position.y=T.MathUtils.clamp(camera.position.y+lift*dt*4,Math.max(1.8,height-2),16.4)}
  if(flight.manual){camera.position.y=Math.max(camera.position.y,height-2)}
  else if(f||s||flight.leveling){
   camera.position.y=T.MathUtils.damp(camera.position.y,height,9,dt);
   flight.leveling=Math.abs(camera.position.y-height)>.015;
  }
 }else if(!flight&&!secret?.inHall&&!document.body.classList.contains('reading-decree')){
 if(f||s){watchingDais=false;document.body.classList.remove('reading-mosaic','reading-study');}camera.position.x+=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*4/len;
 camera.position.z+=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*dt*4/len;
 camera.position.x=T.MathUtils.clamp(camera.position.x,-8.3,8.3);camera.position.z=T.MathUtils.clamp(camera.position.z,-17.5,22.5);
 const dx=camera.position.x,dz=camera.position.z-daisZ,distance=Math.hypot(dx,dz);
 if(distance<daisRadius){camera.position.x=distance?dx/distance*daisRadius:0;camera.position.z=daisZ+(distance?dz/distance*daisRadius:daisRadius);}
 hall?.constrain?.(camera.position);
 if(!alcove&&(f||s)&&!pan&&!question?.active){
  const target=HOVER_HEIGHT+flightHeight(camera.position.x,camera.position.z);
  camera.position.y=T.MathUtils.damp(camera.position.y,target,12,dt);
 }
 library?.constrain(camera.position);entryStand?.constrain(camera.position);if(question?.typing&&camera.position.distanceTo(entryStand.root.position)>9)question.blur();
 }
 if(keys.has('arrowleft'))yaw+=dt;if(keys.has('arrowright'))yaw-=dt;
 if(keys.has('arrowup'))pitch=Math.min(1.15,pitch+dt*.7);if(keys.has('arrowdown'))pitch=Math.max(-.7,pitch-dt*.7);
 if(secret){
  const revealing=secret.active;
  secret.update(step,dais.state,camera);
  if(revealing){pitch=camera.rotation.x;yaw=camera.rotation.y;keys.clear();pan=null}
 }
 paint(true);if(flight?.leveling||pan||secret?.active||keys.size||test||grit?.active||dais?.busy||scanner?.busy||celebration?.active)wake();else{last=0;window.beeMetrics?.idle?.();}
}
function view(name){watchingDais=false;pan=null;keys.clear();stopTest('View changed.');camera.position.set(name==='end'?6.2:0,HOVER_HEIGHT,name==='entrance'?21.5:name==='middle'?0:-20);yaw=name==='end'?Math.PI:0;pitch=-.07;if(!alcove){
  camera.fov=name==='entrance'?76:62;camera.updateProjectionMatrix();
  if(!liveScan)document.body.classList.toggle('reading-study',name==='copybook'||name==='scholars'||name==='gallery'||name==='library'||name==='keepsakes');
  if(name==='copybook'){
   camera.position.set(8.25,10.83,3.97);yaw=-Math.PI/2;pitch=-1.12;
   camera.fov=Math.max(45,2*Math.atan(.47/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();
  }
  if(name==='scholars'){
   camera.position.set(6.26,11.26,4.82);yaw=-1.28;pitch=-.566;
   camera.fov=Math.max(54,2*Math.atan(.565/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();
  }
  if(name==='gallery'){
   camera.position.set(-8.24,10.89,3.57);yaw=-2.092;pitch=-.215;
   camera.fov=Math.max(74,2*Math.atan(.71/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();
  }
  if(name==='keepsakes'){
   camera.position.set(-8.25,landing+3.7,.45);yaw=2.04;pitch=-.056;
   camera.fov=Math.max(38,2*Math.atan(.36/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();
  }
  if(!liveScan)document.body.classList.toggle('reading-mosaic',name==='mosaic');
  if(name==='mosaic'){camera.position.set(0,11.8,6);yaw=0;pitch=-1.36;camera.fov=2*Math.atan(Math.max(.665,.6/camera.aspect))*180/Math.PI;camera.updateProjectionMatrix()}
  if(!liveScan)document.body.classList.toggle('reading-decree',name==='decree');
  if(name==='decree'){camera.position.set(0,4.05,-18.6);yaw=pitch=0;camera.fov=2*Math.atan(Math.max(1.07,.81/camera.aspect))*180/Math.PI;camera.updateProjectionMatrix()}
  if(name==='renew'){
   camera.position.set(-2.45,4.3,3.24);yaw=1.14;pitch=-.04;
   camera.fov=Math.max(65,2*Math.atan(.32/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();
  }
  if(name==='capital'){camera.position.set(-4.98,6.18,2.04);yaw=1.14;pitch=.15;camera.fov=Math.max(43,2*Math.atan(.49/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix()}
  if(name==='entrance'){camera.position.z=17;pitch=.405}
  if(name==='middle'){camera.position.set(0,7,15);pitch=-.76}
 }if(alcove&&name==='entrance')camera.position.set(0,HOVER_HEIGHT,2.8);if(name==='question'){camera.position.set(0,innerWidth<700?4.8:4.1,innerWidth<700?-.2:-3);yaw=0;pitch=innerWidth<700?-.08:-.14;}if(name==='library'){camera.position.set(-5.27,landing+4.12,6.22);yaw=1.21;pitch=-.21;camera.fov=Math.max(55,2*Math.atan(.56/camera.aspect)*180/Math.PI);camera.updateProjectionMatrix();}if(name==='dome'){camera.position.set(0,HOVER_HEIGHT,1.2);pitch=1.34;}if(name==='scanner'){camera.position.set(innerWidth<700?-.5:0,innerWidth<700?4.1:3.5,innerWidth<700?.9:-2.5);yaw=0;pitch=innerWidth<700?-.16:-.08;}if(name==='dais'){camera.position.set(0,5.1,innerWidth<700?-3:-6.7);pitch=-.32;}if(name==='machine-flower'||name==='machine-keys'){
  const flower=name==='machine-flower';
  camera.position.set(0,flower?4.66:5.38,flower?-5.9:-4.2);
  yaw=0;pitch=flower?-.046:-.735;
  camera.fov=Math.min(110,Math.max(flower?39:50,2*Math.atan((flower?.36:.64)/camera.aspect)*180/Math.PI));
  camera.updateProjectionMatrix();
 }
 if(name==='machine'){
  camera.position.set(0,4.75,-2.9);
  yaw=0;pitch=-.062;
  camera.fov=Math.min(112,Math.max(49,2*Math.atan(.49/camera.aspect)*180/Math.PI));
  camera.updateProjectionMatrix();
 }
 memory?.inspect(camera);paint();}
function resize(){if(!renderer)return;renderer.setPixelRatio(Math.min(devicePixelRatio,Number($('quality').value)));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();paint();}
try{
 if(!liveScan){document.title='Grand Hall architectural study · Planet Ten';document.querySelector('header h1').textContent='The grand Hall.';document.querySelector('header small').textContent='PLANET TEN · ARCHITECTURAL STUDY';}
 try{const saved=localStorage.getItem('planet-ten-graphics');if(['1','1.5'].includes(saved))$('quality').value=saved;}catch{}
 renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:true,powerPreference:'low-power'});renderer.localClippingEnabled=alcove;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 scene=new T.Scene();scene.background=new T.Color('#84748d');camera=new T.PerspectiveCamera(62,1,.1,110);materials=await bayMaterials(renderer);scene.environment=materials.environment.texture;scene.environmentIntensity=.7;
 scene.add(new T.HemisphereLight('#f2e6ff','#6e5460',1.6));const sun=new T.DirectionalLight('#ffe3b0',2.8);sun.position.set(0,14,-18);scene.add(sun);const fill=new T.DirectionalLight('#bdc9ff',.8);fill.position.set(9,6,-8);scene.add(fill);
 if(!alcove){
 const studyLight=new T.PointLight('#ffc05e',30,8);studyLight.position.set(-9.6,landing+4,4);scene.add(studyLight);
 library=createLibrary(materials,studyLight,paint);scene.add(library.root);desks=forgottenScholars(scene,library.surfaces,materials);document.body.dataset.libraryBooks=library.bookCount;}roomMaterials=alcove?hutchMaterials(materials):materials;hall=alcove?createAlcove(roomMaterials):createHall(materials,paint);scene.add(hall.mesh);
 if(!alcove){
  tablets=installTablets(scene);
  const sample=!liveScan&&new URLSearchParams(location.search).get('view')==='seals';
  tablets.set(sample?{found:['ruin','injustice','cheat','remember','villainous','hope','acolyte'],mastered:['ruin','injustice','remember','acolyte']}:entryState?.lore);
 }daylight=hallDaylight(scene,hall,alcove);dais=createDais(roomMaterials,{platformScale:alcove?.62:1,platformHeight:alcove?1.6:1,positionZ:daisZ});scene.add(dais.root);
 if(alcove){
  grit=stoneMotion(dais.root);
  const demoWall=!liveScan&&new URLSearchParams(location.search).get('room')==='vestibule';
  secret=secretWall({scene,materials,m:roomMaterials,stage:demoWall?0:Math.min(2,Math.floor((entryState?.completedWords||0)/10)),wake,grit,dais});
  // Keep the lamp alive without running continuous frames on idle devices.
  const flicker=setInterval(()=>{if(!dead&&!frame&&!document.hidden&&!secret.active&&document.hasFocus()){secret.update(.2,dais.state,camera);paint()}},200);
  window.addEventListener('pagehide',()=>{clearInterval(flicker);secret.dispose();grit.dispose()},{once:true});
  const enable=()=>grit.unlock();
  window.addEventListener('pointerdown',enable,{once:true});
  window.addEventListener('keydown',enable,{once:true});
  const effects=document.createElement('label');effects.textContent='Stone sounds ';
  const volume=document.createElement('input');volume.type='range';volume.min=0;volume.max=100;volume.value=48;
  volume.oninput=()=>grit.setVolume(Number(volume.value)/100);effects.append(volume);
  $('diagnostics').querySelector('label').after(effects);
 }entryStand=createEntryStand(roomMaterials,!alcove);scene.add(entryStand.root);scanner=entryStand;dais.load.then(()=>{if(!dead)paint();});if(!alcove){finish=createHallFinish(materials,hall.source);scene.add(finish.root);scholars=scholarsLight(scene,{repaint:paint});const applyFinish=value=>{dais.awaken(value===1?1:0);hall.banner.fall(0);finish.set(value);library.set(value);hall.source.userData.restoreGlass(value);hall.bees.set(value);hall.banner.set(value===1?1:value*.76);hall.mosaic.set(value);hall.gallery.set(value);desks.set(value);daylight.set(value);void scholars.set(Math.round(value*100));sun.intensity=1.7+value*1.1;scene.environmentIntensity=.48+value*.22;document.body.dataset.restoration=String(Math.round(value*100));paint();};revival=hallRevival({scene,hall,dais,paint,view,applyFinish,reduced:reducedAir});applyFinish(liveScan?hallRestoration(entryState?.restorationWins||0).restored:([0,.25,.5,.75,1].find(t=>String(t)===new URLSearchParams(location.search).get('restoration'))??1));if(!liveScan){const label=document.createElement('label');label.className='hall-finish-choice';label.textContent='Hall appearance ';const select=document.createElement('select');select.setAttribute('aria-label','Hall appearance');select.innerHTML='<option value="0">Forgotten</option><option value="0.25">First repairs</option><option value="0.5">Half restored</option><option value="0.75">Nearly restored</option><option value="1">Glorious</option>';select.value=String(Number(document.body.dataset.restoration)/100);select.onchange=()=>applyFinish(Number(select.value));label.append(select);document.querySelector('header').append(label);
 const movie=document.createElement('button');movie.textContent='Grand reveal';movie.onclick=()=>location.assign('?view=reveal');$('entrance').after(movie);
 const repairs=document.createElement('button');repairs.textContent='Restore Hall';repairs.onclick=()=>location.assign('?view=restore');movie.after(repairs);
 const shelf=document.createElement('button');shelf.textContent='Keepsakes';shelf.id='keepsakes';shelf.onclick=()=>view('keepsakes');$('library').after(shelf);
 const gallery=document.createElement('button');gallery.textContent='Gallery';gallery.id='gallery';gallery.onclick=()=>view('gallery');shelf.after(gallery);
 const desksView=document.createElement('button');desksView.textContent='Scholars';desksView.id='scholars';desksView.onclick=()=>view('scholars');gallery.after(desksView);
 const page=document.createElement('button');page.textContent='Copybook';page.id='copybook';page.onclick=()=>view('copybook');desksView.after(page);
 const mosaic=document.createElement('button');mosaic.textContent='Mosaic';mosaic.id='mosaic';mosaic.onclick=()=>view('mosaic');$('dome').after(mosaic);
 const decree=document.createElement('button');decree.textContent='Royal decree';decree.id='decree';decree.onclick=()=>view('decree');$('dome').after(decree);
 const capital=document.createElement('button');capital.textContent='Column bee';capital.id='capital';
 capital.onclick=()=>view('capital');$('dome').after(capital);}}if(!alcove&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const frustum=new T.Frustum(),vp=new T.Matrix4();
  let lastAir=0;
  const breeze=setInterval(()=>{
   if(dead||document.hidden||memory?.active||question?.busy)return;
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const billow=hall.banner.root.visible&&frustum.intersectsObject(hall.banner.root.children[0]);
   const now=performance.now();
   if(billow)hall.banner.flutter(now/1000);
   const pulse=frustum.intersectsObject(hall.mosaic.floor)&&hall.mosaic.animate(now);
   const drifting=!liveScan&&document.hasFocus()&&!question?.typing&&now-lastAir>=95;
   if(!frame&&(pulse||billow||drifting)){lastAir=now;paint()}
  },50);
  window.addEventListener('pagehide',()=>clearInterval(breeze),{once:true});
 }resize();const requestedView=new URLSearchParams(location.search).get('view');
 view(!liveScan&&!alcove&&['copybook','scholars'].includes(requestedView)?requestedView:!liveScan&&!alcove&&new URLSearchParams(location.search).get('view')==='gallery'?'gallery':!liveScan&&!alcove&&new URLSearchParams(location.search).get('view')==='keepsakes'?'keepsakes':!liveScan&&!alcove&&new URLSearchParams(location.search).get('view')==='study'?'library':!liveScan&&!alcove&&new URLSearchParams(location.search).get('view')==='mosaic'?'mosaic':!liveScan&&!alcove&&new URLSearchParams(location.search).get('view')==='decree'?'decree':!liveScan&&new URLSearchParams(location.search).get('view')==='bee'?'capital':'entrance');if(!liveScan&&!alcove&&requestedView==='seals'){camera.position.set(0,4.1,10);yaw=Math.PI;pitch=0;}
 await renderer.compileAsync(scene,camera);paint();$('loading').hidden=true;document.body.dataset.ready='true';
 question=createHallQuestion({dais,shot,focus(){stopTest('Testing at the stone.');paint();},wake,paint,onComplete(){void admission?.restore();},async onCelebrate(result,options){if(options.fresh)view('scanner');await celebration.play(result,options);
 if(revival&&liveScan&&options.fresh&&result.status==='perfect')await revival.win(entryState.restorationWins,admission?.restorationWins);
 if(secret&&options.fresh&&result.status==='perfect'){
  const latest=await hallJourney(new URLSearchParams(location.search).get('bee')||'preview','status').catch(()=>null);
  if(latest&&Number.isFinite(latest.completedWords)){
   const stage=latest.hallUnlocked?3:Math.min(2,Math.floor(latest.completedWords/10));
   watchingDais=true;
   try{await secret.show(stage);if(stage===3)await enterFlight(secret.library,false)}finally{watchingDais=false}
  }
 }},async onReturn(result){const bee=new URLSearchParams(location.search).get('bee')||'preview';const response=await fetch('/api/player-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'next-garden',bee,attemptId:result.attemptId}),signal:AbortSignal.timeout(90000)});const data=await response.json();if(!response.ok)throw Error(data.error||'Could not prepare the next garden. Try again.');location.href=gardenRoute+encodeURIComponent(bee);}});
 if(library&&(liveScan||new URLSearchParams(location.search).get('memory')==='1'||new URLSearchParams(location.search).get('view')==='study'))memory=createLibraryMemory({library,materials,activated:!!entryState?.libraryActivated,demo:!liveScan,bee:new URLSearchParams(location.search).get('bee')||'preview',onChange:paint,onBegin(){keys.clear();drag=null;stopTest('Library memory.');},async onComplete(){await admission?.restore();paint();}});
 celebration=createHallCelebration({scene,dais,wake,paint,platformScale:alcove?.62:1,platformHeight:alcove?1.6:1,positionZ:daisZ,announce:message=>question.announce(message)});
 $('begin-question').onclick=()=>{if(memory?.locked){view('library');return;}if(admission?.attemptId&&!scanner.busy&&!dais.busy)question.open(admission.attemptId);};
 for(const name of ['entrance','middle','end','dome','dais','scanner','library'])$(name).onclick=()=>view(name);
 function animateScan(){pendingQuestion=true;scanner.start(matchMedia('(prefers-reduced-motion: reduce)').matches);paint();wake();}
 if(liveScan&&!alcove)$('library').style.display='inline-block';
 if(liveScan){document.title=alcove?'The old vestibule · Planet Ten':'Hall of Champions · Planet Ten';document.body.dataset.room=alcove?'alcove':'grand-hall';document.querySelector('header small').textContent='PLANET TEN · THE OLD SPELLING HALL';document.querySelector('header h1').textContent=alcove?'The old vestibule.':'The Hall of Champions.';$('scene').setAttribute('aria-label','Walkable old vestibule. WASD to fly, drag to look. Approach the stone to spell.');dais.setProjectionVisible(false);admission=connectAdmission({animate:animateScan,onChange:()=>{if(!dead){if(admission?.lore)tablets?.set(admission.lore);paint();}}});document.body.classList.add('world-testing');$('scanner').textContent='Testing station';$('scan').textContent='Use testing station';$('turn').hidden=true;$('sockets').closest('label').hidden=true;document.querySelector('header p').textContent='A quiet place to remember the flowers’ wisdom.';document.querySelector('#diagnostics p:last-of-type').textContent='Use the stone to scan your seeds, spell, and practise. Escape returns from typing to movement.';const back=document.createElement('a');back.textContent='Garden';back.href=gardenRoute+encodeURIComponent(new URLSearchParams(location.search).get('bee')||'preview');document.querySelector('nav').append(back);void admission.restore();}
 async function scan(){if(memory?.locked){view('library');return;}if(memory?.active)return;if(dais.busy||question?.busy)return;if(liveScan){if(question?.complete)await admission.restore();if(admission.prepared){question.open(admission.attemptId);return;}if(admission.required){question.beginRitual(admission.lastResultId);return;}void admission.scan();return;}if(scanner.start(matchMedia('(prefers-reduced-motion: reduce)').matches)){paint();wake();}}
 $('scan').onclick=scan;
 const help=document.createElement('p');help.id='station-help';help.hidden=true;help.setAttribute('role','status');document.body.append(help);
 const ray=new T.Raycaster(),pointer=new T.Vector2();let tap=null;
 function enterFlight(room,replay,returning=false){
  return new Promise(done=>{
   const css=document.getElementById('reveal-only');css?.remove();
   if(!memory)memory=createLibraryMemory({library:room,materials,activated:!!entryState?.libraryActivated,demo:!liveScan,bee:new URLSearchParams(location.search).get('bee')||'preview',onChange:paint,onBegin(){keys.clear();drag=null},onComplete:paint});
   const canvas=$('scene');
   function move(end){
    keys.clear();drag=null;flight.leveling=false;
    const delta=yaw-end.yaw;
    pan={start:performance.now(),from:{...camera.position,pitch,fov:camera.fov,yaw:end.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))},end};
    if(reducedAir)moveShot(Infinity);
    wake();
   }
   function leave(){
    if(memory.active)return;
    if(replay){location.href='?view=reveal';return}
    flight.dispose();flight=null;keys.clear();pan=null;if(returning)view(memory.locked?'library':'scanner');done();
   }
   flight=exploreStudy({library:room,camera,memory,move,leave,replay,returning,canvas,reduced:reducedAir});
   for(const b of document.querySelectorAll('#study-flight [data-move]')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);wake()};
    for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(b.dataset.move));
   }
   const idle=setInterval(()=>{
    if(!flight||dead){clearInterval(idle);return}
    if(!reducedAir&&!frame&&!document.hidden&&!memory.active&&!flight.focused&&memory.locked&&document.hasFocus())paint();
   },100);
   window.addEventListener('pagehide',()=>{clearInterval(idle);flight?.dispose()},{once:true});
   document.body.dataset.room='grand-hall';
   paint();wake();
  });
 }
 function hitAt(e){pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(pointer,camera);if(flight)return flight.hit(ray);const desk=memory?.hit(ray),stone=entryStand.hit(ray);return desk&&(!stone||desk.distance<stone.distance)?desk:stone;}
 function use(action){if(flight){flight.inspect(action);return}if(previewReveal||secret?.active||memory?.active)return;if(action==='library-memory'){void memory?.activate();return;}if(memory?.locked){view('library');return;}if(!action||['payment','scanning'].includes(scanner.phase)||admission?.busy)return;
  if(action==='scan')scan();
  else if(!question.active&&(admission?.prepared||admission?.lastResultId))question.open(admission.attemptId||admission.lastResultId);
  else if(question?.active)question.activate(action);
  entryStand.press(action);paint();wake();
 }
 $('scene').addEventListener('pointerdown',e=>{tap={x:e.clientX,y:e.clientY};});
 $('scene').addEventListener('pointerup',e=>{const start=tap;tap=null;if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>6)return;const hit=hitAt(e);if(hit?.action){if(hit.distance>10.5){help.hidden=false;help.textContent='Move closer to the stone.';return;}use(hit.action);}});
 $('scene').addEventListener('pointermove',e=>{const hit=hitAt(e);$('scene').style.cursor=hit?.action&&hit.distance<=10.5?'pointer':'';});
 window.addEventListener('keydown',e=>{if(flight){
  if(memory.active)return;
  if(e.key==='Escape')flight.back();
  if(e.key.toLowerCase()==='e'&&document.activeElement===$('scene')){
   const hit=hitAt({clientX:innerWidth/2,clientY:innerHeight/2});
   if(hit)flight.inspect(hit.action);
  }
  return;
 }if(e.key==='Escape'&&question?.typing){question.blur();$('scene').focus({preventScroll:true});paint();}if(e.key.toLowerCase()==='e'&&!question?.typing&&document.activeElement===$('scene')){if(memory?.locked&&memory.near(camera)){e.preventDefault();void memory.activate();return;}const d=camera.position.distanceTo(entryStand.root.position);if(d<10.5){e.preventDefault();use(admission?.prepared||admission?.lastResultId?'type':'scan');}}});
 $('turn').onclick=()=>{stopTest('Check stopped for the dais preview.');if(dais.next(matchMedia('(prefers-reduced-motion: reduce)').matches)){paint();wake();}};
 if(previewReveal){
  const start=document.createElement('button');start.textContent='Watch the Grand Reveal';
  start.style.cssText='position:fixed;bottom:10%;left:50%;transform:translateX(-50%);z-index:2000;padding:16px 24px;background:#ffe1a0;color:#281525;border:2px solid #bd863a;border-radius:12px;font:bold 18px Georgia;white-space:nowrap';
  const css=document.createElement('style');css.id='reveal-only';css.textContent='#watch-reveal[hidden]{display:none!important} body>:not(#scene):not(.reveal-layer):not(#loading):not(#watch-reveal){display:none!important}';
  start.id='watch-reveal';document.head.append(css);document.body.append(start);
  camera.position.set(3.26,3.25,-8.45);yaw=.49;pitch=-.235;dais.setProjectionVisible(false);paint();
  start.onclick=async()=>{
   if(secret.stage===3){location.reload();return}
   start.hidden=true;grit.unlock();keys.clear();pan=null;drag=null;
   await secret.show(3);start.remove();void enterFlight(secret.library,true);
  };
 }
 if(!liveScan&&alcove&&!previewReveal&&new URLSearchParams(location.search).get('room')==='vestibule'){
  const demo=$('turn');demo.hidden=false;demo.textContent='Turn the dais';
  demo.style.display='inline-block';$('scanner').after(demo);
  const reveal=document.createElement('button');reveal.textContent='Preview wall';reveal.style.display='inline-block';demo.after(reveal);
  reveal.onclick=async()=>{
   if(secret.active||dais.busy||scanner.busy||question?.active||question?.typing)return;
   if(secret.stage===3){location.reload();return}
   grit.unlock();watchingDais=true;keys.clear();pan=null;reveal.disabled=true;
   await secret.show(secret.stage+1);
   if(secret.stage===3)demo.style.display='none';
   reveal.disabled=false;reveal.textContent=['Preview wall','Next crack','Reveal Hall','Reset preview'][secret.stage];
  };
  demo.onclick=()=>{
   if(secret.active||secret.stage===3)return;
   if(dais.busy||scanner.busy||question?.active||question?.typing)return;
   watchingDais=true;grit.unlock();keys.clear();pan=null;
   camera.position.set(3.26,3.05,-8.45);yaw=.49;pitch=-.235;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   dais.turnTo((dais.state.index+1)%dais.state.count,reduced);
   if(!reduced)grit.update(0,dais.state,renderer.domElement.height);
   paint();wake();
  };
 }
 $('sockets').onchange=()=>{dais.setCount(Number($('sockets').value));paint();};
 $('quality').onchange=()=>{stopTest('Graphics changed.');try{localStorage.setItem('planet-ten-graphics',$('quality').value);}catch{}resize();};
 $('measure').onclick=()=>{keys.clear();test={start:performance.now(),last:0,samples:[],yaw};$('measure').disabled=true;$('stats').textContent='Measuring a 10-second look around…';wake();};
 const canvas=$('scene');canvas.addEventListener('pointercancel',()=>tap=null);canvas.addEventListener('pointerdown',e=>{if((previewReveal&&!flight)||flight?.focused||memory?.active||secret?.active)return;stopTest('Check stopped for camera control.');drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});});canvas.addEventListener('pointermove',e=>{if(!drag)return;pan=null;yaw-=(e.clientX-drag.x)*.004;pitch=T.MathUtils.clamp(pitch-(e.clientY-drag.y)*.003,-.7,1.15);drag={x:e.clientX,y:e.clientY};paint();});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=null);
 if(liveScan&&library){
  $('library').onclick=()=>{
   if(flight||memory.active||question?.active||scanner.busy||celebration.active)return;
   view('library');void enterFlight(library,false,true);
  };
 }
 if(!liveScan&&!alcove&&requestedView==='restore')revival.preview();
 if(!liveScan&&!alcove&&requestedView==='machine')machineLab({dais,view,wake,paint});
 if(!liveScan&&directFlight&&library){view('library');dais.setProjectionVisible(false);void enterFlight(library,true)}
 const valid=new Set(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown']);window.addEventListener('keydown',e=>{if(flight?.focused||memory?.active||question?.typing||question?.practicing||celebration?.active||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||(!valid.has(e.key.toLowerCase())&&!(flight&&['r','f'].includes(e.key.toLowerCase()))))return;e.preventDefault();stopTest('Check stopped for walking.');keys.add(e.key.toLowerCase());wake();});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 for(const b of document.querySelectorAll('[data-move]')){b.onpointerdown=e=>{if(memory?.active)return;stopTest('Check stopped for walking.');b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);wake();};for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(b.dataset.move));}
 function pause(){lastFrame=0;grit?.quiet();window.beeMetrics?.idle?.();keys.clear();drag=null;stopTest('Check stopped while the window was inactive.');cancelAnimationFrame(frame);frame=0;last=0;}
 window.addEventListener('blur',pause);window.addEventListener('focus',()=>{paint();if(pan||secret?.active||grit?.active||dais?.busy||scanner?.busy||celebration?.active)wake();});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{paint();if(pan||secret?.active||grit?.active||dais?.busy||scanner?.busy)wake();}});window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();dead=true;tablets?.dispose();revival?.dispose();grit?.dispose();daylight?.dispose();scholars?.dispose();$('loading').hidden=false;$('loading').textContent='Graphics paused. Reload to reopen the Hall.';});
 window.addEventListener('pagehide',()=>{pause();dead=true;revival?.dispose();daylight?.dispose();scholars?.dispose();const gs=new Set(),ms=new Set();hall.source.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.material)ms.add(o.material);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());hall.mesh.traverse(o=>o.isInstancedMesh&&o.dispose());hall.dispose?.();memory?.dispose();finish?.dispose();roomMaterials?.dispose?.();dais?.dispose();entryStand?.dispose();desks?.dispose();library?.dispose();celebration?.dispose();question?.dispose();materials.textures.forEach(t=>t.dispose());materials.environment.dispose();renderer.dispose();});
}catch(e){console.error(e);$('loading').textContent='The Hall could not load. Please reload with other graphics-heavy tabs closed.';}
