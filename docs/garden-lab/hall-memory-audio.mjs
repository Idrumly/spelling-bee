// One context per stand; each clip owns a short, disposable echo chain.
export function createMemoryAudio(Context=globalThis.AudioContext||globalThis.webkitAudioContext){
 let context=null,nodes=[],generation=0;
 const stop=()=>{generation++;for(const n of nodes)n.disconnect();nodes=[];};
 return {
  async connect(audio,recall){
   stop();audio.volume=recall?.5:1;
   if(!recall||!Context)return;
   const ticket=generation;
   try{context??=new Context();await context.resume();}catch{return;}
   if(ticket!==generation)return;
   // Same-origin recordings can safely enter the Web Audio graph.
   if(new URL(audio.src,globalThis.location?.href).origin!==globalThis.location?.origin)return;
   const source=context.createMediaElementSource(audio),dry=context.createGain(),delay=context.createDelay(.5),wet=context.createGain(),filter=context.createBiquadFilter(),feedback=context.createGain();
   nodes=[source,dry,delay,wet,filter,feedback];audio.volume=1;
   dry.gain.value=.48;wet.gain.value=.11;delay.delayTime.value=.19;feedback.gain.value=.18;filter.type='lowpass';filter.frequency.value=3400;
   source.connect(dry).connect(context.destination);source.connect(delay).connect(filter).connect(wet).connect(context.destination);filter.connect(feedback).connect(delay);
  },stop,dispose(){stop();void context?.close().catch(()=>{});context=null;}
 };
}
