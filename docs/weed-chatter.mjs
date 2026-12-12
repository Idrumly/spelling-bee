import {weedingScript} from './weeding-script.mjs';
// Short action lines queue without locking movement or making the player click Continue.
export function createWeedChatter({rows,display,finished}){
 const audio=new Audio(),queue=[];let timer=0,token=0,paused=false;
 const clear=()=>{token++;clearTimeout(timer);audio.pause();audio.onended=audio.onerror=null;};
 function play(){
  clear();if(paused||!queue.length)return;
  const current=queue[0],row=rows().find(r=>r.id===current.id)||current,id=token;
  display(row.text);
  const done=()=>{if(id!==token)return;clear();queue.shift();if(queue.length)play();else finished();};
  if(row.clip?.url){audio.src=row.clip.url;audio.playbackRate=1.25;audio.onended=done;audio.onerror=()=>{if(id===token)timer=setTimeout(done,3500);};audio.play().catch(()=>{if(id===token){clearTimeout(timer);timer=setTimeout(done,3500);}});timer=setTimeout(done,Math.max(8000,((row.clip.duration||20)/1.25+3)*1000));}
  else timer=setTimeout(done,Math.max(2500,Math.min(6500,row.text.length*65)));
 }
 return {get active(){return queue.length>0;},push(index){if(!weedingScript[index]||index>2)return;queue.push(weedingScript[index]);if(queue.length===1)play();},pause(){paused=true;clear();},resume(){paused=false;if(queue.length)play();},stop(){clear();queue.length=0;paused=false;},dispose(){clear();queue.length=0;audio.removeAttribute('src');}};
}
