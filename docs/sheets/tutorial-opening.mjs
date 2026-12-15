import {saveStory} from '/spelling-bee/sheets/story-progress.mjs';
const tutorialReplay=new URLSearchParams(location.search).get('tutorial-replay')==='1';
import {createGardenMusic} from '/spelling-bee/garden-music.mjs';
import {openingCue,revisedOpening,speakerNames,loadSceneAudio} from '/spelling-bee/tutorial-cues.mjs';
import {createWeedReactions} from '/spelling-bee/weed-reactions.mjs';
import {movementScript} from '/spelling-bee/tutorial-movement-script.mjs?v=flight-1';
import {createFirstWord} from '/spelling-bee/sheets/tutorial-first-word.mjs?v=clover-2';
import {inFirstWord} from '/spelling-bee/tutorial-first-word-state.mjs';
import * as T from 'three';
import {runeProps} from '/spelling-bee/tutorial-rune-props.mjs';
import {runeScript,runeDefinitions,runeNext,inRuneSection,startRune,finishRune,nextRuneHint,allRunesReady} from '/spelling-bee/tutorial-runes.mjs';
import {collectorProps} from '/spelling-bee/tutorial-collector-props.mjs';
import {collectorScript,collectorStages,collectorNext,collectorAction,shedPlace} from '/spelling-bee/tutorial-collector.mjs';
import {cloverByLumen,cloverRest,reunionScript,reunionStages,reunionNext,cloverPhase,canMeetClover,backAtLumen,openingPosition} from '/spelling-bee/tutorial-reunion.mjs?v=clover-2';
import {createWeedChatter} from '/spelling-bee/weed-chatter.mjs';
import {habitats,spawn} from '/spelling-bee/garden-exploration.mjs';
import {createGroveWorld} from '/spelling-bee/exploration-world.mjs?v=clover-2';
import {openingProps} from '/spelling-bee/tutorial-opening-props.mjs';
import {restoreOpening,pullWeed,dialogue} from '/spelling-bee/tutorial-opening-state.mjs';
import {createGardenSoundscape} from '/spelling-bee/garden-soundscape.mjs';
const openingHosted=new URLSearchParams(location.search).get('opening-host')==='1'&&window.parent!==window;
const $=id=>document.getElementById(id),key='planetTen.sheets.opening-preview.v1:'+ (new URLSearchParams(location.search).get('bee')||'preview');let saved=null;try{if(!tutorialReplay)saved=JSON.parse(localStorage.getItem(key));}catch{}let state=restoreOpening(saved),world,target=null,clips=[],reunionRows=[],collectorRows=[],runeRows=[],runeAudioPending=false,voice=new Audio(),ticket=0,started=false;
const gardenMusic=createGardenMusic();$('garden-music').checked=gardenMusic.enabled;$('garden-music').onchange=()=>gardenMusic.setEnabled($('garden-music').checked);
const sounds=createGardenSoundscape();sounds.setEnabled(true);
function setUse(text){const label=String(text).replace(/ · E$/,'');if($('use').dataset.label===label)return;$('use').dataset.label=label;const cap=document.createElement('kbd');cap.textContent='E';$('use').replaceChildren(document.createTextNode(label),cap);$('use').setAttribute('aria-label',label+'. Press E or tap.');}
function save(){window.planetTenCloud.capturePosition=null;if(tutorialReplay)return;window.planetTenCloud?.saveAux('opening',state);try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
let weedRows=[],giggleContext=null;
const weedReactions=createWeedReactions({caption:(text,opacity)=>{const el=$('weed-caption');el.textContent=text;el.hidden=opacity<=0;el.style.opacity=String(opacity);}});
const chatter=createWeedChatter({rows:()=>weedRows,display:text=>{voice.pause();ticket++;$('speech').hidden=false;$('speaker').textContent='Sp’lling';$('caption').textContent=text;$('next').hidden=true;},finished:()=>render()});
function giggle(){
 const clip=weedRows.find(r=>r.id==='weed-giggle')?.clip;
 weedReactions.setMuted(!$('ambient').checked);weedReactions.start(clip);
 if(!$('ambient').checked||clip?.url)return;sounds.unlock();
 // A soft, voiced little chuckle until the teacher records the weed's laugh.
 try{const ctx=giggleContext??=new AudioContext();ctx.resume().catch(()=>{});
 for(let i=0;i<5;i++){const t=ctx.currentTime+i*.16,o=ctx.createOscillator(),g=ctx.createGain(),vowel=ctx.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(510-i*27+(i%2)*45,t);o.frequency.exponentialRampToValueAtTime(390-i*12,t+.12);vowel.type='bandpass';vowel.frequency.value=1200+i%2*300;vowel.Q.value=.7;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.12*(1-i*.16/2)**2,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(vowel);vowel.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.15);}}
 catch{}
}
let questTimer;
function rewardQuest(message){
 const card=$('journal'),heading=card.querySelector('small');
 clearTimeout(questTimer);
 heading.textContent='✓ '+message;
 card.classList.add('quest-won');
 questTimer=setTimeout(()=>{heading.textContent='Current quest';card.classList.remove('quest-won');},3200);
}
function change(stage){if(state.stage===stage)return;chatter.stop();const previous=state.stage;state={...state,stage};save();stageAction(previous);render();}
function stageAction(previous,restoring=false){
 const reward={find:'Lumen Frond found',water:'Lumen Frond watered','find-clover':'Clover found','lead-clover':'Back at Lumen Frond','shed-search':'Collector found','return-collector':'Collector returned'}[previous];
 if(reward&&!restoring)rewardQuest(reward);
 const stage=state.stage,phase=(collectorStages.includes(stage)||inRuneSection(stage)||inFirstWord(stage))?'home':cloverPhase(stage);
 if(restoring){if(phase==='away')world.positionElder(cloverRest);else if(phase==='follow'){const p=openingPosition(state);world.positionElder({x:p.x+.8,z:p.z-1});}else if(phase==='home')world.positionElder(cloverByLumen);}
 if(stage==='welcome'){world.facePoint(cloverByLumen);world.callElder();}
 if(restoring&&['weeds','water','permission','watering','patience'].includes(stage))world.positionElder(cloverByLumen);
 if(restoring&&stage==='opening-complete')world.flyToShed();
 if(stage==='affection'&&!restoring)world.departElder(cloverRest);
 if(['flower','startled','flower-repeat','surprise'].includes(stage)){world.placeAtFirst();world.show(0,10,true);world.setSpeaking(['flower','flower-repeat'].includes(stage));}
 else {world.show(0,10,false);world.setSpeaking(false);}
 if(stage==='reunion-report')world.facePoint(cloverRest);
 if(['permission','patience','collector-check','runes-report'].includes(stage))world.facePoint(cloverByLumen);
 if(stage==='collector-forgotten'&&!restoring)startup();
 if(stage==='lead-clover')world.followElder();
 if(stage==='reunion-flower'){if(!restoring)world.settleElder();world.lookAtFlower(0);world.show(0,10,true);world.setSpeaking(true);}
}
const reunionNames={hero:'Sp’lling',elder:'Elder Clover',flower:'Lumen Frond'};
function render(){
 voice.pause();voice.onended=null;voice.onerror=null;ticket++;if(inFirstWord(state.stage)){if(document.pointerLockElement)document.exitPointerLock();document.body.dataset.stage=state.stage;firstWord.render();firstWord.activate();return;}runeAudioPending=false;$('rune-read').hidden=true;const token=ticket;document.body.dataset.stage=state.stage;
 const runeCue=state.stage==='rune-listen'?'rune-'+state.activeRune:state.stage==='rune-locked'?'rune-wait':state.stage;const base=[...reunionScript,...collectorScript,...runeScript].find(r=>r.id===runeCue),row=base?([...reunionRows,...collectorRows,...runeRows].find(r=>r.id===base.id)||base):openingCue(state.stage,clips),line=row?[['rune-listen','rune-locked'].includes(state.stage)?(runeDefinitions.find(r=>r.id===state.activeRune)?.name||'Guardian')+' Monolith':speakerNames[row.speaker]||'Guardian',row.text]:dialogue[state.stage];
 $('objective').textContent=({arrival:'Garden tending time',find:'Fly to the tallest flower at the back of the garden',call:'Lumen Frond',welcome:'Help Lumen Frond',weeds:`Look down by Lumen Frond’s stalk. Pull the weeds · ${state.weeds.length} / 3`,water:'Use the watering can beside Lumen Frond',watering:'A little water and a question',patience:'Listen to Clover',affection:'A quiet moment',flower:'Listen…',surprise:'Lumen Frond spoke!','find-clover':'Find Elder Clover','lead-clover':'Lead Clover back to Lumen Frond','shed-next':'Go through the entrance arch to Clover’s shed','shed-look':'Clover’s shed','shed-search':'Pick up the Seed Collector on the workbench','return-collector':'Bring the collector back to Clover','power-collector':'Switch on the Seed Collector','runes-next':'Visit each guardian stone. Save Learn for last · '+(state.runes?.length||0)+' / 6','rune-listen':'Listen to the guardian stone','rune-locked':'Learn awaits the other runes','runes-return':'Return to Clover and Lumen','first-word-ready':'Ready for Lumen’s first word'})[state.stage]||(reunionScript.slice(0,4).some(r=>r.id===state.stage)?'Tell Clover what happened':collectorStages.includes(state.stage)?'The Seed Collector':'Lumen’s gift');
 $('speech').hidden=!line;$('next').hidden=!line||state.stage==='water';$('next').onclick=advance;$('next').textContent='Continue';
 if(line){$('speaker').textContent=line[0];$('caption').textContent=line[1].replace(/\[[^\]]*\]/g,'');if(state.stage==='rune-listen')$('next').textContent='I’ve read it';const clip=row?.clip;if(clip?.url){voice.src=clip.url;voice.playbackRate=['rune-listen','rune-locked'].includes(state.stage)?1:line[0]==='Elder Clover'?1.15:1.25;const runeLine=state.stage==='rune-listen';runeAudioPending=runeLine;if(runeLine){$('next').hidden=true;$('rune-read').hidden=false;}const failed=()=>{if(token!==ticket)return;runeAudioPending=false;$('next').hidden=false;$('rune-read').hidden=true;};voice.onerror=failed;voice.onended=()=>{if(token===ticket&&state.stage!=='water'){runeAudioPending=false;advance();}};voice.play().catch(failed);}}
 if(state.stage==='first-word-ready'){$('speech').hidden=false;$('speaker').textContent='Sp’lling';$('caption').textContent='All six runes are awake. Lumen, I’m ready to learn your word.';$('next').hidden=true;}
}
function advance(){if(['rune-listen','rune-locked'].includes(state.stage)){if(!runeAudioPending)applyRuneState(finishRune(state));return;}const next={arrival:'find',call:'welcome',welcome:'weeds',permission:'watering',watering:'patience',patience:'affection',affection:'flower',flower:'startled',startled:'flower-repeat','flower-repeat':'surprise',surprise:'find-clover',...reunionNext,...collectorNext,...runeNext}[state.stage];if(next)change(next);}
$('next').onclick=advance;
const props=openingProps(()=>state,id=>{if(id==='water'&&state.stage==='water')change(revisedOpening(clips)?'permission':'watering');else{const next=pullWeed(state,id);if(next!==state){state=next;rewardQuest(state.weeds.length===3?'All three weeds cleared!':'Weed pulled · '+state.weeds.length+' of 3');giggle();save();document.body.dataset.stage=state.stage;$('objective').textContent=state.stage==='water'?'Use the watering can beside Lumen Frond':`Look down by Lumen Frond’s stalk. Pull the weeds · ${state.weeds.length} / 3`;chatter.push(state.weeds.length-1);}}},t=>{target=t;$('use').hidden=!t;setUse(t?t.label+' · E':'');},()=>change(revisedOpening(clips)?'welcome':'call'));
let latestPlayer=null,latestElder=null,menuVoiceTicket=null,hiddenVoiceTicket=null;
function actCollector(action){if(inFirstWord(state.stage)){void firstWord.use(action==='seed'?'seed':action.replace('rune:',''));return;}const next=latestPlayer&&collectorAction(state.stage,action,latestPlayer);if(next)change(next);}
const collector=collectorProps(()=>state,actCollector);
const firstWord=createFirstWord({getState:()=>state,setState:next=>{state=next;document.body.dataset.stage=state.stage;save();},world:()=>world,collector});
function applyRuneState(next){if(next===state)return;if((next.runes?.length||0)>(state.runes?.length||0))rewardQuest('Rune awakened · '+next.runes.length+' of 6');voice.pause();ticket++;state=next;save();stageAction();render();}
const runes=runeProps(()=>state,id=>applyRuneState(startRune(state,id,latestPlayer)));
$('rune-read').onclick=()=>{voice.pause();ticket++;runeAudioPending=false;$('rune-read').hidden=true;$('next').hidden=false;$('next').textContent='I’ve read it';};
function canReportRunes(){return state.stage==='runes-return'&&allRunesReady(state.runes)&&latestPlayer&&latestElder&&Math.hypot(latestPlayer.x-latestElder.position.x,latestPlayer.z-latestElder.position.z)<5;}
function startup(){if(!$('ambient').checked)return;try{const ctx=giggleContext??=new AudioContext();ctx.resume().catch(()=>{});const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(110,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(660,ctx.currentTime+.7);g.gain.setValueAtTime(.001,ctx.currentTime);g.gain.linearRampToValueAtTime(.08,ctx.currentTime+.1);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+1);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+1);}catch{}}
function meetClover(){if(canReportRunes()){change('runes-report');return;}if(latestPlayer&&canMeetClover(state.stage,latestPlayer,latestElder?.position))change('reunion-report');else if(latestPlayer&&latestElder&&Math.hypot(latestPlayer.x-latestElder.position.x,latestPlayer.z-latestElder.position.z)<5)actCollector('clover');}
function cloverTarget(ray){return latestElder?.visible&&latestPlayer&&(canReportRunes()||canMeetClover(state.stage,latestPlayer,latestElder.position)||(collectorAction(state.stage,'clover',latestPlayer)&&Math.hypot(latestPlayer.x-latestElder.position.x,latestPlayer.z-latestElder.position.z)<5))&&ray.intersectObject(latestElder,true).length>0;}
const activity={
 ready:props.ready,
 mount(scene){props.mount(scene);collector.mount(scene);runes.mount(scene);},typing:()=>firstWord.practising,canMove:(x,z)=>!firstWord.practising&&collector.canMove(x,z),
 use(ray,options){if(runes.use(ray))return true;if(collector.use(ray,options))return true;if(cloverTarget(ray)){meetClover();return true;}return props.use(ray);},
 update(context){latestPlayer=context.player;latestElder=context.elder;props.update(context);weedReactions.update(context.dt);collector.update(context);runes.update(context);if(!inFirstWord(state.stage))actCollector('arrive');
 if(inFirstWord(state.stage)&&!state.firstWord?.owned&&Math.hypot(context.player.x-habitats[0].x,context.player.z-habitats[0].z)>10){world.placeAtFirst();firstWord.hint();}
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(0,0),context.camera);
 if(collectorStages.includes(state.stage)||inRuneSection(state.stage)||inFirstWord(state.stage)){
  const t=inFirstWord(state.stage)?collector.target(ray):inRuneSection(state.stage)?runes.target(ray):collector.target(ray)||(collectorAction(state.stage,'power',context.player)?{label:'Switch on Seed Collector'}:null);
  $('use').hidden=!t;setUse(t?t.label+' · E':'');
 }
 if(['find-clover','return-collector','runes-return'].includes(state.stage)){
  const talk=cloverTarget(ray);if(talk){$('use').hidden=false;setUse('Talk to Elder Clover · E');}else if(state.stage!=='runes-return')$('use').hidden=true;
 }
 if(backAtLumen(state.stage,context.player,context.elder?.position))change('reunion-flower');
 }};
