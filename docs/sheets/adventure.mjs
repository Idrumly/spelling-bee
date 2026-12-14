import {prepareGarden} from '/spelling-bee/sheets/garden-preload.mjs';
import {readStory,saveStory} from '/spelling-bee/sheets/story-progress.mjs';
const $=id=>document.getElementById(id),video=$('credits'),replay=new URLSearchParams(location.search).get('replay')==='1',checkpoint=replay?{}:readStory();let phase=checkpoint.phase==='prologue'?'prologue':'credits',started=false;
prepareGarden(video);
const files={credits:'movies/opening-titles.mp4',prologue:'movies/prologue.mp4'};
function remember(){if(!replay&&started)saveStory({started:true,phase,time:video.currentTime});}
async function begin(){started=false;$('gate').hidden=true;$('controls').hidden=false;video.src=files[phase];video.currentTime=checkpoint.phase===phase?checkpoint.time||0:0;try{await video.play()}catch{$('gate').hidden=false;$('message').textContent='Press Begin to play.';return}checkpoint.phase=null;started=true;remember();}
async function garden(skip=false){started=false;video.pause();if(replay){$('controls').hidden=true;$('gate').hidden=false;$('message').textContent='The story is only beginning.';$('begin').textContent='Watch again';$('begin').onclick=()=>location.reload();return;}saveStory({started:true,introPassed:true,...(!skip?{introCompleted:true}:{}),destination:'/spelling-bee/sheets/tutorial-opening.html'});$('gate').hidden=false;$('message').textContent='Keeping your place in the story…';try{if(!window.planetTenCloud.checkpoint())await window.planetTenCloud.whenSaved();location.assign('/spelling-bee/sheets/tutorial-opening.html?bee='+encodeURIComponent(new URLSearchParams(location.search).get('bee')));}catch(e){$('message').textContent=e.message;$('begin').textContent='Try entering the garden';$('begin').onclick=()=>garden(skip);}}
video.addEventListener('ended',()=>{if(phase==='credits'){phase='prologue';void begin();}else void garden();});
video.addEventListener('error',()=>{$('controls').hidden=false;$('skip').hidden=false;$('gate').hidden=false;$('message').textContent='This movie could not load. Try again, or skip to the garden.';});
$('begin').onclick=begin;$('skip').onclick=()=>garden(true);$('pause').onclick=()=>{if(video.paused){video.play();$('pause').textContent='Pause';}else{video.pause();$('pause').textContent='Resume';remember();}};$('sound').onclick=()=>{video.muted=!video.muted;$('sound').textContent=video.muted?'Unmute':'Mute';};$('captions').hidden=true;
window.addEventListener('pagehide',remember,{capture:true});
const timer=setInterval(remember,15000);window.addEventListener('pagehide',()=>{clearInterval(timer);remember();video.pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){video.pause();remember();$('pause').textContent='Resume';}});
if(new URLSearchParams(location.search).get('autostart')==='1')void begin();
