import {flip} from './journal-turn.mjs';
import {bindBook} from './lore-book.mjs?v=quill5';
import {readStory,saveStory} from './story-progress.mjs';
import {chapterOneGate,chapterOneTarget,chapters,apprenticeFinds} from './lore-catalog.mjs';
import {installGraphicsDownload} from './garden-download.mjs';
import {spelling,correctSpelling,caseOnly} from './spelling-case.mjs';
import {colourForWord,colouredName} from './flower-colours.mjs';
import {colourIllustration} from './flower-colour-image.mjs';
import {speciesForRound} from './plant-catalog.mjs';
import {flowerCollection,renderFlowerJournal,journalScore,matchesJournalFilter} from './flower-journal.mjs?v=score-32';
import {createPracticeCard} from './practice-card.mjs';
import {hallJourney,honeyHexes,nextSeedIndex} from './hall-journey.mjs';
import {openProgress} from './central-progress.mjs';
import {tutorialHandoff,studySummary} from './garden-visit.mjs';
import {createGardenSoundscape} from './garden-soundscape.mjs?v=moonbloom-3';
import {createModuleTransition} from './game-module.mjs';
const moduleTransition=createModuleTransition('moonbloom-exploration');
import {createSeedkeeperView} from './seedkeeper-view.mjs';
import {makeTrail} from './garden-trail.mjs';
import {habitats,spawn,restoreExploration} from './garden-exploration.mjs';
import {recordedQuestions} from './bee-flower-recordings.mjs';
import {beeAvatar} from './bee-avatar.mjs';
import {defaultLook} from './bee-playground-rules.mjs';
import {createHeroAlphabet} from './hero-alphabet.mjs';
import {sentenceHint} from './sentence-hint.mjs';
import {feedbackFor} from './bee-tutor.mjs';
import {emptyStudy,prize,ready,finishPetal,recallAttempt,settleStudy,restoreGarden,nextGarden,normalizeAnswer,studied,requiredClues,tutorialGarden,inheritTutorialSeed} from './flower-study.mjs';
import {plants,flowerArt,icon,tattooSites} from './flower-art.mjs?v=seeds-2';
import {createStudyAudio} from './flower-audio.mjs';
const $=id=>document.getElementById(id),labels={sentence:'Sentence',definition:'Definition',partOfSpeech:'Part of speech',wordHistory:'Word history',human:'Human voice',show:'Show / hide'};
const cardHost=document.createElement('div');$('answer').before(cardHost);const practiceCard=createPracticeCard(cardHost);practiceCard.clear();const cardControls=document.createElement('div');cardControls.className='practice-card-controls';cardHost.after(cardControls);cardControls.append($('hide-word'));
const audio=createStudyAudio(),letters=createHeroAlphabet(),rememberedMarks=new Set();
const soundscape=createGardenSoundscape({onUnavailable:()=>{$('garden-sound-note').textContent='Garden audio is unavailable in this browser. Spoken clues are still available.';}});
let soundPrefs={enabled:true,volume:.25};try{soundPrefs={...soundPrefs,...JSON.parse(localStorage.getItem('planetTen.gardenSound.v1')||'{}')};}catch{}
soundscape.setVolume(soundPrefs.volume);soundscape.setEnabled(soundPrefs.enabled);$('garden-sound').checked=soundscape.enabled;$('garden-volume').value=Math.round(soundscape.volume*100);$('garden-volume-value').textContent=$('garden-volume').value+'%';
function saveSound(){try{localStorage.setItem('planetTen.gardenSound.v1',JSON.stringify({enabled:soundscape.enabled,volume:soundscape.volume}));}catch{}}
$('garden-sound').onchange=()=>{soundscape.setEnabled($('garden-sound').checked,{gesture:true});saveSound();};$('garden-volume').oninput=()=>{soundscape.setVolume(Number($('garden-volume').value)/100);$('garden-volume-value').textContent=$('garden-volume').value+'%';saveSound();};
const unlockSound=e=>{if(e.isTrusted)soundscape.unlock();};document.addEventListener('pointerdown',unlockSound);document.addEventListener('keydown',unlockSound);
document.addEventListener('visibilitychange',()=>soundscape.setHidden(document.hidden));window.addEventListener('pagehide',()=>{soundscape.dispose();document.removeEventListener('pointerdown',unlockSound);document.removeEventListener('keydown',unlockSound);});
let words=[],profile,current=null,mode='study',answer='',active='',epoch=0,peekTimer=null,hideDeadline=0,memory=false,profileKey='',scope='sample',storageOK=true,wordSources={};
let central=null;let world=null,worldLoading=false;
let journalEntries=[],journalRequest=0,page=0,firstGift=false;
const narrowBook=matchMedia('(max-width:760px)');
const book=$('flower-log'),grid=$('flower-log-grid');
let journalLore;
function recallSeed(w){
 if(!words.some(entry=>entry.word===w)){
  let note=book.querySelector('.seed-unavailable');
  if(!note){note=document.createElement('p');note.className='seed-unavailable';note.setAttribute('role','status');book.querySelector('.lore-tabs').after(note)}
  note.textContent='That recording is unavailable. Your seed is safe.';return;
 }
 book.close();openFlower(w,true);
}
const illuminations=bindBook(book,()=>{
 if(!profile)return {hallOpen:false};
 const {round,collection}=profile;
 const {hallOpen=false,librarySeen=false,mastered=[]}=journalLore??central?.initial?.lore??{};
 return {round,collection,hallOpen,librarySeen,mastered,found:apprenticeFinds(collection,{hallOpen,librarySeen,mastered})};
},recallSeed);
function turn(delta){
 book.classList.remove('first-gift');page+=delta;paintFlowerLog();book.scrollTop=0;
 flip(book,delta);
}
$('next-page').onclick=()=>turn(1);
$('prev-page').onclick=()=>turn(-1);
narrowBook.addEventListener('change',()=>{if(book.open){page=0;paintFlowerLog()}});
function closeBook(e){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 e.preventDefault();if(book.classList.contains('closing'))return;
 const target=$(document.body.classList.contains('studying')?'seed-pouch':'flower-log-open').getBoundingClientRect(),rect=book.getBoundingClientRect();
 book.style.setProperty('--dock-x',target.left+target.width/2-rect.left-rect.width/2+'px');
 book.style.setProperty('--dock-y',target.top+target.height/2-rect.top-rect.height/2+'px');
 book.classList.add('closing');
 const finish=()=>{book.classList.remove('closing');if(book.open)book.close()};
 Promise.allSettled(book.getAnimations().map(a=>a.finished)).then(finish);
}
book.querySelector('form').onsubmit=closeBook;
book.addEventListener('cancel',closeBook);
function paintFlowerLog(){
 const filter=$('flower-log-filter').value;
 const entries=journalEntries.filter(e=>matchesJournalFilter(e,filter));
 const size=narrowBook.matches?4:8,pages=Math.max(1,Math.ceil(entries.length/size));
 page=Math.max(0,Math.min(page,pages-1));
 $('prev-page').disabled=page===0;$('next-page').disabled=page===pages-1;
 $('page-number').textContent=narrowBook.matches?'Page '+(page+1)+' of '+pages:'Pages '+(page*2+1)+'–'+(page*2+2)+' of '+(pages*2);
 renderFlowerJournal(grid,entries.slice(page*size,page*size+size),{filter,current:profile?.round||[],size:catalogSize});
 const {species,totalSpecies,variants,totalVariants}=journalScore(journalEntries);
 const loaded=journalEntries.length>0;
 $('flower-log-count').textContent=loaded?species+' / '+totalSpecies+' species':'';
 $('variant-count').textContent=loaded?variants+' / '+totalVariants+' combinations':'';
 $('flower-log-progress').max=totalVariants;
 $('flower-log-progress').value=variants;
 $('journal-totals').hidden=!loaded;
 if(!loaded)grid.replaceChildren();
}
async function openFlowerLog(showSeeds=false){
 book.querySelector('.seed-unavailable')?.remove();
 illuminations.reset(showSeeds);page=0;book.scrollTop=0;if(!book.open)openDialog('flower-log');const ticket=++journalRequest;
 $('flower-log-status').textContent='Opening your saved journal…';$('flower-log-retry').hidden=true;
 journalEntries=profile.roundNumber===1?flowerCollection([profile.round],Object.keys(profile.collection),[catalogSize]):[];paintFlowerLog();
 if(profile.roundNumber===1){
  $('flower-log-status').textContent=book.classList.contains('first-gift')?'Your first discovery! Lumen Frond gave you the word “hive”.':'Collect a seed to reveal its flower.';
  return;
 }
 try{
  if(central){
   await central.whenSaved();
   const response=await fetch('/api/player-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'flower-journal',bee:beeId}),signal:AbortSignal.timeout(90000),cache:'no-store'});
   const data=await response.json();if(!response.ok)throw Error(data.error||'Could not open your journal.');
   if(ticket!==journalRequest)return;journalLore=data.lore;illuminations.refresh();journalEntries=flowerCollection().map(e=>data.entries.find(saved=>saved.slug===e.slug)??e);
  }else journalEntries=flowerCollection([profile.round],Object.keys(profile.collection),[catalogSize]);
  paintFlowerLog();$('flower-log-status').textContent=central?'Each new flower colour counts once, including the original.':'Sample garden: this page shows flowers from the current round.';
 }catch(error){if(ticket!==journalRequest)return;$('flower-log-status').textContent=error.message;$('flower-log-retry').hidden=false;}
}
$('flower-log-open').onclick=()=>void openFlowerLog();
$('flower-log-retry').onclick=()=>void openFlowerLog();
$('flower-log-filter').onchange=()=>{book.classList.remove('first-gift');page=0;paintFlowerLog()};
book.addEventListener('close',()=>{
 journalRequest++;book.classList.remove('first-gift');
 const dock=document.body.classList.contains('studying')?$('seed-pouch'):$('flower-log-open');dock.focus({preventScroll:true});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  dock.animate([{boxShadow:'0 0 0 0 #ffdd80'},{boxShadow:'0 0 28px 8px #ffcf68',transform:'scale(1.1)'},{boxShadow:'0 0 0 0 transparent'}],{duration:1100});
});
function revealFirstGift(){
 if(!firstGift)return;
 firstGift=false;book.classList.add('first-gift');$('flower-log-filter').value='all';
 void openFlowerLog();
}
let portrait=null,portraitTicket=0,keeperView=null;
function closePortrait(){keeperView?.dispose();keeperView=null;portraitTicket++;portrait?.dispose();portrait=null;}
function flowerReaction(kind){if(memory)return;soundscape.cue(kind);if(world?.inWorldStudy)world.react(kind);else portrait?.react(kind);}
function syncPortrait(){world?.setSpeaking(!memory&&!!active);if(!portrait)return;const states={};for(const k of [...Object.keys(labels),'hear','test']){const b=k==='hear'?$('hear'):k==='test'?$('test-petal'):$('petals').querySelector('[data-kind="'+k+'"]');states[k]={done:b?.classList.contains('done'),active:active===k,unavailable:!b||b.disabled||(k==='test'&&b.hidden)};}const needs=requiredClues(word());states.seed={visible:!memory&&!study().settled,progress:needs.filter(k=>study().listened.includes(k)).length/Math.max(1,needs.length),ready:!memory&&ready(study())&&!study().settled};portrait.sync(states);}
async function startPortrait(){closePortrait();keeperView=createSeedkeeperView($('keeper-seed'),current);const needs=requiredClues(word());keeperView.sync(needs.filter(k=>study().listened.includes(k)).length/Math.max(1,needs.length),memory||!!study().settled,!memory&&ready(study()));const inWorld=!!current&&$('world-3d').checked&&!!world?.inWorldStudy;document.body.classList.toggle('world-study',inWorld);if(inWorld||!current||!$('world-3d').checked)return;const ticket=portraitTicket;try{const {createFlowerPortrait}=await import('./flower-portrait.mjs?v=soundscape-1');if(ticket!==portraitTicket||!current)return;portrait=createFlowerPortrait({host:$('flower-picture'),flower:$('flower'),species:speciesAt(groveIndex),colour:colourAt(groveIndex),onFailure:()=>{portrait=null;}});syncPortrait();}catch{/* Existing illustrated flower remains usable. */}}
const speciesAt=i=>speciesForRound(profile?.round||[],catalogSize)[i]??0;
let currentColours=[],catalogSize=32;
const colourAt=i=>currentColours[i]||'original';
const flowerName=i=>colouredName(plants[speciesAt(i)][0],colourAt(i));
let groveIndex=0,swipeStart=null,suppressPlantClickUntil=0;
const teacher=new URLSearchParams(location.search).get('source')==='teacher'||location.hostname.endsWith('.chatgpt.site');
const beeId=new URLSearchParams(location.search).get('bee')||'preview';
const hex=n=>(n/2).toLocaleString('en-CA',{maximumFractionDigits:1});
const target=()=>word()?.displayWord||spelling(current);
const word=()=>words.find(w=>w.word===current);
// Rehearsing an owned seed must never replace the proof of its first collection.
let review=null;
const study=()=>review??profile.studies[current]??emptyStudy();
function recordStudy(value){
 if(review){review=value;return;}
 profile.studies[current]=value;
 save();
}
function reviewWord(){
 if(!profile.collection[current])return;
 memory=false;mode='study';
 review={...emptyStudy(),listened:[...requiredClues(word())]};
 $('encounter').classList.remove('memory');
 updatePetals();showWord();
}

function save(){window.planetTenCloud.capturePosition=null;central?.save('garden',profile);try{localStorage.setItem(profileKey,JSON.stringify(profile));}catch{storageOK=false;$('save-note').textContent='Storage unavailable: this visit will not be saved. Keep this tab open.';}updateHud();}
let progressMark='',searchSeconds=0,dismissed=false,trail=null,previousGoal=null,pendingReward='',rewardTimer,noticeTimer;
const quest=$('checklist-open'),route=$('clover-route');
function celebrateQuest(){
 if(!pendingReward||current)return;
 clearTimeout(rewardTimer);
 quest.querySelector('.quest-kicker').textContent='✓ '+pendingReward;
 pendingReward='';
 quest.classList.remove('quest-won');
 void quest.offsetWidth;
 quest.classList.add('quest-won');
 rewardTimer=setTimeout(()=>{
  quest.classList.remove('quest-won');
  quest.querySelector('.quest-kicker').textContent='Moonbloom Garden';
 },4500);
}
function gardenNotice(text){
 clearTimeout(noticeTimer);
 $('explore-notice').textContent=text;
 noticeTimer=setTimeout(()=>$('explore-notice').textContent='',7000);
}
function stopTrail(){
 trail=null;route.hidden=true;searchSeconds=0;
 $('stop-trail').hidden=true;
}
function showTrail(index){
 if((index!==null&&index<0)||!world)return;
 const elder=index===null;
 const goal=elder?world.navigation.clover:habitats[index];
 trail={index,guide:makeTrail(goal)};
 $('stop-trail').hidden=false;
 updateTrail();
}
function updateTrail(){
 if(!trail||!world||current||document.hidden||world.arriving||!$('world-3d').checked||document.querySelector('dialog[open]'))return;
 const {position,nearClover,nearest,ready}=world.navigation;
 const {index,guide}=trail,elder=index===null;
 const reached=elder?nearClover:nearest===index&&!nearClover;
 const opening=reached&&!elder&&!ready;
 const {turn,instruction}=guide(position);
 const label=elder?'Elder Clover':habitats[index].name;
 const text=opening?'Stop here · The flower is waking up':reached?(elder?'Talk to Clover':'Study '+flowerName(index))+' · E or tap':instruction+' · '+label;
 if(route.lastElementChild.textContent!==text)route.lastElementChild.textContent=text;
 const rotation='rotate('+(reached?0:turn)+'rad)';
 if(trail.rotation!==rotation){route.firstElementChild.style.transform=rotation;trail.rotation=rotation;}
 const symbol=opening?'Ⅱ':reached?'✓':'↑';
 if(route.firstElementChild.textContent!==symbol)route.firstElementChild.textContent=symbol;
 if(route.hidden)route.hidden=false;
}
$('stop-trail').onclick=()=>{stopTrail();dismissed=true;$('checklist').close();};
function gardenGoal(){
 const found=new Set(profile.exploration?.found||[]);
 profile.round.forEach((w,i)=>{if(profile.collection[w])found.add(i)});
 const total=profile.round.length,owned=profile.round.filter(w=>profile.collection[w]).length;
 const mark=[profile.roundNumber,found.size,owned].join('-');
 if(mark===progressMark){celebrateQuest();return;}
 progressMark=mark;searchSeconds=0;dismissed=false;
 if(previousGoal?.round===profile.roundNumber){
  if(owned>previousGoal.owned){
   pendingReward=owned===total?'All '+total+' seeds collected!':'Memory seed collected!';
   stopTrail();
  }else if(found.size>previousGoal.found)pendingReward=found.size===total?'Every flower found!':'Flower discovered!';
 }else stopTrail();
 previousGoal={round:profile.roundNumber,found:found.size,owned,total};
 $('found-count').textContent=found.size+' of '+total+' flowers found';
 $('quest-title').textContent=owned===total?'Visit Clover by the shed for your test':found.size===total?'Earn the remaining seeds':found.size>owned?'Study a flower for its seed':'Find the next flower';
 $('seed-track').replaceChildren(...profile.round.map((w,i)=>{
  const gem=document.createElement('i');gem.className=i<owned?'filled':'';return gem;
 }));
 $('elder-hint').textContent=owned===total?'Take the test with Elder Clover':'Ask Clover for directions';
 celebrateQuest();
}
setInterval(()=>{
 if(!profile||!world||!previousGoal||!$('world-3d').checked||current||document.hidden||world.arriving||document.querySelector('dialog[open]')||trail||dismissed)return;
 if(previousGoal.owned===previousGoal.total){showTrail(null);return;}
 if(++searchSeconds===90){
  const i=world.nextFlower();
  if(i>=0){
   showTrail(i);
   gardenNotice('Elder Clover: Follow my golden arrow. When it points up, fly straight ahead!');
  }
 }
},1000);
setInterval(updateTrail,180);
function updateHud(){const seedCount=Object.keys(profile.collection).length;$('pouch-count').textContent=seedCount+' seed'+(seedCount===1?'':'s');const n=profile.round.filter(w=>profile.collection[w]).length;$('companions').textContent=n+' / '+profile.round.length+' memory seeds';$('balance').textContent=hex(profile.balance);$('round-next').hidden=!!central||n!==profile.round.length;gardenGoal();$('round-ready').textContent=n===profile.round.length?'All ten seeds are ready. Find Elder Clover when you are ready for your spelling test.':(profile.round.length-n)+' more memory seeds to complete this garden.';}
function tell(text){$('message').textContent=text;document.querySelector('.communication-text').scrollTop=0;}
function stop(){practiceCard.clear();document.body.classList.remove('practice-finishing');soundscape.setFocus('speech',false);epoch++;audio.stop();letters.stop();clearTimeout(peekTimer);peekTimer=null;if(mode==='peek'){mode='study';$('caption').hidden=true;$('hide-word').hidden=true;hideDeadline=0;}active='';world?.setSpeaking(false);$('flower').classList.remove('speaking');$('stop-audio').hidden=true;$('audio-progress').hidden=true;}
function updatePetals(){const s=study();const needs=requiredClues(word()),n=needs.filter(k=>s.listened.includes(k)).length;$('keeper-seed').style.opacity=String(memory?1:.12+.88*n/Math.max(1,needs.length));$('keeper-seed').classList.toggle('earned',memory||!!s.settled);keeperView?.sync(n/Math.max(1,needs.length),memory||!!s.settled,!memory&&ready(s));$('seedkeeper').classList.toggle('seed-ready',ready(s)&&!s.settled);$('keeper-seed').setAttribute('aria-hidden',ready(s)&&!s.settled?'false':'true');$('keeper-seed').tabIndex=ready(s)&&!s.settled?0:-1;$('keeper-seed').setAttribute('role',ready(s)&&!s.settled?'button':'img');$('keeper-seed').setAttribute('aria-label','Collect the memory seed');$('keeper-status').textContent=review||memory||s.settled?'Seed safe in your pouch':ready(s)?'Memory seed ready!':n+' / '+needs.length+' clues remembered';$('keeper-practice').hidden=memory||s.settled||ready(s)||!studied(s,needs);for(const btn of $('petals').children){btn.classList.toggle('done',s.listened.includes(btn.dataset.kind)||rememberedMarks.has(btn.dataset.kind)||(btn.dataset.kind==='show'&&s.shown));btn.classList.toggle('active',active===btn.dataset.kind);btn.setAttribute('aria-description',btn.classList.contains('done')?'Already explored. You can use this marking again.':'Ready to explore.');btn.disabled=btn.dataset.available==='false'||(btn.dataset.kind==='show'&&(memory||!studied(s,requiredClues(word()))));}
 for(const mark of $('flower-picture').querySelectorAll('.botanical-rune')){const k=mark.dataset.kind,button=k==='hear'?$('hear'):k==='test'?$('test-petal'):$('petals').querySelector('[data-kind='+k+']');if(!button)continue;mark.classList.toggle('done',k==='hear'?!!s.heard||rememberedMarks.has(k):button.classList.contains('done'));mark.classList.toggle('active',active===k);mark.classList.toggle('unavailable',k==='test'?(memory||s.settled||!studied(s,requiredClues(word()))):button.disabled);}
 $('hear').classList.toggle('done',!!s.heard||rememberedMarks.has('hear'));$('test-petal').hidden=memory||s.settled||ready(s)||!studied(s,requiredClues(word()));$('test-petal').disabled=mode==='peek'||mode==='recall';$('review-word').hidden=!memory;$('seed-touch').hidden=memory||study().settled||!ready(study());$('collect-seed').hidden=memory||s.settled||!ready(s);$('collect-seed').textContent='◈ Take '+spelling(current)+' seed to my pouch';$('prize').textContent=memory?'A remembered lesson':s.settled?'Memory seed collected':profile.collection[current]?'Practice · seed already saved':'Word prize: '+hex(prize(s))+' ⬡';syncPortrait();
}
function showCaption(text,reveal=false){$('caption').classList.toggle('reveal',reveal);$('caption').textContent=text;$('caption').hidden=!text;}
function updateAnswer(){$('submit-answer').disabled=mode!=='recall'||!answer.trim();for(const b of $('keyboard').querySelectorAll('button'))b.disabled=mode!=='recall';for(const id of ['delete-letter','clear-answer'])$(id).disabled=mode!=='recall';const text=answer||'Tap the letters';$('answer').textContent=text;$('bee-bubble').textContent=answer|| (memory?'I remember…':'Let’s learn together.');}
function deck(open){soundscape.setFocus('typing',open);$('buzzdeck').hidden=!open;}
function illustratePath(){
 for(const [i,b] of [...$('plant-path').children].entries()){
  if(b.querySelector('svg'))continue;
  b.insertAdjacentHTML('afterbegin',flowerArt(speciesAt(i)));
  colourIllustration(b,colourAt(i));
 }
}
function arrangeGrove(){
 if(!$('world-3d').checked)illustratePath();
 const total=profile.round.length;groveIndex=((groveIndex%total)+total)%total;
 [...$('plant-path').children].forEach((b,i)=>{let d=(i-groveIndex+total)%total;if(d>total/2)d-=total;
 b.dataset.slot=String(d);b.classList.toggle('nearest',d===0);b.style.setProperty('--side',String(Math.sign(d)));b.style.zIndex=d===0?'3':'1';b.tabIndex=d===0?0:-1;b.inert=Math.abs(d)>1;b.setAttribute('aria-hidden',Math.abs(d)>1?'true':'false');b.setAttribute('aria-label',(d===0?'Study ':'Turn toward ')+flowerName(i)+', flower '+(i+1)+' of '+total);});
 $('grove-position').textContent=flowerName(groveIndex)+' · '+(groveIndex+1)+' / '+total;
 $('turn-left').disabled=total<2;$('turn-right').disabled=total<2;
 document.body.style.setProperty('--grove-pan',Math.sin(groveIndex*2*Math.PI/total)*25+'px');world?.show(groveIndex,total,false);
}
function turnGrove(delta){if(!profile||profile.round.length<2)return;groveIndex+=delta;arrangeGrove();}
function renderGarden(){closePortrait();stop();review=null;current=null;mode='study';memory=false;document.body.classList.remove('studying','world-study');$('encounter').hidden=true;$('garden').hidden=false;$('plant-path').replaceChildren();profile.round.forEach((w,i)=>{const b=document.createElement('button');b.className='plant-choice'+(profile.collection[w]?' collected':'');const label=document.createElement('span');label.textContent=flowerName(i)+(profile.collection[w]?' · seed collected':'');b.append(label);b.onclick=()=>{if(Date.now()<suppressPlantClickUntil)return;if(i!==groveIndex){groveIndex=i;arrangeGrove();}else openFlower(w,false);};$('plant-path').append(b);});arrangeGrove();updateHud();}
$('turn-left').onclick=()=>turnGrove(-1);$('turn-right').onclick=()=>turnGrove(1);
$('plant-path').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turnGrove(e.key==='ArrowLeft'?-1:1);$('plant-path').focus();}});
$('plant-path').addEventListener('pointerdown',e=>{if(e.pointerType==='touch')swipeStart={x:e.clientX,y:e.clientY};});
$('plant-path').addEventListener('pointerup',e=>{if(!swipeStart)return;const dx=e.clientX-swipeStart.x,dy=e.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>45&&Math.abs(dy)<45){suppressPlantClickUntil=Date.now()+400;turnGrove(dx<0?1:-1);}});
$('plant-path').addEventListener('pointercancel',()=>{swipeStart=null;});
async function speak(kind,{fallback=false}={}){if(!current)return;stop();const token=epoch,q=word(),w=current;const text=kind==='hear'?(q.flowerPrompt||'Spell the word '+q.word+'.'):kind==='human'?q.word:q[kind];const url=fallback?'':kind==='human'?q.human?.url:kind==='hear'?q.audio?.flowerPrompt?.url:q.audio?.[kind]?.url;
 if(!text&&!url){tell('This clue has not been added yet. Try another petal.');return;}
 if(mode==='test'&&kind!=='hear'){mode='study';deck(false);answer='';updateAnswer();}
 active=kind;$('stop-audio').hidden=false;$('audio-progress').hidden=false;$('audio-progress').value=0;if(!memory)$('flower').classList.add('speaking');
 if(!memory&&kind!=='hear'&&kind!=='human'&&$('captions').checked)showCaption(text);else showCaption('');
 tell((memory?'Remembering ':kind==='hear'?'Listen to your flower. ': 'Listening: ')+(labels[kind]||'')+(url?'':' · device voice'));updatePetals();
 soundscape.setFocus('speech',true);
 const result=await audio.play({url,text,kind,rate:Number($('speed').value),onProgress:n=>{if(token===epoch)$('audio-progress').value=n;}});
 if(token!==epoch||current!==w)return;
 soundscape.setFocus('speech',false);active='';$('flower').classList.remove('speaking');$('stop-audio').hidden=true;$('audio-progress').hidden=true;
 if(result==='ended'){flowerReaction('clue');if(memory)rememberedMarks.add(kind);if(kind==='hear'&&!memory){recordStudy({...study(),heard:true});}if(kind!=='hear'&&!memory){const before=prize(study());recordStudy(finishPetal(study(),kind));tell(prize(study())>before?'Clue remembered. +½ Hex to your seed prize.':'You can listen again whenever you need.');}else tell(memory?'That memory is yours to keep.':'Bright green markings are ready. Touch one to discover its clue; it darkens after you finish. The seed-eye reveals the spelling.');}
 else {tell('Playback did not finish. No bonus was added. '+(url?'Tap this petal again to retry, or use the device voice below.':'Check your sound and try again.'));if(url){const b=document.createElement('button');b.textContent='Try device voice';b.onclick=()=>speak(kind,{fallback:true});$('message').append(' ',b);}}
 updatePetals();
}
function openFlower(w,asMemory){if((!world||!$('world-3d').checked)&&!asMemory){profile.exploration=restoreExploration(profile.exploration);const i=profile.round.indexOf(w);if(i>=0&&!profile.exploration.found.includes(i)){profile.exploration.found.push(i);save();}}closePortrait();if(!words.some(q=>q.word===w))return;stop();rememberedMarks.clear();review=null;current=w;memory=asMemory||!!profile.collection[w];mode=memory?'memory':'study';answer='';deck(false);const i=Math.max(0,profile.round.indexOf(w))%10;groveIndex=i;document.body.classList.add('studying');world?.show(i,profile.round.length,true);$('garden').hidden=true;$('encounter').hidden=false;$('encounter').classList.toggle('memory',memory);$('flower').dataset.word=w;$('collect-seed').hidden=true;$('flower-picture').innerHTML=flowerArt(speciesAt(i),'encounter');colourIllustration($('flower-picture'),colourAt(i));$('plant-name').textContent=flowerName(i);for(const [j,id] of [[6,'hear'],[7,'test-petal']]){const site=tattooSites[speciesAt(i)][j];$(id).style.left=(site[0]-7)+'%';$(id).style.top=(site[1]-(j===6?5:7))+'%';}$('petals').replaceChildren();
 for(const [kind,label]of Object.entries(labels)){const b=document.createElement('button');b.className='petal';b.dataset.kind=kind;const site=tattooSites[speciesAt(i)][Object.keys(labels).indexOf(kind)];b.style.left=site[0]+'%';b.style.top=site[1]+'%';b.style.setProperty('--mark-tilt',(Object.keys(labels).indexOf(kind)%2?12:-12)+'deg');b.setAttribute('aria-label',label);b.innerHTML=icon(kind)+'<span class="petal-label">'+label+'</span>';const available=kind==='show'||kind==='human'||!!word()[kind]||!!word().audio?.[kind]?.url;b.dataset.available=String(available);b.disabled=!available;if(!available)b.title='Clue not yet available';b.onclick=()=>kind==='show'?showWord():speak(kind);$('petals').append(b);}
 $('continue-garden').hidden=true;$('hide-word').hidden=true;showCaption('');updateAnswer();updatePetals();$('mode-label').textContent='PRACTICE';$('submit-answer').textContent='Try spelling';void startPortrait();if(memory){tell('Touch a petal to remember. Your memory seed keeps every clue available.');$('keeper-hear').focus();}else{tell('Your flower is ready. Listen, look, hide, then try.');$('keeper-hear').focus();void speak('hear');}}
