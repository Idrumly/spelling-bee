import {alphabetClock} from './alphabet-clock.mjs?v=grand-1';
import {patina,chippedDrum,obstruction,travel} from './worn-rotor.mjs?v=grand-1';
import {flowerColour} from './flower-colours.mjs';
import {speciesSlugs} from './plant-catalog.mjs';
import * as T from 'three';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {instanceBays} from './hall-bay-geometry.mjs';
export const SOCKET_COUNT=20;
export function createDais(m,{platformScale=1,platformHeight=1,positionZ=-16}={}){
 const root=new T.Group(),fixed=new T.Group(),rotorSource=new T.Group();root.position.z=positionZ;
 const ownMaterials=[],ownTextures=[],ownGeometries=new Set();
 const stone=m.stone.clone();stone.color.set('#f1e4d1');stone.roughness=.46;stone.envMapIntensity=.8;ownMaterials.push(stone);
 const teal=new T.MeshStandardMaterial({color:'#164548',roughness:.3,metalness:.35});ownMaterials.push(teal);
 const dormant=new T.MeshStandardMaterial({color:'#282e30',roughness:.8});ownMaterials.push(dormant);
 const gold=m.gold.clone();gold.color.set('#e7cd92');gold.roughness=.34;ownMaterials.push(gold);
 const mesh=(parent,g,mat,x=0,y=0,z=0)=>{ownGeometries.add(g);const o=new T.Mesh(g,mat);o.position.set(x,y,z);parent.add(o);return o;};
 const rounded=(radius,bottom,top)=>new T.LatheGeometry([new T.Vector2(0,bottom),new T.Vector2(radius-.06,bottom),new T.Vector2(radius,bottom+.05),new T.Vector2(radius,top-.06),new T.Vector2(radius-.05,top),new T.Vector2(0,top)],96);
 mesh(fixed,rounded(5.65,.01,.23),stone);mesh(fixed,rounded(5.3,.23,.46),stone);mesh(fixed,rounded(4.97,.46,.72),stone);
 const old=platformScale<1;
 mesh(rotorSource,old?chippedDrum():rounded(4.8,.77,1.45),stone);
 const band=(parent,r,y,t=.035)=>{const o=mesh(parent,new T.TorusGeometry(r,t,8,96),gold,0,y);o.rotation.x=Math.PI/2;};
 band(fixed,5.6,.21,.025);band(fixed,5.26,.44,.025);band(rotorSource,4.78,.81);if(!old)band(rotorSource,4.77,1.43);
 else {
  gold.color.set('#b09460');gold.roughness=.76;
  for(let i=0;i<10;i++){
   const trim=mesh(rotorSource,new T.TorusGeometry(4.744,.031,6,18,Math.PI*.143),gold,0,1.422);
   trim.rotation.set(Math.PI/2,0,i*Math.PI/5-.025);
  }
 }
 // Worn stone bee-and-laurel relief on the drum, using one repeated rounded shape.
 const relief=new T.SphereGeometry(1,12,8);
 const carve=(x,y,z,sx,sy,sz,angle=0)=>{const o=mesh(rotorSource,relief,stone,x,y,z);o.scale.set(sx,sy,sz);o.rotation.z=angle;};
 carve(0,1.1,4.79,.09,.17,.05);carve(0,1.3,4.79,.07,.07,.05);
 for(const side of [-1,1]){
  carve(side*.18,1.16,4.79,.2,.065,.04,side*.3);
  carve(side*.15,1.05,4.79,.15,.05,.04,-side*.3);
  for(let i=0;i<6;i++){const x=side*(.45+i*.15),z=Math.sqrt(4.8*4.8-x*x);carve(x,1+i*.045,z,.11,.04,.035,side*.6);}
 }
 const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d');ctx.translate(512,512);ctx.strokeStyle='#ba974d';ctx.fillStyle='#c5a65f';ctx.lineWidth=7;
 ctx.beginPath();for(let i=0;i<=360;i++){const a=i/360*Math.PI*2,r=300+75*Math.cos(6*a);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.stroke();
 for(const side of [-1,1])for(const y of [-35,20]){ctx.beginPath();ctx.ellipse(side*95,y,110,32,side*.35,0,Math.PI*2);ctx.fill();}
 ctx.beginPath();ctx.ellipse(0,28,45,115,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(0,-105,37,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#806831';ctx.lineWidth=9;
 for(const y of [-10,28,66]){ctx.beginPath();ctx.moveTo(-40,y);ctx.lineTo(40,y);ctx.stroke();}
 for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*16,-135);ctx.quadraticCurveTo(side*65,-205,side*85,-160);ctx.stroke();}
 const emblemTexture=new T.CanvasTexture(c);emblemTexture.colorSpace=T.SRGBColorSpace;ownTextures.push(emblemTexture);
 const emblemMat=new T.MeshStandardMaterial({map:emblemTexture,transparent:true,depthWrite:false,roughness:.55,metalness:.45,polygonOffset:true,polygonOffsetFactor:-1});ownMaterials.push(emblemMat);
 const emblem=mesh(rotorSource,new T.PlaneGeometry(6,6),emblemMat,0,1.452);emblem.rotation.x=-Math.PI/2;
 // Twenty identical hexagonal bezels around dark circular wells.
 const shape=new T.Shape();for(let i=0;i<=6;i++){const a=i*Math.PI/3;if(!i)shape.moveTo(Math.cos(a)*.43,Math.sin(a)*.43);else shape.lineTo(Math.cos(a)*.43,Math.sin(a)*.43);}
 const hole=new T.Path();hole.absarc(0,0,.31,0,Math.PI*2,true);shape.holes.push(hole);
 const bezel=new T.ExtrudeGeometry(shape,{depth:.09,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.015,bevelThickness:.015,curveSegments:16});
 const well=new T.CylinderGeometry(.31,.28,.07,24);
 for(let i=0;i<SOCKET_COUNT;i++){const a=i*Math.PI*2/SOCKET_COUNT,x=Math.sin(a)*4.1,z=Math.cos(a)*4.1;const rim=mesh(rotorSource,bezel,gold,x,1.5,z);rim.rotation.x=-Math.PI/2;mesh(rotorSource,well,teal,x,1.48,z);}
 if(platformScale<1){
  // The dark joint under the rotor and radial cuts on the stationary steps.
  const joint=new T.MeshStandardMaterial({color:'#342b27',roughness:1});ownMaterials.push(joint);
  mesh(fixed,new T.CylinderGeometry(4.72,4.78,.06,64),joint,0,.746,0);
  const groove=new T.BoxGeometry(.025,.196,.41);
  // A broken dark abrasion band follows the stone as the cylinder turns.
  stone.roughness=.93;
  const scars=patina();ownTextures.push(scars);
  stone.onBeforeCompile=shader=>{
   shader.uniforms.scars={value:scars};
   shader.fragmentShader='uniform sampler2D scars;\n'+shader.fragmentShader;
   shader.vertexShader='varying vec3 stoneLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n stoneLocal=position;');
   shader.fragmentShader='varying vec3 stoneLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float arc=atan(stoneLocal.x,stoneLocal.z);
    float edge=stoneLocal.y+.018*sin(arc*31.)+.009*sin(arc*94.);
    float worn=(1.-smoothstep(.82,1.06,edge))*smoothstep(.74,.78,stoneLocal.y);
    float scratches=.5+.5*sin(180.*edge+sin(arc*5.));
    diffuseColor.rgb*=mix(vec3(.82,.79,.73),vec3(.25,.22,.17),worn*(.7+.3*scratches));
    vec4 damage=texture2D(scars,vec2(arc/6.2831853,(stoneLocal.y-.77)/.68));
    if(stoneLocal.y>.76 && length(stoneLocal.xz)>4.51)
     diffuseColor.rgb=mix(diffuseColor.rgb,damage.rgb,damage.a);
    if(stoneLocal.y<.73 && length(stoneLocal.xz)>4.88){
     float tier=floor(stoneLocal.y/.23);
     vec4 flakes=texture2D(scars,vec2(arc/4.18879+tier*.27,fract(stoneLocal.y/.23)*.58+.18+(length(stoneLocal.xz)-5.65+tier*.34)*.8));
     diffuseColor.rgb=mix(diffuseColor.rgb,flakes.rgb,flakes.a*(.42+.28*cos(arc*7.+tier)));
    }
   `);
  };
  for(let tier=0;tier<3;tier++)for(let i=0;i<24;i++){
   const a=i*Math.PI/12+.095*tier,r=5.45-.34*tier;
   const seam=mesh(fixed,groove,joint,Math.sin(a)*r,.12+tier*.23,Math.cos(a)*r);
   seam.rotation.y=a;
  }
 }
 const rotor=instanceBays(rotorSource,1),foundation=instanceBays(fixed,1);foundation.scale.set(platformScale,platformHeight,platformScale);rotor.scale.set(platformScale,platformHeight,platformScale);root.add(foundation,rotor);
 const clock=old?null:alphabetClock(root,rotor,gold);
 const caps=new T.InstancedMesh(new T.CylinderGeometry(.295,.295,.015,24),dormant,20);ownGeometries.add(caps.geometry);rotor.add(caps);const matrix=new T.Matrix4();
 // Fixed front index never turns with the rotating table.
 const index=mesh(root,new T.ConeGeometry(.13,.3,3),gold,0,.82,4.98);index.rotation.x=Math.PI;index.position.multiply(new T.Vector3(platformScale,platformHeight,platformScale));index.scale.setScalar(platformScale);
 const activeMat=new T.MeshBasicMaterial({color:'#70fff1',transparent:true,opacity:.55,depthWrite:false});ownMaterials.push(activeMat);
 const ring=mesh(root,new T.TorusGeometry(.32,.025,6,32),activeMat,0,1.57,4.1);ring.rotation.x=Math.PI/2;ring.position.multiply(new T.Vector3(platformScale,platformHeight,platformScale));ring.scale.setScalar(platformScale);
 // A single translucent cone suggests projected light without a real-time spotlight.
 const beamMat=new T.MeshBasicMaterial({color:'#66ffe6',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});ownMaterials.push(beamMat);
 const beamStart=1.56*platformHeight;
 const beam=mesh(root,new T.CylinderGeometry(.48,.13*platformScale,3.25-beamStart,24,1,true),beamMat,0,(3.25+beamStart)/2,4.1*platformScale);
 const holo=new T.Group();holo.position.set(0,3.25,4.1*platformScale);root.add(holo);
 const holoMat=new T.MeshStandardMaterial({color:'#49beb8',emissive:'#68f5e2',emissiveIntensity:.35,roughness:.4,metalness:.1,transparent:true,opacity:.72,depthWrite:true,side:T.FrontSide});ownMaterials.push(holoMat);
 if(!old){
  // A luminous rim separates overlapping petals from the dark dial.
  holoMat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float petalEdge=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.0);
    outgoingLight+=vec3(.48,.85,.80)*petalEdge;
    #include <opaque_fragment>
   `);
  };
 }
 // Small botanical stand-in remains available if the existing flower asset cannot load.
 const stem=mesh(holo,new T.CylinderGeometry(.025,.04,1.4,8),holoMat,0,.7);const petal=new T.SphereGeometry(1,12,8);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,o=mesh(holo,petal,holoMat,Math.sin(a)*.38,1.5+Math.cos(a)*.38,0);o.scale.set(.2,.48,.06);o.rotation.z=-a;}
 let ready=false,disposed=false,loadTicket=0;
 const paths=['/spelling-bee/assets/lumenfrond/lumenfrond.glb?v=1','/spelling-bee/assets/lanternwhorl/lanternwhorl-botanical.glb?v=2',...speciesSlugs.slice(2).map(s=>'/spelling-bee/assets/plants/'+s+'.glb?v=face-detail-2')];
 async function loadFlower(species=0,colour='original'){ready=false;const ticket=++loadTicket;let timer;const pending=new GLTFLoader().loadAsync(paths[species]||paths[0]).then(({scene:plant})=>{
  const oldMats=new Set(),oldMaps=new Set();plant.traverse(o=>{if(!o.isMesh)return;ownGeometries.add(o.geometry);for(const mat of Array.isArray(o.material)?o.material:[o.material]){oldMats.add(mat);for(const v of Object.values(mat))if(v?.isTexture)oldMaps.add(v);}o.material=holoMat;o.castShadow=false;});oldMats.forEach(x=>x.dispose());oldMaps.forEach(x=>x.dispose());
  const bounds=new T.Box3().setFromObject(plant),size=bounds.getSize(new T.Vector3()),centre=bounds.getCenter(new T.Vector3());const scale=2.8/size.y;plant.scale.setScalar(scale);plant.position.set(-centre.x*scale,-bounds.min.y*scale,-centre.z*scale);
  if(disposed||ticket!==loadTicket){plant.traverse(o=>{if(o.geometry){o.geometry.dispose();ownGeometries.delete(o.geometry);}});return false;}
  const previous=new Set();holo.traverse(o=>{if(o.geometry)previous.add(o.geometry);});previous.forEach(g=>{g.dispose();ownGeometries.delete(g);});holo.clear();holo.add(plant);const tint=flowerColour(colour);holoMat.color.set(tint.rgb?tint.hex:'#49beb8');holoMat.emissive.set(tint.rgb?tint.hex:'#68f5e2');activeMat.color.set(tint.rgb?tint.hex:'#70fff1');beamMat.color.set(tint.rgb?tint.hex:'#66ffe6');ready=true;return true;
 }).catch(()=>false);
 const result=await Promise.race([pending,new Promise(resolve=>{timer=setTimeout(()=>{if(ticket===loadTicket)loadTicket++;resolve(false);},15000);})]);clearTimeout(timer);return result;}
 const load=loadFlower(0);
 let count=10,indexValue=0,phase='idle',elapsed=0,startAngle=0,endAngle=0,nextIndex=0,dismiss=false,turnOnly=false;
 const plug=old?obstruction(rotor,ownMaterials,ownGeometries):()=>[];
 let sockets=[],blocked=[],stop=0,turnDuration=1.4,turns=0,instant=false;
 function plan(){
  instant=false;startAngle=rotor.rotation.y;elapsed=0;
  const from=sockets[indexValue],steps=(sockets[nextIndex]-from+20)%20;
  stop=0;
  for(let i=1;i<steps;i++)if(blocked.includes((from+i)%20)){stop=i/steps;break;}
  turnDuration=stop?2.32:1.4;
  endAngle=startAngle-steps*Math.PI/10;
  return steps;
 }
 function setCount(value){count=[10,15,20].includes(value)?value:10;indexValue=0;rotor.rotation.y=0;phase='idle';holo.scale.setScalar(1);holo.visible=true;ring.visible=true;beam.visible=true;
  blocked=plug(count);
  sockets=Array.from({length:20},(_,i)=>i).filter(i=>!blocked.includes(i)).slice(0,count);
  for(let i=0;i<20;i++){const a=i*Math.PI*2/20,cap=sockets.includes(i)||blocked.includes(i)?0:1;matrix.makeScale(cap,1,cap);matrix.setPosition(Math.sin(a)*4.1,1.53,Math.cos(a)*4.1);caps.setMatrixAt(i,matrix);}caps.instanceMatrix.needsUpdate=true;caps.computeBoundingSphere();}
 function next(reduced=false){if(phase!=='idle')return false;turnOnly=false;dismiss=false;nextIndex=(indexValue+1)%count;plan();
  if(reduced){instant=true;turns++;rotor.rotation.y=endAngle;indexValue=nextIndex;syncClock();return true;}phase='lowering';return true;}
 function syncClock(){clock?.sync(rotor.rotation.y,holo.visible?holo.scale.x:0)}
 function update(dt){beam.visible=holo.visible;beamMat.opacity=(old?.13:.055)*holo.scale.x;if(phase==='idle'){syncClock();return;}elapsed+=dt;const duration=phase==='turning'?turnDuration:.65,t=Math.min(1,elapsed/duration),ease=t*t*(3-2*t);
  if(phase==='lowering')holo.scale.setScalar(Math.max(.001,1-ease));
  if(phase==='turning')rotor.rotation.y=T.MathUtils.lerp(startAngle,endAngle,old?travel(t,stop):ease);
  if(phase==='rising')holo.scale.setScalar(Math.max(.001,ease));
  if(t===1){elapsed=0;if(phase==='lowering'){phase=dismiss?'idle':'turning';holo.visible=false;ring.visible=false;beam.visible=false;}else if(phase==='turning'){turns++;phase=turnOnly?'idle':'rising';indexValue=nextIndex;holo.visible=!turnOnly;ring.visible=!turnOnly;}else phase='idle';}
  syncClock();
 }
 setCount(10);syncClock();
 return {awaken(t){clock?.awaken(t);syncClock()},root,rotor,load,next,update,setCount,celebrationPose(bow,visible){holo.visible=visible;ring.visible=visible;beam.visible=visible;holo.scale.setScalar(1);holo.rotation.x=bow;holoMat.emissiveIntensity=visible?.65:.35;syncClock();},turnTo(position,reduced=false,align=false,duration=0){if(phase!=='idle'||!Number.isSafeInteger(position)||position<0||position>=count)return false;holo.visible=false;ring.visible=false;turnOnly=true;nextIndex=position;const steps=plan();if(duration>0)turnDuration=duration;if(reduced||!steps){if(steps&&!align){instant=true;turns++;}rotor.rotation.y=endAngle;indexValue=position;return true;}phase='turning';return true;},async setFlower(species,colour='original'){await load;holo.visible=false;ring.visible=false;return loadFlower(species,colour);},rise(reduced=false){elapsed=0;holo.visible=true;ring.visible=true;holo.scale.setScalar(reduced?1:.001);phase=reduced?'idle':'rising';syncClock();},lower(reduced=false){dismiss=true;elapsed=0;if(reduced){holo.visible=false;ring.visible=false;syncClock();phase='idle';}else phase='lowering';},setProjectionVisible(value){holo.visible=value;ring.visible=value;beam.visible=value;syncClock();},get busy(){return phase!=='idle';},get state(){return {phase,projecting:beam.visible,turnSeconds:phase==='turning'?elapsed*1.4/turnDuration:elapsed,turns,instant,socket:sockets[indexValue],blocked,strain:phase==='turning'&&stop&&elapsed/turnDuration>.31&&elapsed/turnDuration<.59?1:0,index:indexValue,count,angle:rotor.rotation.y,sockets:20,loadedFlower:ready};},dispose(){clock?.dispose();disposed=true;ownGeometries.forEach(g=>g.dispose());ownTextures.forEach(t=>t.dispose());ownMaterials.forEach(m=>m.dispose());root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}};
}
