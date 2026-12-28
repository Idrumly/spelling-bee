import * as T from 'three';
import {createArrivalBee} from './entrance-arch.mjs';
import {disposePlant} from './garden-models.mjs';
// Celebration is presentation only. The server has already saved the prize.
export function createHallCelebration({scene,dais,wake,paint,announce,platformScale=.62,platformHeight=1.6,positionZ=-14.5}){
 const root=new T.Group();scene.add(root);root.visible=false;
 const gold=new T.MeshBasicMaterial({color:'#ffe5a0'}),glow=new T.MeshBasicMaterial({color:'#aaffdf',transparent:true,opacity:.8,depthWrite:false});
 const rings=[];const ringGeo=new T.TorusGeometry(.22,.025,5,20);
 for(let i=0;i<20;i++){const a=i*Math.PI/10,r=new T.Mesh(ringGeo,glow);r.rotation.x=-Math.PI/2;r.position.set(Math.sin(a)*4.1*platformScale,1.59*platformHeight,positionZ+Math.cos(a)*4.1*platformScale);root.add(r);rings.push(r);}
 const coins=new T.InstancedMesh(new T.CylinderGeometry(.11,.11,.045,6),gold,18);coins.frustumCulled=false;root.add(coins);const dummy=new T.Object3D();
 const bee=createArrivalBee();bee.ready.then(wake).catch(()=>{});root.add(bee.root);bee.root.position.set(-1.5,2.7,-9.6);
 const dust=new T.InstancedMesh(new T.SphereGeometry(.035,4,3),gold,24);dust.frustumCulled=false;root.add(dust);
 // A modest surviving carving, rather than a reveal of the hidden Hall.
 const relief=new T.Mesh(new T.TorusGeometry(.21,.025,5,6),new T.MeshStandardMaterial({color:'#96856e',metalness:.1,roughness:.95}));relief.position.set(-.85,1.95,-9.73);scene.add(relief);
 let clips={},speech=null,speechTimer=null;
 const audioReady=fetch('/api/tutorial-audio?scene=celebration').then(r=>r.ok?r.json():null).then(p=>{if(p?.hasPublished)clips=Object.fromEntries(p.rows.map(r=>[r.id,r]));}).catch(()=>{});
 function stopSpeech(){clearTimeout(speechTimer);if(speech){speech.pause();speech.onended=null;speech.onerror=null;speech=null;}}
 function speak(id){const row=clips[id];if(!row)return;announce(row.text);if(!row.clip?.url)return;stopSpeech();speech=new Audio(row.clip.url);speech.playbackRate=row.speaker==='elder'?1.15:1;speech.onended=stopSpeech;speech.onerror=stopSpeech;speechTimer=setTimeout(stopSpeech,75000);void speech.play().catch(stopSpeech);}
 let active=false,time=0,resolve=null,reduced=false,context=null,sounded=false,stage=-1,disposed=false;
 const seen=new Set(),key='planet-ten-hall-celebrated:'+ (new URLSearchParams(location.search).get('bee')||'preview');
 try{for(const id of JSON.parse(localStorage.getItem(key)||'[]'))seen.add(id);}catch{}
 let muted=false;try{muted=localStorage.getItem('planet-ten-celebration-muted')==='true';}catch{}
 const sound=document.createElement('label');sound.innerHTML='<input type=checkbox> Celebration sounds';const soundToggle=sound.querySelector('input');soundToggle.checked=!muted;soundToggle.onchange=()=>{muted=!soundToggle.checked;if(muted)hush();try{localStorage.setItem('planet-ten-celebration-muted',String(muted));}catch{}};document.getElementById('diagnostics').append(sound);
 const skip=document.createElement('button');skip.id='finish-celebration';skip.textContent='Continue';skip.hidden=true;skip.style.cssText='position:fixed;right:20px;bottom:20px;z-index:50';document.body.append(skip);
 function restore(){relief.material.color.set('#c5aa66');relief.material.metalness=.55;relief.material.roughness=.42;}
 function hush(){if(context?.state==='running')void context.suspend().catch(()=>{});}
 function finish(){if(!active)return;active=false;stopSpeech();root.visible=false;skip.hidden=true;dais.celebrationPose(0,false);restore();hush();document.body.dataset.celebration='complete';document.body.classList.remove('celebrating');const done=resolve;resolve=null;paint();done?.();}
 skip.onclick=finish;
 function chime(){if(sounded)return;sounded=true;if(muted)return;
  try{context??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();void context.resume().catch(()=>{});const start=context.currentTime;[261.63,329.63,392,523.25].forEach((hz,i)=>{const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type='sine';oscillator.frequency.value=hz;gain.gain.setValueAtTime(0,start+i*.18);gain.gain.linearRampToValueAtTime(.035,start+i*.18+.1);gain.gain.exponentialRampToValueAtTime(.001,start+i*.18+2.2);oscillator.connect(gain).connect(context.destination);oscillator.start(start+i*.18);oscillator.stop(start+i*.18+2.3);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};});}catch{}
 }
 const unlock=()=>{if(muted)return;try{context??=new (globalThis.AudioContext||globalThis.webkitAudioContext)();void context.resume().catch(()=>{});}catch{}};document.addEventListener('pointerdown',unlock);document.addEventListener('keydown',unlock);
 const visibility=()=>{if(document.hidden){hush();speech?.pause();}else if(speech)void speech.play().catch(stopSpeech);else if(active){wake();}};document.addEventListener('visibilitychange',visibility);
 return {get active(){return active;},restore,
 async play(result,{fresh=false}={}){if(disposed||result.status!=='perfect')return;await Promise.allSettled([bee.ready,audioReady]);if(disposed)return;restore();if(!fresh||seen.has(result.attemptId))return;seen.add(result.attemptId);try{localStorage.setItem(key,JSON.stringify([...seen].slice(-200)));}catch{}
  reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;time=0;stage=-1;sounded=false;active=true;root.visible=true;skip.hidden=false;document.body.dataset.celebration='playing';document.body.classList.add('celebrating');dais.celebrationPose(0,true);wake();return new Promise(r=>resolve=r);
 },update(dt){if(!active||document.hidden)return;if(!speech)time+=dt;const t=time;
  const next=t<1?0:t<3?1:t<5?2:t<8?3:t<10?4:5;if(next!==stage){stage=next;if(stage===1)chime();announce(stage===0?'Every word remembered.':stage===1?'The flowers bow to you.':stage===2?'The flowers: “Well remembered, Sp’lling.”':stage===3?'HoneyHexes are finding their way to your pouch.':stage===5?'Clover: Let us return to the garden. More flowers are waiting.':'Clover: “Every word, young bee. You listened, you practised, and you remembered.”');if(stage===2)speak('celebration-flowers');if(stage===4)speak('celebration-clover');if(stage===5)speak('celebration-return');}
  rings.forEach((r,i)=>r.visible=reduced||t>1+i*.085);
  dais.celebrationPose(reduced?0:Math.sin(Math.max(0,Math.min(1,(t-.7)/2))*Math.PI)*.15,true);
  const twirl=reduced?0:T.MathUtils.clamp((t-5)/2,0,1);bee.root.rotation.y=Math.PI+twirl*Math.PI*2;bee.root.position.y=2.7+(reduced?0:Math.sin(twirl*Math.PI)*.45);bee.update(t,!reduced);
  for(let i=0;i<18;i++){const p=T.MathUtils.clamp((t-5-i*.08)/1.6,0,1);dummy.position.set(T.MathUtils.lerp(0,-1.8,p),T.MathUtils.lerp(3.9,3.1,p)+(reduced?0:Math.sin(p*Math.PI)*.65),T.MathUtils.lerp(-11.9,-9.78,p));dummy.rotation.set(0,reduced?0:p*6,Math.PI/2);dummy.scale.setScalar(t>5+i*.08&&p<1?1:0);dummy.updateMatrix();coins.setMatrixAt(i,dummy.matrix);}coins.visible=!reduced;coins.instanceMatrix.needsUpdate=true;
  for(let i=0;i<24;i++){const a=i*2.4+(reduced?0:t*.18),r=.5+(i%5)*.22;dummy.position.set(Math.cos(a)*r,3.5+(i%7)*.28+(reduced?0:Math.sin(t+i)*.07),-11.9+Math.sin(a)*r);dummy.rotation.set(0,0,0);dummy.scale.setScalar(t>2&&t<8?.7:0);dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix);}dust.instanceMatrix.needsUpdate=true;
  if(t>=(11))finish();
 },finish,dispose(){disposed=true;bee.dispose();finish();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('pointerdown',unlock);document.removeEventListener('keydown',unlock);skip.remove();sound.remove();void context?.close().catch(()=>{});disposePlant(root);root.removeFromParent();relief.geometry.dispose();relief.material.dispose();relief.removeFromParent();}};
}
