// One audio clock owns the closing cue and garden loop, including the garden handoff.
export function musicTiming(timeline){
 const title=timeline.beats.find(b=>b.kind==='title').start;
 const start=Math.max(0,title-12);
 return {start,garden:start+8.5,fadeEnd:start+11.5};
}
export function createPrologueMusic(ctx,destination){
 let loaded,tracks,nodes=[],enabled=true;
 const master=ctx.createGain();master.connect(destination);
 async function load(){
  if(!loaded)loaded=Promise.all(['prologue-outro.mp3','eldertree.ogg'].map(async name=>{
   const r=await fetch('/spelling-bee/assets/music/'+name);if(!r.ok)throw Error('Could not load music. Please retry Load recordings.');
   return ctx.decodeAudioData(await r.arrayBuffer());
  })).then(value=>tracks=value).catch(e=>{loaded=null;throw e;});
  return loaded;
 }
 function stop(){for(const {s,g} of nodes){try{s.stop();}catch{}s.disconnect();g.disconnect();}nodes=[];}
 function schedule(buffer,at,offset,loop,envelope){
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffer;s.loop=loop;s.connect(g);g.connect(master);
  envelope(g.gain,at);s.start(at,loop?offset%buffer.duration:offset);nodes.push({s,g});
 }
 return {load,stop,
  setEnabled(value){enabled=value;master.gain.setTargetAtTime(enabled?1:0,ctx.currentTime,.08);},
  get enabled(){return enabled;},
  setPaused(value){return value?ctx.suspend():ctx.resume();},
  start(timeline,offset){
   stop();if(!tracks)return;const t=musicTiming(timeline),clock=ctx.currentTime;
   const elapsed=Math.max(0,offset-t.start),at=clock+Math.max(0,t.start-offset);
   if(elapsed<12)schedule(tracks[0],at,elapsed,false,p=>{
    p.setValueAtTime(elapsed<=10?.7:.7*(12-elapsed)/2,at);
    if(elapsed<10)p.setValueAtTime(.7,at+10-elapsed);
    p.linearRampToValueAtTime(0,at+12-elapsed);
   });
   const gardenElapsed=Math.max(0,offset-t.garden),gardenAt=clock+Math.max(0,t.garden-offset);
   schedule(tracks[1],gardenAt,gardenElapsed,true,p=>{
    p.setValueAtTime(.3*Math.min(1,gardenElapsed/3),gardenAt);
    if(gardenElapsed<3)p.linearRampToValueAtTime(.3,gardenAt+3-gardenElapsed);
   });
  },
  dispose(){stop();master.disconnect();}
 };
}
