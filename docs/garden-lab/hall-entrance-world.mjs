import {scholarsLight} from './scholars-light.mjs';
import * as T from 'three';
import {createBeeArchitecture} from './hall-bee-architecture.mjs';
import {createHallField} from './hall-field.mjs';
import {breachCentre,daisCentre} from './hall-age.mjs';
import {hallRestoration} from './hall-restoration.mjs';

// The Hall is a destination scene. Wallets, seed checks and admission live outside WebGL.
export async function createHallEntrance(canvas,onFailure,{restorationWins=0}={}){
 const {restored,wear}=hallRestoration(restorationWins);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.1,180),textures=new Set();
 scene.fog=new T.FogExp2('#373249',.006);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let seed=461;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 const texture=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.add(t);return t;};
 const sky=texture(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#080f2c');g.addColorStop(.5,'#413958');g.addColorStop(.8,'#a07e87');g.addColorStop(1,'#b69b98');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<1700;i++){c.fillStyle=i%3?'#dddaf1':'#a5ede3';c.globalAlpha=.25+rand()*.7;c.beginPath();c.arc(rand()*w,rand()*h*.68,.3+rand(),0,7);c.fill();}c.globalAlpha=1;});
 sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;
 scene.add(new T.HemisphereLight('#d8dff4','#514353',1.05));
 const sunlight=new T.DirectionalLight('#ffe0bd',3.4);sunlight.position.set(-20,28,18);scene.add(sunlight);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 sunlight.castShadow=true;sunlight.shadow.mapSize.set(2048,2048);Object.assign(sunlight.shadow.camera,{left:-24,right:24,top:28,bottom:-24,near:1,far:100});sunlight.target.position.set(0,8,-10);scene.add(sunlight.target);sunlight.shadow.normalBias=.055;sunlight.shadow.bias=-.00015;
 const cool=new T.DirectionalLight('#a4d6ea',.65);cool.position.set(18,16,-24);scene.add(cool);
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.85,...extra});
 const box=new T.BoxGeometry(1,1,1),hex=new T.CylinderGeometry(1,1,1,6),sphere=new T.SphereGeometry(1,12,8);
 function mesh(geo,material,x,y,z,sx=1,sy=1,sz=1,parent=scene){const o=new T.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 function block(material,x,y,z,w,h,d,parent){return mesh(box,material,x,y,z,w,h,d,parent);}
 function line(points,color='#a0c6b6',opacity=.5,parent=scene){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));const o=new T.Line(g,new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));parent.add(o);return o;}
 const marbleImage=await new T.TextureLoader().loadAsync('/spelling-bee/assets/hall/ivory-marble.webp');
 marbleImage.colorSpace=T.SRGBColorSpace;marbleImage.wrapS=marbleImage.wrapT=T.RepeatWrapping;marbleImage.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.add(marbleImage);
 const {stone,pale,gold,green,lit,columns,doors,age}=createBeeArchitecture({scene,texture,rand,restored,marbleImage});
 const field=await createHallField(scene,{stone,texture});
 field.update(0,!reduced.matches);
 // Vines occupy the outside pillars. Leaves and tiny flowers share two draw calls.
 const leafGeo=new T.SphereGeometry(1,8,5),leafMat=mat('#ffffff'),petalMat=mat('#ffffff',{emissive:'#424a46',emissiveIntensity:.4});
 const leaves=new T.InstancedMesh(leafGeo,leafMat,1200),flowers=new T.InstancedMesh(leafGeo,petalMat,1000);scene.add(leaves,flowers);let lc=0,fc=0;const dummy=new T.Object3D();
 function stamp(batch,index,x,y,z,sx,sy,sz,angle,color){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(.3,angle*.4,angle);dummy.updateMatrix();batch.setMatrixAt(index,dummy.matrix);batch.setColorAt(index,new T.Color(color));}
 for(const side of [-1,1]){
  const points=[];for(let i=0;i<=75;i++){const y=1.2+i*.135,x=side*11.5+Math.sin(i*.23)*.8,z=Math.cos(i*.23)*.8;points.push(new T.Vector3(x,y,z));
   stamp(leaves,lc++,x,y,z,.15,.4,.065,side+i*.55,i%2?'#547c6d':'#7e9680');
   if(i%9===0)for(let k=0;k<5;k++){const a=k*1.257;stamp(flowers,fc++,x+Math.sin(a)*.18,y+Math.cos(a)*.18,z+.15,.11,.2,.045,-a,'#e9c1cc');}
  }
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),90,.055,5,false),green,0,0,0);
 }
 leaves.count=lc;flowers.count=fc;
 // Cobwebs stretch from capitals into the cornice rather than floating in space.
 for(const [x,y,z]of [[-8,10.5,.55],[8,10.5,.55],[-3.2,10,-2.5]]){
  const corner=[x,y,z];for(let i=0;i<6;i++){const a=i*Math.PI/10;line([corner,[x+Math.cos(a)*1.8,y-Math.sin(a)*1.8,z]],'#d3cfb8',.22*wear);}
  for(let r=.4;r<1.8;r+=.35){const points=[];for(let i=0;i<6;i++){const a=i*Math.PI/10;points.push([x+Math.cos(a)*r,y-Math.sin(a)*r,z]);}line(points,'#ddd9bf',.2*wear);}
 }
 const dustBunny=mat('#887f76');for(let i=0;i<20;i++){const puff=mesh(sphere,dustBunny,(i%2?1:-1)*(3.7+rand()*8),1.15,-rand()*22,.1+rand()*.15,.06,.12);puff.scale.multiplyScalar(.15+.85*wear);}
 const dustGeo=new T.BufferGeometry(),dustPositions=[];for(let i=0;i<110;i++)dustPositions.push((rand()-.5)*23,1+rand()*9,-rand()*24);
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(dustPositions,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:'#fff0cb',size:.035,transparent:true,opacity:.15+.4*wear}));scene.add(dust);
 const breachMoon=breachCentre.clone().add(breachCentre.clone().sub(daisCentre).multiplyScalar(2.2));
 const lunarMap=texture(256,128,(c,w,h)=>{c.fillStyle='#a2bbd4';c.fillRect(0,0,w,h);for(let i=0;i<180;i++){const x=rand()*w,y=rand()*h,r=1+rand()*11;c.fillStyle=i%2?'#53657c40':'#e3d9ed30';c.beginPath();c.ellipse(x,y,r,r*.65,0,0,7);c.fill();}});
 mesh(new T.SphereGeometry(6,32,24),new T.MeshBasicMaterial({map:lunarMap,color:'#c6dbff'}),breachMoon.x,breachMoon.y,breachMoon.z);
 const moon=mesh(new T.SphereGeometry(10,32,24),mat('#d1c1d6',{emissive:'#5c536c',emissiveIntensity:.6}),-27,25,-52);moon.rotation.z=.4;
 mesh(new T.SphereGeometry(3.2,24,16),mat('#cdb694',{emissive:'#71604f',emissiveIntensity:.5}),27,29,-62);
 // Grounded contact shading without costly real-time shadow maps.
 const shadow=texture(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);g.addColorStop(0,'#161524c0');g.addColorStop(1,'#16152400');c.fillStyle=g;c.fillRect(0,0,w,h);});
 const shadowMat=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false});
 for(const [x,z]of columns){const s=mesh(new T.PlaneGeometry(4,4),shadowMat,x,1.05,z);s.rotation.x=-Math.PI/2;}
 let active=false,disposed=false,paused=false,frame=0,lastPaint=0,drag=null,yaw=0,pitch=0,travel=0,target=0,settle=null,inspectingPath=false,inspectingDome=false;
 let shadowTravel=-1;
 const cameraPosition=new T.Vector3(),look=new T.Vector3();
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();paint();}
 function paint(animating=false){
  const dist=Math.max(32,16/(Math.tan(camera.fov*Math.PI/360)*camera.aspect));
  cameraPosition.set((1-travel)*7,7.3-travel*2.4,dist+(1.3-dist)*travel);
  camera.position.copy(cameraPosition);look.set(Math.sin(yaw)*14,10-4.6*travel+pitch*(8+travel*12),-4-Math.cos(yaw)*10);if(inspectingPath){camera.position.set(4.7,2.7,27.2);look.set(.6+Math.sin(yaw)*5,.35+pitch*3,20);}
  if(inspectingDome){camera.position.set(0,3.4,-19);look.copy(breachCentre);look.x+=Math.sin(yaw)*6;look.y+=pitch*6;}
  camera.lookAt(look);
  for(const {pivot,side}of doors)pivot.rotation.y=side*travel*1.45;
  if(Math.abs(travel-shadowTravel)>.015||travel===target&&travel!==shadowTravel){renderer.shadowMap.needsUpdate=true;shadowTravel=travel;}
  renderer.render(scene,camera);window.beeMetrics?.frame(animating===true);
 }
 function tick(time){frame=0;if(disposed||!active||document.hidden)return;
  if(!paused&&time-lastPaint>=33){const dt=Math.min(.05,(time-lastPaint)/1000);lastPaint=time;
   if(reduced.matches)travel=target;else travel+=Math.sign(target-travel)*Math.min(Math.abs(target-travel),dt*.3);
   if(!reduced.matches)dust.position.y=Math.sin(time*.00015)*.1;
   field.update(time/1000,!reduced.matches);age.update(time/1000,!reduced.matches);paint(true);if(Math.abs(travel-target)<.001&&settle){settle();settle=null;}
  }
  if(!paused&&(!reduced.matches||Math.abs(travel-target)>.001||settle))frame=requestAnimationFrame(tick);else window.beeMetrics?.idle?.();
 }
 function wake(){if(!disposed&&active&&!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
 function down(e){if(paused)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});}
 function move(e){if(!drag||paused)return;yaw=Math.max(-.65,Math.min(.65,yaw+(e.clientX-drag.x)*.003));pitch=Math.max(-.4,Math.min(.6,pitch-(e.clientY-drag.y)*.002));drag={x:e.clientX,y:e.clientY};paint();}
 function clear(){drag=null;}
 function key(e){if(paused||document.activeElement!==canvas||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){yaw=pitch=0;}else if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw=Math.max(-.65,Math.min(.65,yaw+(e.key==='ArrowLeft'?-.05:.05)));else pitch=Math.max(-.4,Math.min(.6,pitch+(e.key==='ArrowUp'?.04:-.04)));paint();}
 function visibility(){clear();if(document.hidden){cancelAnimationFrame(frame);frame=0;}else{lastPaint=performance.now();wake();}}
 function loss(e){e.preventDefault();active=false;cancelAnimationFrame(frame);onFailure();if(settle){settle();settle=null;}}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',clear);canvas.addEventListener('pointercancel',clear);canvas.addEventListener('lostpointercapture',clear);canvas.addEventListener('keydown',key);canvas.addEventListener('webglcontextlost',loss);window.addEventListener('resize',resize);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',wake);
 const scholars=scholarsLight(scene,{outside:true,repaint:()=>{if(!disposed)paint();}});void scholars.set(restorationWins);
 resize();await renderer.compileAsync(scene,camera);paint();
 return {activate(){active=true;wake();},inspectDome(){inspectingDome=true;inspectingPath=false;yaw=pitch=0;paint();wake();},inspectPath(){inspectingDome=false;inspectingPath=true;travel=target=0;yaw=pitch=0;paint();wake();},approach(){inspectingDome=false;inspectingPath=false;target=1;yaw=pitch=0;return new Promise(resolve=>{settle=resolve;wake();});},reset(){inspectingDome=false;inspectingPath=false;target=0;yaw=pitch=0;wake();},setPaused(value){paused=value;clear();if(!value)wake();},dispose(){disposed=true;scholars.dispose();cancelAnimationFrame(frame);if(settle)settle();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',clear);canvas.removeEventListener('pointercancel',clear);canvas.removeEventListener('lostpointercapture',clear);canvas.removeEventListener('keydown',key);canvas.removeEventListener('webglcontextlost',loss);window.removeEventListener('resize',resize);window.removeEventListener('blur',clear);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',wake);const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[])materials.add(m);});geometries.forEach(g=>g.dispose());materials.forEach(m=>{for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose();});textures.forEach(t=>t.dispose());renderer.dispose();}};
}