$('use').onclick=()=>world?.interact();
const audioReady=Promise.all(['tutorial','reunion','collector','runes','weeding','movement'].map(scene=>loadSceneAudio(scene))).then(([a,b,c,d,e,f])=>{clips=a;reunionRows=b;collectorRows=c;runeRows=d;weedRows=e;movementRows=f;});
audioReady.catch(()=>{});
let movementRows=[],movementIndex=0,movementResume=false;const movementVoice=new Audio();movementVoice.preload='none';
try{world=await createGroveWorld({canvas:$('world'),activity,onSave:exploration=>{if(started&&!world?.arriving){state={...state,position:exploration.position};try{localStorage.setItem(key,JSON.stringify(state));}catch{}window.planetTenCloud.capturePosition=save;if(!window._lastOpeningMoveSave||Date.now()-window._lastOpeningMoveSave>60000){window._lastOpeningMoveSave=Date.now();save();}}},exploration:state.stage==='arrival'?undefined:{arrivalSeen:true,position:state.position|| (state.stage==='find'?{...spawn}:openingPosition(state))},onFailure:()=>{window.beeMetrics?.graphicsError();$('loading').hidden=false;$('loading').textContent='The garden could not load. Please reload to try again.';},onNotice:()=>{}});await Promise.all([world.ready,audioReady]);world.resetElder();$('loading').replaceChildren();const begin=document.createElement('button');begin.textContent=saved?'Continue garden tending':'Enter the garden';$('loading').append(begin);window.beeMetrics?.ready();begin.onclick=async()=>{started=true;if(!tutorialReplay)saveStory({started:true,introPassed:true,destination:"/spelling-bee/sheets/tutorial-opening.html"});world.setEnabled(true);gardenMusic.start();sounds.setEnabled($('ambient').checked,{gesture:true});$('loading').hidden=true;world.activate();while(world.arriving)await new Promise(r=>setTimeout(r,80));stageAction(null,true);if(!saved){openMovement();movementResume=true;}else render();};if(openingHosted){world.setEnabled(false);window.planetTenTutorial={enter:()=>{if(!started)begin.click();}};window.parent.postMessage({type:'garden-ready'},location.origin);}}catch(e){if(openingHosted)window.parent.postMessage({type:'garden-error'},location.origin);$('loading').textContent=e.message||'The garden could not load. Please reload to try again.';console.error(e);}
$('menu-open').onclick=()=>{menuVoiceTicket=!voice.paused?ticket:null;firstWord.pause();voice.pause();chatter.pause();weedReactions.pause();giggleContext?.suspend();world?.setPaused(true);sounds.setPaused(true);gardenMusic.setPaused(true);$('menu').showModal();};$('close').onclick=()=>$('menu').close();$('menu').addEventListener('close',()=>{world?.setPaused(false);sounds.setPaused(false);gardenMusic.setPaused(false);chatter.resume();weedReactions.resume();if(menuVoiceTicket===ticket&&!inFirstWord(state.stage))voice.play().catch(()=>{});menuVoiceTicket=null;});$('look').onclick=()=>{$('menu').addEventListener('close',()=>world?.mouseLook(),{once:true});$('menu').close();};$('replay-line').onclick=()=>{$('menu').close();if(inFirstWord(state.stage)){firstWord.replay();return;}if(!chatter.active)render();};$('reset').onclick=()=>{try{if(!tutorialReplay)localStorage.removeItem(key);}catch{}location.reload();};$('ambient').onchange=()=>{sounds.setEnabled($('ambient').checked,{gesture:true});weedReactions.setMuted(!$('ambient').checked);};$('hint').onclick=()=>{if(inFirstWord(state.stage)){$('menu').close();firstWord.hint();return;}chatter.stop();if(['rune-listen','rune-locked'].includes(state.stage)){state={...state,activeRune:null,stage:allRunesReady(state.runes)?'runes-return':'runes-next'};save();render();}voice.pause();ticket++;$('menu').close();if(state.stage==='find-clover')world.facePoint(cloverRest);if(['lead-clover','return-collector','power-collector','runes-return','first-word-ready'].includes(state.stage))world.faceFlower(0);if(['shed-next','shed-look','shed-search'].includes(state.stage))world.facePoint(shedPlace);const nextRune=inRuneSection(state.stage)&&latestPlayer?nextRuneHint(state,latestPlayer):null;if(state.stage==='runes-next'&&nextRune)world.facePoint(nextRune);$('speech').hidden=false;$('speaker').textContent='Sp’lling';$('caption').textContent=state.stage==='find-clover'?'Clover flew toward the moon pool. I can follow the path back through the garden and look for his wings.':state.stage==='lead-clover'?'Clover is following me. Let’s take the path back to Lumen’s tall blossom.':['shed-next','shed-look','shed-search'].includes(state.stage)?'Clover’s shed is just outside the arch, on the right as I leave. I should look on the workbench for his old collector.':state.stage==='return-collector'?'I have the collector and its batteries. Clover is waiting beside Lumen. I can talk to him when I get back.':state.stage==='power-collector'?'The Double Bees are in. I can touch the collector to switch it on.':state.stage==='runes-next'?(state.runes?.length===5?'Only Learn is waiting now. I can return to its stone.':'The smaller stone arches have symbols near their feet. I should touch a symbol and hear its story.'):state.stage==='runes-return'?'All six symbols are on my collector! Clover is waiting beside Lumen.':state.stage==='find'?'Lumen is at the far end of the garden. I can follow the left-hand path around the stones. Look for her tall pink-and-gold blossom!':state.stage==='weeds'?'Puffroot, Squintleaf and Thistlewick are beside Lumen’s roots. I can look down and pull them.':state.stage==='water'?'There’s the full watering can beside Lumen. Just what she needs.':'Let’s finish helping Lumen Frond.';$('next').hidden=false;$('next').textContent='Back';$('next').onclick=()=>{$('next').onclick=advance;render();};};
for(const b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);world?.moveKey(b.dataset.key,true);};for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>world?.moveKey(b.dataset.key,false));}
document.addEventListener('keydown',e=>{if(!inFirstWord(state.stage)&&e.code==='Space'&&!$('speech').hidden&&e.target===$('world')){e.preventDefault();if(!$('next').hidden)$('next').click();}});document.addEventListener('visibilitychange',()=>{sounds.setHidden(document.hidden);gardenMusic.setPaused(document.hidden||$('menu').open);if(document.hidden){hiddenVoiceTicket=!voice.paused?ticket:null;voice.pause();chatter.pause();weedReactions.pause();giggleContext?.suspend();}else if(!$('menu').open&&!$('movement').open){chatter.resume();weedReactions.resume();if(hiddenVoiceTicket===ticket&&!inFirstWord(state.stage))voice.play().catch(()=>{});hiddenVoiceTicket=null;}});window.addEventListener('pagehide',()=>{voice.pause();chatter.dispose();weedReactions.dispose();giggleContext?.close();sounds.dispose();gardenMusic.dispose();world?.dispose();});

