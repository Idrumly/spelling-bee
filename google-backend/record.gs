// BEGIN BETA RECORDER
// Only persist a sample with an accepted new write, outside the receipt hash.
function encodeGameSave_(state,metrics){
 const {samples,...game}=state;
 const plain=JSON.stringify(game);
 if(plain.length>239800)return plain;
 try{
  const recent=Array.isArray(samples)?samples.slice(-48):[];
  if(metrics&&['Movie','Tutorial','Garden','Entrance','Hall'].includes(metrics.scene)){
   const num=(key,max)=>Number.isSafeInteger(metrics[key])&&metrics[key]>=0&&metrics[key]<=max?metrics[key]:0;
   const stage=state.aux?.opening?.stage;
   const milestone=metrics.scene==='Tutorial'&&['arrival','find','welcome','weeds','water','watering','flower','find-clover','lead-clover','collector','return-collector','power-collector','runes','runes-return','first-word-ready','first-word','opening-complete'].includes(stage)?stage:'';
   const extra={};
   if(metrics.v===2){
    extra.v=2;
    for(const [k,max] of Object.entries({activeMs:3600000,frames:1500000,stalls:100000,worstMs:3600000,flowerMs:600000,species:32,fallback:1,questionMs:600000}))extra[k]=num(k,max);
   }
   recent.push({...extra,at:Date.now(),scene:metrics.scene,milestone,fps:num('fps',360),load:num('load',3600000),save:num('save',3600000),failures:num('failures',9999),errors:num('errors',9999),graphics:num('graphics',9999)});
  }
  if(recent.length){
   const history=recent.slice(-48);
   let room=239970-plain.length;
   while(history.length&&JSON.stringify(history).length>room)history.splice(0,Math.ceil(history.length/2));
   if(history.length)return JSON.stringify({...game,samples:history});
  }
 }catch{/* Diagnostics are optional. */}
 return plain;
}
