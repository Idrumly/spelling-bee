import {snap,fracture,firstLight,breach,pulses} from './sacrifice-timing.mjs?v=grand-1';
import * as T from 'three';

function noise(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}

// Pigment and crumbling mortar collect at the foot of the shored-up wall.
// Batch the fragments with the room before the static geometry is instanced.
export function caveIn(add,chip,stone,rubble){
 const rand=noise(530),charcoal=new T.MeshStandardMaterial({color:'#564536',roughness:1});
 for(let i=0;i<290;i++){
  const pile=i<190,z=pile?-10.5+(rand()+rand()-1)*4.3:-18.8+rand()*21;
  const r=pile?.045+rand()**3*.51:.025+rand()**3*.145;
  const x=pile?5.9-rand()*(r>.23?1.14:2.28):(i%2?-1:1)*(4.3+rand()*1.76);
  const y=r*.27+(pile?Math.max(0,x-4.9)*Math.max(0,1-Math.abs(z+10.5)*.24)*.78*rand():0);
  const o=add(chip,[stone,rubble,charcoal,rubble][i%4],x,y-.018,z,r*1.27,r*(.35+rand()*.38),r);
  o.rotation.set(rand()*.55,rand()*6.28,rand()*.57);
 }
}

// One pressure release at the start, smaller leaks during rotation and a
// final burst when the locking pawl engages. Nothing runs while idle.
export function stoneMotion(root){
 const rnd=noise(4421);
 const geometry=new T.BufferGeometry(),pos=[],events=[],spread=[];
 for(let i=0;i<156;i++){
  const a=(i%9)*Math.PI*2/9+.14+(rnd()-.5)*.36;
  pos.push(Math.sin(a)*3,1.19,Math.cos(a)*3);
  events.push(i<48?0:i<117?rnd()*1.31:1.4,.62+rnd()*.72,.42+rnd()*.68);
  spread.push(.3+rnd()*.68,.12+rnd()*.6,rnd()*6.28);
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('eventData',new T.Float32BufferAttribute(events,3));
 geometry.setAttribute('spread',new T.Float32BufferAttribute(spread,3));
 const elapsed={value:0},height={value:600};
 const mat=new T.ShaderMaterial({
  uniforms:{elapsed,height},transparent:true,depthWrite:false,
  vertexShader:`
   uniform float elapsed,height;
   attribute vec3 eventData,spread;
   varying vec2 dust;
   void main(){
    float t=clamp((elapsed-eventData.x)/eventData.y,0.,1.);
    vec3 p=position;
    vec2 outDir=normalize(p.xz);
    p.xz+=outDir*spread.x*(1.-pow(1.-t,3.))+vec2(cos(spread.z),sin(spread.z))*.32*t;
    p.y+=spread.y*t+.22*sin(t*3.14);
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    dust=vec2(.36*smoothstep(0.,.12,t)*(1.-t)*(1.-t)*smoothstep(.8,3.,-v.z),spread.z);
    gl_PointSize=clamp(height*eventData.z*(.15+1.75*t)/max(1.,-v.z),1.,180.);
   }`,
  fragmentShader:`
   varying vec2 dust;
   void main(){
    vec2 q=gl_PointCoord-.5;
    float r=length(q)+.038*sin(23.*q.x+dust.y)*sin(17.*q.y);
    gl_FragColor=vec4(.68,.53,.37,dust.x*(1.-smoothstep(.02,.47,r)));
    #include <colorspace_fragment>
   }`
 });
 const dust=new T.Points(geometry,mat);dust.visible=false;dust.frustumCulled=false;root.add(dust);
 const bits=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:'#907861',roughness:1}),40);
 bits.visible=false;bits.frustumCulled=false;root.add(bits);
 // Each rotation shakes a handful of chips from the upper lip. Freeze
 // their final transforms in the same batch, bounded for long sessions.
 const shards=new T.InstancedMesh(bits.geometry,bits.material,240);
 shards.count=0;shards.frustumCulled=false;root.add(shards);
 const pose=new T.Object3D();
 let completed=0,fall=1,first=0;
 function chipFall(dt,state){
  if(state.turns!==completed){
   first=(completed%20)*12;completed=state.turns;fall=0;
   shards.count=Math.max(shards.count,first+12);
  }
  if(fall>=1)return;
  fall=state.instant?1:Math.min(1,fall+dt);
  for(let i=0;i<12;i++){
   const t=Math.max(0,fall-i*.013);
   const a=.18+.55*Math.sin(completed*1.84)+i*.045+.06*Math.sin(i*21);
   const r=2.99+Math.min(1,t/.82)*(.75+.56*Math.cos(i*16+completed)**2);
   const size=.041+.086*Math.sin(i*47+completed)**4;
   const y=Math.max(size*.32,2.19+.14*t-5.8*t*t,.18*Math.sin(Math.PI*Math.min(1,Math.max(0,t-.61)*5)));
   pose.position.set(Math.sin(a)*r,y,Math.cos(a)*r);
   pose.rotation.set(t*7,i+t*4,a);
   pose.scale.set(size*1.4,size*.61,size);
   pose.updateMatrix();shards.setMatrixAt(first+i,pose.matrix);
  }
  shards.instanceMatrix.needsUpdate=true;
 }
 let turning=false,muted=false,ctx,source,level,volume=.48;
 const sounds={};
 let rasp,hum,motor,snapped=false;
 function effect(type){
  const node=ctx.createOscillator(),gain=ctx.createGain();
  node.type=type;gain.gain.value=0;node.connect(gain).connect(level);node.start();
  return {node,gain};
 }
 function tune(sound,hz,volume){
  sound.node.frequency.setTargetAtTime(hz,ctx.currentTime,.035);
  sound.gain.gain.setTargetAtTime(volume,ctx.currentTime,.035);
 }
 function stopEffect(sound){
  if(!sound)return;
  sound.gain.gain.setTargetAtTime(0,ctx.currentTime,.012);
  sound.node.stop(ctx.currentTime+.07);
  sound.node.onended=()=>{sound.node.disconnect();sound.gain.disconnect()};
 }
 const files=['granite','lock'].map(name=>[name,fetch(new URL('./assets/garden/sounds/'+name+'.mp3',import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)]);
 function unlock(){
  if(!ctx&&window.AudioContext){
   try{ctx=new AudioContext()}catch{return}level=ctx.createGain();level.connect(ctx.destination);level.gain.value=volume;
   for(const [name,request] of files)request.then(async bytes=>{if(bytes&&ctx.state!=='closed')sounds[name]=await ctx.decodeAudioData(bytes)}).catch(()=>{});
  }
  ctx?.resume().catch(()=>{});
 }
 function quiet(){
  if(!source)return;
  const node=source;source=null;
  node.gain.gain.setTargetAtTime(0,ctx.currentTime,.012);node.player.stop(ctx.currentTime+.06);
 }
 function play(name){
  quiet();
  if(!sounds[name]||ctx.state!=='running'||document.hidden)return;
  const player=ctx.createBufferSource(),gain=ctx.createGain();
  player.buffer=sounds[name];player.loop=name==='granite';
  gain.gain.value=player.loop?.8:.65;
  player.connect(gain);gain.connect(level);
  source={player,gain};
  player.onended=()=>{player.disconnect();gain.disconnect();if(source?.player===player)source=null};
  player.start();
 }
 return {
  rumble(stage){
   unlock();play(stage===3?'granite':'lock');
   if(source){
    source.player.playbackRate.value=stage===3?.54:.67;
    source.player.loop=false;
    source.gain.gain.value=stage===3?.92:.42;
   }
  },
  sacrifice(t,{speed,load,strain}){
   if(!ctx||ctx.state!=='running'||document.hidden)return;
   if(t>=snap&&!snapped){
    snapped=true;
    // The pawl shears with a sharp clack and a short metallic ring.
    if(sounds.lock){
     const click=ctx.createBufferSource();click.buffer=sounds.lock;
     click.playbackRate.value=1.54;click.connect(level);click.start();
     click.onended=()=>click.disconnect();
    }
    for(const hz of [684,1128,1754]){
     const ping=effect('sine'),now=ctx.currentTime;
     ping.node.frequency.value=hz;
     ping.gain.gain.setValueAtTime(.11,now);
     ping.gain.gain.exponentialRampToValueAtTime(.0001,now+.48);
     ping.node.stop(now+.5);
     ping.node.onended=()=>{ping.node.disconnect();ping.gain.disconnect()};
    }
   }
   if(t<fracture){
    if(!source&&sounds.granite)play('granite');
    const drag=.5+.5*Math.sin(t*7+speed*speed*32),run=t>=snap;
    if(source){
     source.player.playbackRate.setTargetAtTime(run?.65+1.7*speed**2:.37+.55*load+.13*strain*drag,ctx.currentTime,.046);
     source.gain.gain.setTargetAtTime(run?.55+.35*speed:.07+.83*load+.7*strain,ctx.currentTime,.04);
    }
    rasp??=effect('sawtooth');
    motor??=effect('sine');
    tune(motor,78+23*strain+119*speed**2,.035+.07*load+.1*strain+.14*speed);
    tune(rasp,104+209*speed+44*drag+15*Math.sin(83*t),(.055*load+.088*strain+.078*speed)*(.21+.79*drag**3));
   }else if(rasp){stopEffect(rasp);rasp=null;stopEffect(motor);motor=null}
   if(t>=firstLight-2&&t<firstLight&&source)quiet();
   if(t>=firstLight&&t<breach){
    hum??=[effect('sine'),effect('sine'),effect('sine')];
    const rise=T.MathUtils.smoothstep(t,firstLight,breach-2),beat=pulses.reduce((v,b)=>v+Math.exp(-(((t-b)*5)**2)),0);
    hum.forEach((sound,i)=>tune(sound,[110,165,221][i]+rise*1.8,(rise*.13+beat*.12)/(1+i)));
   }else if(hum){hum.forEach(stopEffect);hum=null}
  },
  burst(){
   quiet();
   if(ctx?.state!=='running'||document.hidden)return;
   const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.68),ctx.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   const pop=ctx.createBufferSource(),low=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime;
   pop.buffer=noise;low.type='lowpass';
   low.frequency.setValueAtTime(2600,t);low.frequency.exponentialRampToValueAtTime(110,t+.26);
   gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(1.25,t+.009);
   gain.gain.exponentialRampToValueAtTime(.001,t+.67);
   pop.connect(low).connect(gain).connect(level);pop.start();
   pop.onended=()=>{pop.disconnect();low.disconnect();gain.disconnect()};
  },
  impact(){play('lock');if(source)source.player.playbackRate.value=.58},
  get audioContext(){return ctx},
  unlock,quiet(){
   muted=true;quiet();
   stopEffect(motor);motor=null;
   stopEffect(rasp);rasp=null;
   hum?.forEach(stopEffect);hum=null;
  },setVolume(v){volume=v;if(level)level.gain.setTargetAtTime(v,ctx.currentTime,.025)},
  get active(){return dust.visible},
  update(dt,state,pixels){
   const moving=state.phase==='turning';
   if(moving&&!turning){quiet();muted=false;elapsed.value=0;dust.visible=true}
   if(moving&&!muted&&!source&&state.turnSeconds<1.25&&sounds.granite)play('granite');
   chipFall(dt,state);
   if(moving&&source&&source.player.loop){
    const rate=state.strain?.42+.09*Math.sin(state.turnSeconds*66):.97;
    source.player.playbackRate.setTargetAtTime(rate,ctx.currentTime,.045);
   }
   if(turning&&!moving){elapsed.value=1.4;if(!muted)play('lock')}
   turning=moving;
   if(!dust.visible)return;
   height.value=pixels;
   if(moving)elapsed.value=state.turnSeconds;
   else elapsed.value+=dt;
   dust.visible=elapsed.value<2.76;
   bits.visible=dust.visible;
   for(let i=0;i<bits.count;i++){
    const t=elapsed.value-events[3*(i%2?i:117+i)];
    const b=i*3,a=spread[b+2],r=3+Math.min(1,Math.max(0,t))*(.6+spread[b]);
    pose.position.set(Math.sin(a)*r,Math.max(.04,1.18+t*spread[b+1]-3.7*t*t),Math.cos(a)*r);
    pose.rotation.set(6*t,i+t*5,a);
    pose.scale.setScalar(t<0?0:.047*events[b+2]*Math.max(0,1-t*.99));
    pose.updateMatrix();bits.setMatrixAt(i,pose.matrix);
   }
   bits.instanceMatrix.needsUpdate=true;
  },
  dispose(){quiet();void ctx?.close();geometry.dispose();mat.dispose();bits.geometry.dispose();bits.material.dispose();bits.dispose();shards.dispose()}
 };
}