function showMovement(){movementVoice.pause();const base=movementScript[movementIndex],row=movementRows.find(r=>r.id===base.id&&(base.id!=='movement-look'||r.text===base.text))||base;$('movement-copy').textContent=row.text.replace(/\[[^\]]*\]/g,'');$('movement-keys').hidden=movementIndex===0;$('movement-yes').textContent=movementIndex===0?'Yes, show me':movementIndex===movementScript.length-1?'Let’s explore':'Next';$('movement-skip').textContent=movementIndex===0?'I’m ready to explore':'Skip help';if(row.clip?.url){movementVoice.src=row.clip.url;movementVoice.playbackRate=1.25;movementVoice.play().catch(()=>{});}}
function openMovement(){movementResume=!!voice.getAttribute('src')&&!voice.ended;voice.pause();chatter.pause();weedReactions.pause();world?.setPaused(true);sounds.setPaused(true);gardenMusic.setPaused(true);movementIndex=0;showMovement();$('movement').showModal();}
$('movement-yes').onclick=()=>{if(movementIndex===movementScript.length-1)$('movement').close();else{movementIndex++;showMovement();}};
$('movement-skip').onclick=()=>$('movement').close();
$('movement').addEventListener('close',()=>{movementVoice.pause();world?.setPaused(false);sounds.setPaused(false);gardenMusic.setPaused(false);chatter.resume();weedReactions.resume();if(movementResume)render();});
$('movement-help').onclick=()=>{$('menu').close();openMovement();};
document.addEventListener('visibilitychange',()=>{if(document.hidden)movementVoice.pause();});
window.addEventListener('pagehide',()=>movementVoice.pause());
