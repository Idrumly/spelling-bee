// Frozen Hollow is already a full loop. Keep the original Vorbis sample boundaries.
const slider=document.getElementById('hall-volume');
const key='planetTen.hallMusic.v1';
try{
 const saved=localStorage.getItem(key);
 const garden=JSON.parse(localStorage.getItem('planetTen.gardenSound.v1')||'{}');
 slider.value=saved??(garden.enabled===false?0:Math.round(60*(garden.volume??.25)));
}catch{}
const track=new Audio();
track.loop=true;
track.preload='none';
track.src=new URL('./media/frozen-hollow.ogg',import.meta.url).href;
let unlocked=false,pending=false,away=false;
let scoreGain=1;
window.addEventListener('hall-score',event=>{
 if(!Number.isFinite(event.detail))return;
 scoreGain=Math.max(0,Math.min(1.6,event.detail));sync();
});
function sync(){
 const quiet=document.getElementById('question-stop')?.hidden===false;
 const blocked=away||document.hidden||document.body.classList.contains('celebrating')||
  document.getElementById('library-memory')?.hidden===false;
 track.volume=Math.min(1,scoreGain*slider.valueAsNumber/100*(quiet?.15:1));
 if(blocked||!track.volume){track.pause();return;}
 if(!unlocked||pending||!track.paused||track.error)return;
 pending=true;
 track.play().catch(()=>{}).finally(()=>{pending=false;});
}
function unlock(){unlocked=true;sync();}
for(const type of ['pointerdown','keydown'])window.addEventListener(type,unlock,true);
slider.addEventListener('input',()=>{
 try{localStorage.setItem(key,slider.value);}catch{}
 unlock();
});
document.addEventListener('visibilitychange',sync);
window.addEventListener('pagehide',()=>{away=true;sync();});
window.addEventListener('pageshow',()=>{away=false;sync();});
const observer=new MutationObserver(records=>{
 if(records.some(({target})=>target===document.body||target.id==='question-stop'||target.id==='library-memory'))sync();
});
observer.observe(document.body,{attributes:true,attributeFilter:['hidden'],subtree:true});
const bodyObserver=new MutationObserver(sync);
bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
