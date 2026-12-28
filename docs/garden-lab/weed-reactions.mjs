import {weedRunSeconds,weedCaption} from './weeding-script.mjs';

// Share the runners' simulation clock: pausing the garden also pauses the fade.
export function createWeedReactions({caption,makeAudio=()=>new Audio()}){
 const active=new Set();let paused=false,muted=false;
 function display(){caption(weedCaption,Math.max(0,...[...active].map(r=>Math.min(1,(weedRunSeconds-r.age)/.5))));}
 function release(r){if(r.audio){r.audio.pause();r.audio.removeAttribute('src');r.audio.load();}active.delete(r);}
 function play(audio){audio.play().catch(()=>{});}
 return {
  start(clip){const audio=clip?.url?makeAudio():null,r={audio,age:0};active.add(r);if(audio){audio.src=clip.url;audio.volume=muted?0:.65;audio.playbackRate=1;if(!paused)play(audio);}display();},
  update(dt){if(paused||!active.size||!Number.isFinite(dt)||dt<=0)return;for(const r of active){r.age+=dt;if(r.age>=weedRunSeconds){release(r);continue;}if(r.audio)r.audio.volume=muted?0:.65*(1-r.age/weedRunSeconds)**2;}display();},
  setMuted(value){muted=value;for(const r of active)if(r.audio)r.audio.volume=muted?0:.65*(1-r.age/weedRunSeconds)**2;},
  pause(){paused=true;for(const r of active)r.audio?.pause();},
  resume(){if(!paused)return;paused=false;for(const r of active)if(r.audio&&!r.audio.ended)play(r.audio);},
  dispose(){for(const r of active)release(r);display();}
 };
}
