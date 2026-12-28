import {hallRestoration} from './hall-restoration.mjs';
// Optional outdoor layers share the same volume and speech ducking as the original ambience.
export function createGardenSoundscape({onUnavailable=()=>{},makeContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()}={}){
 let ctx,master,ambience,effects,wind,breeze,enabled=false,volume=.25,paused=false,hidden=false,disposed=false;const focus=new Set(),voices=new Set();
 let age=0;
 const layers=new Map(),requests=new AbortController();
 function mix(){
  if(!ctx)return;
  const t=ctx.currentTime;
  // Leave the synthetic breeze in place if audio assets are unavailable.
  breeze.gain.setTargetAtTime(layers.has('wind')?.025:.22,t,.65);
  for(const [name,{gain}] of layers){
   const amount=name==='wind'?1-.76*age:name==='leaves'?.49*(1-age)**2:1.52*Math.sqrt(age);
   gain.gain.setTargetAtTime(amount,t,.65);
  }
 }
 async function layer(name){
  const owner=ctx;
  try{
   const url=new URL('/spelling-bee/garden-lab/assets/garden/sounds/'+name+'.mp3',import.meta.url);
   const response=await fetch(url,{signal:requests.signal});
   if(!response.ok||disposed)return;
   const buffer=await owner.decodeAudioData(await response.arrayBuffer());
   if(disposed||ctx!==owner)return;
   const source=owner.createBufferSource(),gain=owner.createGain();
   gain.gain.value=0;source.buffer=buffer;source.loop=true;
   source.connect(gain);gain.connect(ambience);
   source.start(0,Math.random()*buffer.duration);
   layers.set(name,{source,gain});mix();
  }catch{ /* A missing layer must never interrupt practice or the other sounds. */ }
 }
 const audible=()=>enabled&&!paused&&!hidden&&!disposed;
 function level(){if(!ctx)return;const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(audible()?volume:0,t,.08);ambience.gain.setTargetAtTime(focus.size?.045:1,t,.09);effects.gain.setTargetAtTime(focus.size?.12:1,t,.05);}
 function tone(hz,delay=0,duration=.45,gain=.10,end=hz){if(!ctx||ctx.state!=='running'||!audible())return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(effects);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.03);}
 function cancelVoices(){for(const o of voices){try{o.stop();}catch{}}voices.clear();}
 async function sync(){level();if(!ctx)return;if(!audible()){cancelVoices();try{await ctx.suspend();}catch{}return;}try{await ctx.resume();if(!audible()){await ctx.suspend();return;}}catch{onUnavailable();}}
 function create(){if(ctx)return true;try{ctx=makeContext();master=ctx.createGain();ambience=ctx.createGain();effects=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);ambience.connect(master);effects.connect(master);
  const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0);let smooth=0;for(let i=0;i<data.length;i++){smooth=(smooth+(Math.random()*2-1)*.025)/1.025;data[i]=smooth;}
  wind=ctx.createBufferSource();wind.buffer=buffer;wind.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=700;breeze=ctx.createGain();breeze.gain.value=.22;wind.connect(filter);filter.connect(breeze);breeze.connect(ambience);wind.start();
  for(const name of ['wind','leaves','spring'])void layer(name);
  return true;
 }catch{try{ctx?.close();}catch{}ctx=null;onUnavailable();return false;}}
 return {
  setRestoration(wins){age=hallRestoration(wins).restored;mix();},
  get enabled(){return enabled;},get volume(){return volume;},
  setEnabled(value,{gesture=false}={}){enabled=Boolean(value);if(enabled&&gesture)create();void sync();},
  unlock(){if(enabled&&!disposed&&!paused&&!hidden&&(!ctx||ctx.state!=='running')){create();void sync();}},
  setVolume(value){volume=Math.max(0,Math.min(1,Number(value)||0));level();},
  setFocus(key,value){if(value)focus.add(key);else focus.delete(key);level();},
  setPaused(value){paused=Boolean(value);void sync();},setHidden(value){hidden=Boolean(value);void sync();},
  cue(kind){if(focus.size||!audible())return;if(kind.startsWith('herald-')){
   const notes=kind==='herald-royal'?[392,523,659,784]:kind==='herald-bloom'?[392,494,587,784,988,1175,1568]:[784,1175,1319];
   notes.forEach((hz,i)=>tone(hz,i*(kind==='herald-bloom'?.078:.15),.94,.065));
  }else if(kind==='discover'){tone(392,0,.5,.08);tone(587.33,.16,.65,.055);}else if(kind==='clue')tone(659.25,0,.3,.06);else if(kind==='correct'){tone(523.25,0,.35,.06);tone(659.25,.12,.4,.05);}else if(kind==='seed'){[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(f,i*.12,.8,.06));}},
  dispose(){disposed=true;cancelVoices();try{wind?.stop();requests.abort();for(const {source,gain} of layers.values()){source.stop();source.disconnect();gain.disconnect();}layers.clear();void ctx?.close();}catch{}}
 };
}
