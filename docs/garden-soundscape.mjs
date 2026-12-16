// Original synthesized garden audio. Created only after a deliberate user gesture.
export function createGardenSoundscape({onUnavailable=()=>{},makeContext=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)()}={}){
 let ctx,master,ambience,effects,wind,pad,timer,enabled=false,volume=.25,paused=false,hidden=false,disposed=false;const focus=new Set(),voices=new Set();
 const audible=()=>enabled&&!paused&&!hidden&&!disposed;
 function level(){if(!ctx)return;const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(audible()?volume:0,t,.08);ambience.gain.setTargetAtTime(focus.size?.045:1,t,.09);effects.gain.setTargetAtTime(focus.size?.12:1,t,.05);}
 function tone(hz,delay=0,duration=.45,gain=.10,end=hz){if(!ctx||ctx.state!=='running'||!audible())return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(effects);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.03);}
 function cancelVoices(){for(const o of voices){try{o.stop();}catch{}}voices.clear();}
 function schedule(){clearTimeout(timer);if(!audible()||ctx?.state!=='running')return;timer=setTimeout(()=>{if(!focus.size){tone(650,0,.23,.025,980);tone(820,.3,.20,.018,590);}schedule();},9000+Math.random()*6000);}
 async function sync(){level();clearTimeout(timer);if(!ctx)return;if(!audible()){cancelVoices();try{await ctx.suspend();}catch{}return;}try{await ctx.resume();if(!audible()){await ctx.suspend();return;}schedule();}catch{onUnavailable();}}
 function create(){if(ctx)return true;try{ctx=makeContext();master=ctx.createGain();ambience=ctx.createGain();effects=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);ambience.connect(master);effects.connect(master);
  const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0);let smooth=0;for(let i=0;i<data.length;i++){smooth=(smooth+(Math.random()*2-1)*.025)/1.025;data[i]=smooth;}
  wind=ctx.createBufferSource();wind.buffer=buffer;wind.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=700;const breeze=ctx.createGain();breeze.gain.value=.22;wind.connect(filter);filter.connect(breeze);breeze.connect(ambience);wind.start();
  pad=ctx.createOscillator();pad.type='sine';pad.frequency.value=130.81;const hum=ctx.createGain();hum.gain.value=.009;pad.connect(hum);hum.connect(ambience);pad.start();return true;
 }catch{try{ctx?.close();}catch{}ctx=null;onUnavailable();return false;}}
 return {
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
  dispose(){disposed=true;clearTimeout(timer);cancelVoices();try{wind?.stop();pad?.stop();void ctx?.close();}catch{}}
 };
}