function showWord(correct,capital=false){if(memory||study().settled||!studied(study(),requiredClues(word())))return;stop();mode='peek';$('mode-label').textContent='LOOK AT THE WORD';deck(true);practiceCard.show(target(),study().streak,correct,capital);answer='';updateAnswer();recordStudy({...study(),shown:true});showCaption('');$('hide-word').hidden=false;tell('Look closely. Say the word. Notice one tricky part.');const seconds=Number($('peek-time').value);hideDeadline=seconds?Date.now()+seconds*1000:0;if(seconds)peekTimer=setTimeout(hideWord,seconds*1000);updatePetals();}
function hideWord(){if(mode!=='peek')return;setShift(false);clearTimeout(peekTimer);peekTimer=null;mode='recall';practiceCard.hide(study().streak);updateAnswer();showCaption('');$('hide-word').hidden=true;deck(true);$('mode-label').textContent='TRY FROM MEMORY';$('submit-answer').textContent='Try spelling';tell('The word is hidden. Try spelling it from memory.');$('keyboard').querySelector('button').focus();}
function beginTest(){showWord();}
async function submit(){if(mode!=='recall'||!answer.trim())return;stop();const correct=correctSpelling(answer,target()),attempt=answer;
 soundscape.setFocus('typing',false);flowerReaction(correct?'correct':'encourage');recordStudy(recallAttempt(study(),correct));mode='study';deck(false);answer='';updateAnswer();
 if(correct&&ready(study())){mode='finishing';deck(true);document.body.classList.add('practice-finishing');const ticket=epoch;updateAnswer();tell(review?'Three in a row! Your seed is safe.':'Three in a row. The word is becoming part of your memory seed.');
 const complete=await practiceCard.finish(target(),$('keeper-seed'));if(!complete||ticket!==epoch)return;mode='study';document.body.classList.remove('practice-finishing');deck(false);practiceCard.clear();
  if(review){
   review=null;memory=true;mode='memory';$('encounter').classList.add('memory');
   updatePetals();tell('Three in a row! Your seed is safe in your pouch.');
   $('continue-garden').hidden=false;$('continue-garden').focus();return;
  }
  tell('Practice complete! Touch the memory seed to tuck it into your pouch.');}
 else if(correct){showWord(true);tell(study().streak+' remembered. Look again, then hide and spell. Your practice continues automatically.');}
 else {const capital=caseOnly(attempt,target()),tip=capital?{comparison:'You got all the letters right!',tip:'Use Shift for the first letter. Keep the rest lowercase.'}:feedbackFor(spelling(current),attempt);showWord(false,capital);clearTimeout(peekTimer);peekTimer=null;hideDeadline=0;const hint=!capital&&(word().audio?.sentence?.url||word().sentence)&&sentenceHint(current);
 if(hint){
  tell('Tap ');
  const replay=document.createElement('button');replay.type='button';replay.textContent='Sentence';
  replay.onclick=()=>{if(mode==='peek'){deck(false);void speak('sentence');}};
  $('message').append(replay,hint.slice('Tap Sentence'.length));
 }else tell(tip.comparison+' '+tip.tip+' Take your time. Hide the word when you are ready to try again.');}
 updatePetals();if(ready(study()))$('collect-seed').focus();
}
async function collectSeed(){
 if(review||memory||!ready(study())||study().settled||mode==='collecting'||mode==='finishing')return;
 flowerReaction('seed');
 const collectingWord=current,result=settleStudy(profile,current,current,Date.now(),requiredClues(word()));
 if(!result.profile.collection[current])return;
 profile=result.profile;save();
 // Drain even if an earlier batch is already in flight. Clover checks again before departure.
 if(central&&testReady())void central.whenSaved().catch(()=>{});
 mode='collecting';deck(false);showCaption('');$('continue-garden').hidden=true;
 const flight=keeperView?.collect($('seed-pouch'));updatePetals();$('keeper-status').textContent='Seed travelling to your pouch…';tell('A new memory for your pouch!');
 await flight;
 if(current!==collectingWord||mode!=='collecting')return;
 mode='collected';$('bee-bubble').textContent='A memory for my pouch!';updatePetals();tell(result.award?spelling(current)+' is in your seed pouch. +'+hex(result.award)+' HoneyHexes. The flower stays in her garden.':'Your existing seed is safe. Practice never awards the same seed twice.');
 $('seed-pouch').classList.add('received');setTimeout(()=>$('seed-pouch').classList.remove('received'),650);$('continue-garden').hidden=false;$('continue-garden').focus();
}
let leaving=false;
async function leaveGarden(){
 if(leaving)return;leaving=true;stop();const previous=current;
 try{if(current&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await $('seedkeeper').animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(60px) scale(.94)',opacity:0}],{duration:220,easing:'ease-in'}).finished;}catch{}
 leaving=false;if(current===previous){renderGarden();$('grove-world').focus({preventScroll:true});}
}
function typeLetter(letter){if(!['recall','test'].includes(mode))return;if(answer.length>=80)return;answer+=shifted?letter.toUpperCase():letter;setShift(false);updateAnswer();if($('letter-voice').checked&&letter!=='-'&&!active)void letters.play(letter).then(result=>{if(result==='unavailable')tell('The saved bee voice could not play. You can keep spelling; check Alphabet recordings in the teacher workspace.');});}
for(const row of ['qwertyuiop','asdfghjkl','zxcvbnm'," '-"]){const el=document.createElement('div');el.className='key-row';for(const letter of row){const b=document.createElement('button');b.textContent=letter===' '?'Space':letter==="'"?'Apostrophe':letter.toUpperCase();if(letter===' '||letter==="'")b.classList.add('word-key');b.setAttribute('aria-label',letter===' '?'Space':letter==="'"?'Apostrophe':letter==='-'?'Hyphen':letter.toUpperCase());b.onclick=()=>typeLetter(letter);el.append(b);}$('keyboard').append(el);}
let shifted=false;
const shift=document.createElement('button');shift.type='button';
function setShift(on){shifted=on;shift.setAttribute('aria-pressed',String(on));shift.textContent=on?'⇧ ✓':'⇧ Shift'}
setShift(false);shift.onclick=()=>setShift(!shifted);$('keyboard').lastElementChild.prepend(shift);
document.addEventListener('keydown',e=>{
 if(!current||mode!=='recall'||e.metaKey||e.ctrlKey||e.altKey||e.isComposing||document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const letter=/^[a-z '-]$/i.test(e.key);
 if(!letter&&e.key!=='Backspace'&&e.key!=='Enter')return;
 if(e.key==='Enter'&&e.target.closest('button')&&!$('keyboard').contains(e.target))return;
 e.preventDefault();e.stopPropagation();
 if(letter)typeLetter(e.key);
 else if(e.key==='Backspace')$('delete-letter').click();
 else if(!e.repeat)void submit();
},true);
$('symbol-guide').innerHTML=Object.entries({...labels,hear:'Hear the word',test:'Practice word'}).map(([kind,label])=>'<div>'+icon(kind)+'<span>'+label+'</span></div>').join('');
$('hero').innerHTML=beeAvatar(defaultLook,'garden-hero');$('walking-bee').innerHTML=beeAvatar(defaultLook,'garden-walk');$('hear').innerHTML=icon('hear');$('test-petal').innerHTML=icon('test');$('hear').onclick=()=>speak('hear');$('collect-seed').onclick=collectSeed;$('seed-touch').onclick=collectSeed;$('review-word').onclick=reviewWord;$('test-petal').onclick=beginTest;$('hide-word').onclick=hideWord;$('submit-answer').onclick=submit;$('delete-letter').onclick=()=>{answer=answer.slice(0,-1);updateAnswer();};$('clear-answer').onclick=()=>{answer='';updateAnswer();};$('deck-close').onclick=()=>{stop();deck(false);mode='study';showCaption('');tell('BuzzDeck folded. Use the eye or Practice word petal when you’re ready.');updatePetals();};$('garden-back').onclick=leaveGarden;$('continue-garden').onclick=leaveGarden;$('stop-audio').onclick=()=>{stop();tell('Stopped. Listen to a whole clue to earn its half-Hex.');updatePetals();};
function setupChapterFilm({milestones,lore}){
 const n=milestones?.completedWords||0;
 const gate=chapterOneGate(n,lore?.mastered);
 const progress=document.createElement('p');
 progress.textContent='Chapter I · '+Math.min(n,chapterOneTarget)+' / '+chapterOneTarget+' words · '+gate.apprenticeSeals+' / '+chapters[0].pairs.length+' Apprentice seals';
 $('save-panel').append(progress);
 if(!gate.finaleUnlocked||milestones.finaleUnlocked===false)return;
 const film=$('chapter-video'),button=$('chapter-replay'),note=$('chapter-note');
 const watched=readStory(beeId).chapterOneFinaleSeen;
 function show(){
  openDialog('chapter-film');
  note.textContent='Press play to watch the final memory.';
  film.src='movies/chapter-one-finale.mp4';
  film.play().catch(()=>{ /* Native controls remain available. */ });
 }
 film.onplaying=()=>{note.textContent=''};
 film.onerror=()=>{note.textContent='The film could not load. Return to the garden and try again from the menu.'};
 film.onended=()=>{
  saveStory({chapterOneFinaleSeen:true},beeId);
  button.textContent='Replay the Spelling Battle';
  note.textContent='End of Chapter I';
 };
 $('chapter-film').addEventListener('close',()=>{film.pause();film.removeAttribute('src');film.load()});
 button.hidden=false;
 button.onclick=()=>afterPanel('menu',show);
 if(watched)button.textContent='Replay the Spelling Battle';
 else if(!document.querySelector('dialog[open]'))show();
}
function openDialog(id){if(document.pointerLockElement)document.exitPointerLock();soundscape.setPaused(true);world?.setPaused(true);stop();if(current){if(mode!=='collecting')mode=memory?'memory':'study';deck(false);showCaption('');updatePetals();}$(id).showModal();}
$('menu-open').onclick=()=>openDialog('menu');$('bank-open').onclick=()=>{$('bank-total').textContent=hex(profile.balance)+' HoneyHexes';openDialog('bank');};$('journal-open').onclick=()=>void openFlowerLog(true);$('petal-labels').onchange=()=>{document.body.classList.toggle('labels',$('petal-labels').checked);document.body.classList.toggle('petal-labels',$('petal-labels').checked);};$('captions').onchange=()=>{if(!$('captions').checked&&mode!=='peek')showCaption('');};$('round-next').onclick=()=>{if(!profile.round.every(w=>profile.collection[w]))return;profile=nextGarden(profile,words.map(w=>w.word),Number($('garden-size').value));profile.exploration=restoreExploration({});world?.dispose();world=null;save();renderGarden();void startWorld();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(current){if(mode!=='collecting')mode=memory?'memory':'study';deck(false);showCaption('');tell('Welcome back. Your prize is safe. Tap a petal to continue.');updatePetals();}}});window.addEventListener('pagehide',()=>stop());
async function boot(){try{if(teacher){const r=await fetch('/api/garden?bee='+encodeURIComponent(beeId),{cache:'no-store'});if(!r.ok)throw Error(r.status===401?'Sign in to your teacher workspace, then reopen this garden.':'Your word bank could not load. Reload to try again.');const data=await r.json();words=data.words;scope=data.scope;wordSources=data.sources||{};$('source-note').textContent='Private teacher preview · '+words.length+' approved recorded words from your bank. No audio is generated here.';}else{words=recordedQuestions;$('source-note').textContent='Public sample garden · '+words.length+' recorded words. Your private teacher bank is not published here.';}
 if(!words.length)throw Error('No approved recorded words yet. Approve words in the teacher workspace, then reload.');
 profileKey='planetTen.flowerStudy.v1:'+scope+':'+beeId;let raw,tutorial;
 const tutorialKey='planetTen.memorySeedTutorial.v2:'+scope+(beeId==='preview'?'':':'+beeId);
 try{raw=JSON.parse(localStorage.getItem(profileKey)||'null');tutorial=JSON.parse(localStorage.getItem(tutorialKey)||'null');}catch{}
 if(teacher){
  // Preserve the old device save before the first central import or reconciliation.
  try{if(!localStorage.getItem(profileKey+'.pre-central'))localStorage.setItem(profileKey+'.pre-central',JSON.stringify({garden:raw,tutorial}));}catch{}
  central=await openProgress({bee:beeId,scope,legacy:{garden:raw,tutorial},onSaved:s=>{profile.balance=s.garden.balance;updateHud();}});
  raw=central.initial.garden;tutorial=central.initial.tutorial;catalogSize=central.initial.flowerCatalogSize??30;currentColours=central.initial.flowerColours||[];
  const progress=document.createElement('p');progress.textContent=(central.initial.milestones?.completedWords||0)+' words mastered in perfect Spelling Bees';$('save-panel').append(progress);
 }
 const allowed=new Set(words.map(w=>w.word));
 if(raw?.round?.some(w=>!allowed.has(w)))throw Error('A word in your saved garden is no longer available. Restore its approval and recording in the teacher workspace.');
 profile=restoreGarden(raw,words.map(w=>w.word));
 // Keep earned seeds for words later removed from the active teaching bank.
 if(central)profile.collection={...raw.collection};
 if(raw?.version!==2)profile.round=tutorialGarden(words.map(w=>w.word),wordSources);
 profile=inheritTutorialSeed(profile,tutorial);
 const url=new URL(location.href);firstGift=url.searchParams.get('from')==='tutorial'&&profile.roundNumber===1&&!!profile.collection.hive&&Object.keys(profile.collection).length===1;profile=tutorialHandoff(profile,tutorial,url.searchParams.get('from')==='tutorial');url.searchParams.delete('from');history.replaceState(null,'',url);
 $('garden-note').textContent='Explore beyond the standing stones and meet the garden’s living teachers.';
 $('save-note').textContent=teacher?'Progress and HoneyHexes are saved centrally for this bee.':'Sample garden · progress stays on this device.';
 renderGarden();save();await startWorld();
 if(central)setupChapterFilm(central.initial);
 }catch(e){moduleTransition.fail(e.message);$('garden-note').textContent=e.message;$('bank-open').disabled=true;$('journal-open').disabled=true;const b=document.createElement('button');b.textContent='Retry loading';b.onclick=()=>location.reload();$('plant-path').append(b);}}
function resetWorldButtons(){for(const b of $('plant-path').children)for(const key of ['left','top','width','height','visibility'])b.style.removeProperty(key);}
function flatView(message){illustratePath();document.body.classList.remove('webgl','world-study');$('grove-world').hidden=true;world?.setEnabled(false);resetWorldButtons();$('world-status').textContent=message;revealFirstGift();}
async function startWorld(){if(worldLoading||!$('world-3d').checked||!profile)return;if(world){document.body.classList.add('webgl');world.setEnabled(true);world.show(groveIndex,profile.round.length,!!current);if(current)void startPortrait();return;}
 worldLoading=true;try{const {createGroveWorld}=await import('./exploration-world.mjs?v=moonbloom-3');const restorationWins=central?.initial?.restorationWins??(profile.roundNumber-1);
 soundscape.setRestoration(restorationWins);
 world=await createGroveWorld({restorationWins,canvas:$('grove-world'),species:speciesForRound(profile.round,catalogSize),colours:profile.round.map((w,i)=>colourAt(i)),scannerReady:()=>true,track:$('plant-path'),exploration:profile.exploration,getCollected:()=>profile.round.flatMap((w,i)=>profile.collection[w]?[i]:[]),atShed:true,onElder:()=>void visitClover(),onInteract:i=>openFlower(profile.round[i],false),onDiscover:i=>{gardenNotice('');soundscape.cue('discover');profile.exploration=restoreExploration(profile.exploration);if(!profile.exploration.found.includes(i))profile.exploration.found.push(i);save();if($('checklist').open)refreshChecklist();},onSave:value=>{profile.exploration=value;try{localStorage.setItem(profileKey,JSON.stringify(profile));}catch{}window.planetTenCloud.capturePosition=save;if(!window._lastMoveSave||Date.now()-window._lastMoveSave>60000){window._lastMoveSave=Date.now();save();}},onWildlife:()=>{if($('checklist').open)refreshChecklist()},onNotice:gardenNotice,onFailure:()=>{window.beeMetrics?.graphicsError();flatView('3D graphics paused. Your study continues in the illustrated view.');$('world-3d').checked=false;world?.dispose();world=null;}});
 moduleTransition.status('Preparing the arch, flowers, and garden textures…');await moduleTransition.prepare(()=>world.ready);window.beeMetrics?.ready();
 if($('world-3d').checked){document.body.classList.add('webgl');world.setEnabled(true);world.show(groveIndex,profile.round.length,!!current);if(current)void startPortrait();$('world-status').textContent='Fly with WASD. Look with the arrows or mouse. Nearby flower families load as you travel.';}else world.setEnabled(false);await moduleTransition.reveal(()=>world.activate());revealFirstGift();
 }catch{world?.dispose();world=null;moduleTransition.fail('The 3D garden could not finish loading. Retry, or use the illustrated garden.',()=>{flatView('Illustrated garden selected. Your progress is unchanged.');$('world-3d').checked=false;});}finally{worldLoading=false;}}
$('world-3d').onchange=()=>{if(current)void startPortrait();if($('world-3d').checked)void startWorld();else flatView('Illustrated view selected. Your progress is unchanged.');};
function refreshChecklist(){if(!profile)return;const ex=restoreExploration(profile.exploration);$('flower-checklist').replaceChildren();profile.round.forEach((w,i)=>{const row=document.createElement('div');row.className='field-row';const img=document.createElement('div');img.innerHTML=flowerArt(speciesAt(i));colourIllustration(img,colourAt(i));const text=document.createElement('div'),name=document.createElement('strong'),status=document.createElement('p');name.textContent=flowerName(i);const summary=studySummary(words.find(q=>q.word===w),profile.studies[w],!!profile.collection[w],ex.found.includes(i));row.dataset.stage=summary.stage;status.textContent=summary.label;text.append(name,status);if(ex.found.includes(i)&&world){const face=document.createElement('button');face.textContent=profile.collection[w]?'Face this flower':'Guide me here';face.onclick=()=>{$('checklist').addEventListener('close',()=>{world?.faceFlower(i);if(!profile.collection[w])showTrail(i);},{once:true});$('checklist').close();};text.append(face);}row.append(img,text);$('flower-checklist').append(row);});const visitors=['Professor Fuzzlet','Sir Wobbleworth','Doctor Roly Poly','Madame Frill'];$('wildlife-list').textContent=ex.wildlife.length?ex.wildlife.map(i=>visitors[i]).join(' · '):'Watch for living Locks along the paths.';$('discovery-reward').textContent=ex.found.filter(i=>i<profile.round.length).length===profile.round.length?'✧ Garden Explorer — every flower discovered!':ex.found.length+' flowers discovered. Each new meeting adds to your field guide.';}
$('checklist-open').onclick=()=>{refreshChecklist();openDialog('checklist');};
 function afterPanel(id,action){
  const panel=$(id);panel.addEventListener('close',action,{once:true});panel.close();
 }
 $('elder-hint').onclick=()=>afterPanel('checklist',()=>void visitClover());
 $('explore-interact').onclick=()=>world?.interact();
 $('mouse-look').onclick=()=>afterPanel('menu',()=>world?.mouseLook());$('home-glade').onclick=()=>{$('menu').addEventListener('close',()=>{renderGarden();world?.home();$('grove-world').focus({preventScroll:true});},{once:true});$('menu').close();};for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{world?.setPaused(!!document.querySelector('dialog[open]'));soundscape.setPaused(!!document.querySelector('dialog[open]'));});for(const b of document.querySelectorAll('[data-move]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);world?.moveKey(b.dataset.move,true);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>world?.moveKey(b.dataset.move,false));}window.addEventListener('pagehide',()=>world?.dispose());
$('replay-arrival').onclick=()=>{afterPanel('menu',()=>world?.replayArrival());};
$('keeper-hear').onclick=()=>speak('hear');$('keeper-practice').onclick=()=>showWord();
let cloverCheck=null,travellingWithClover=false,offeredRound=null;
function testReady(){return profile?.round.length===10&&profile.round.every(w=>profile.collection[w]);}
function checkSeeds(){
 if(!cloverCheck)cloverCheck=central.whenSaved().then(()=>hallJourney(beeId)).finally(()=>{cloverCheck=null;});
 return cloverCheck;
}
// Offer once on arrival. After “Not yet”, clicking Clover or pressing E still works.
setInterval(()=>{
 if(!central||!world||current||document.hidden||world.arriving||!$('world-3d').checked||
    document.querySelector('dialog[open]')||!testReady()||offeredRound===profile.roundNumber)return;
 if(world.navigation.nearClover)void visitClover();
},300);
async function visitClover(){
 if(!profile||$('clover-journey').open||travellingWithClover)return;
 const complete=testReady();
 if(!complete){
  if(world&&$('world-3d').checked){showTrail(world.hint());return;}
  const i=nextSeedIndex(profile.round,profile.collection,profile.exploration?.position||spawn,habitats);
  if(i>=0){groveIndex=i;arrangeGrove();$('garden-note').textContent='Elder Clover: '+flowerName(i)+' is waiting for you. Learn the word and bring its memory seed back to me.';$('plant-path').querySelector('.nearest')?.focus();}
  return;
 }
 offeredRound=profile.roundNumber;$('clover-stay').disabled=false;$('clover-fee').textContent='';$('clover-help').textContent='';world?.callElder();openDialog('clover-journey');
 $('clover-message').textContent='You have all ten seeds! Ready for your spelling test?';$('clover-travel').disabled=!central;$('clover-retry').hidden=true;
 try{
  if(!central)throw new Error('The Hall uses your saved teacher garden. Open the teacher garden to continue this journey.');
  const state=await checkSeeds();
  if(travellingWithClover||!$('clover-journey').open)return;
  if(!state.canTravel)throw new Error('Some seeds are not saved yet. Return to the garden, then ask me again.');
  $('clover-message').textContent='Ten memory seeds, gathered with care! Are you ready to be tested? Come with me to the old spelling room.';
  $('clover-fee').textContent='The competition costs '+honeyHexes(state.entryHalfHexes)+' HoneyHexes. Spell all '+state.wordCount+' words correctly to win '+honeyHexes(state.prizeHalfHexes)+' HoneyHexes.';
  $('clover-help').textContent=state.cloverCovers?'Oh, I have some spare hexes. Come along, young bee.':'The runes will help you remember the flowers’ clues. Take your time, young bee.';
  $('clover-travel').disabled=false;
 }catch(error){
  if(travellingWithClover||!$('clover-journey').open)return;
  $('clover-message').textContent=error.message;$('clover-retry').hidden=false;$('clover-travel').disabled=true;
 }
}
$('clover-retry').onclick=()=>{ $('clover-journey').close();void visitClover(); };
$('clover-travel').onclick=async()=>{
 if(travellingWithClover||$('clover-travel').disabled)return;
 travellingWithClover=true;
 $('clover-travel').disabled=true;$('clover-stay').disabled=true;$('clover-retry').hidden=true;
 $('clover-message').textContent='Checking your saved seeds before we go to the spelling room…';
 try{
  if(cloverCheck)await cloverCheck;
  await central.whenSaved();await hallJourney(beeId,'travel');
  location.assign('/spelling-bee/hall-shell.html?play=1&bee='+encodeURIComponent(beeId));
 }catch(error){travellingWithClover=false;$('clover-message').textContent=error.message;$('clover-travel').disabled=false;$('clover-stay').disabled=false;}
};
$('clover-journey').addEventListener('cancel',event=>{if(travellingWithClover)event.preventDefault();});

void boot();
void import('/spelling-bee/herald-display.mjs?v=alias-1').then(({installHerald})=>installHerald({
 sound:soundscape,available:()=>!!profile&&!current&&!active&&!worldLoading&&!world?.arriving&&!travellingWithClover&&$('loading')?.hidden!==false
})).catch(()=>{});
installGraphicsDownload(()=>profile?speciesForRound(profile.round,catalogSize):[]);

const studyLayout=new ResizeObserver(()=>{document.body.style.setProperty('--deck-height',$('buzzdeck').offsetHeight+'px');document.body.style.setProperty('--keeper-height',$('seedkeeper').offsetHeight+'px');});
studyLayout.observe($('buzzdeck'));studyLayout.observe($('seedkeeper'));
window.addEventListener('pagehide',()=>studyLayout.disconnect());

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('world-study')&&!document.querySelector('dialog[open]')){e.preventDefault();void leaveGarden();}});

$('seed-pouch').onclick=()=>$('journal-open').click();$('keeper-seed').onclick=collectSeed;$('keeper-seed').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();void collectSeed();}};

// Keep comfort choices between visits without changing the learner's saved words.
const preferenceIds=['garden-motion','captions','letter-voice','petal-labels','speed','peek-time'];
try{const prefs=JSON.parse(localStorage.getItem('planetTen.gardenPreferences.v1')||'{}');for(const id of preferenceIds){const el=$(id);if(el.type==='checkbox'&&typeof prefs[id]==='boolean')el.checked=prefs[id];else if(el.tagName==='SELECT'&&[...el.options].some(o=>o.value===prefs[id]))el.value=prefs[id];}}catch{}
$('petal-labels').onchange();
for(const id of preferenceIds)$(id).addEventListener('change',()=>{try{localStorage.setItem('planetTen.gardenPreferences.v1',JSON.stringify(Object.fromEntries(preferenceIds.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]))));}catch{}});




if((new URLSearchParams(location.search).get('bee')||'preview')==='preview')document.getElementById('hall-preview-link').hidden=false;
