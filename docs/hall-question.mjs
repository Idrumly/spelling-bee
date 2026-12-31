import {showMemoryLesson} from './memory-lesson.mjs';
import {createCoach,cloverLines} from './ritual.mjs';
import {setClueSpeed} from './flower-audio.mjs';
import {spelling,correctSpelling,caseOnly} from './spelling-case.mjs';
import {sentenceHint} from './sentence-hint.mjs';
import {createPracticeCard} from './practice-card.mjs';
import {createSeedkeeperView} from './seedkeeper-view.mjs';
import {createMemoryAudio} from './hall-memory-audio.mjs';
import {createHeroAlphabet} from './hero-alphabet.mjs';
import {icon,plants} from './flower-art.mjs';

export function createHallQuestion({dais,focus,wake,paint,shot=()=>{},onComplete=()=>{},onCelebrate=async()=>{},onReturn=async()=>{}}){
 const host=document.createElement('section');host.id='hall-question';host.hidden=true;host.setAttribute('aria-labelledby','question-title');
 host.innerHTML=`<div class="question-top"><div><small>STONE OF RECALL · SPELLING BEE</small><h2 id="question-title" tabindex="-1">The first flower</h2></div><button id="question-close" type="button">Back to Hall</button></div>
 <p id="question-status" role="status">Preparing the flower…</p>
 <div class="question-device"><div class="question-main"><form id="question-form" aria-labelledby="question-title" autocomplete="off"><label for="question-answer">Your spelling</label><input id="question-answer" name="spelling" type="text" maxlength="120" required autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" inputmode="none" aria-describedby="question-help"><p id="question-help">Listen, then type or use the letter keys.</p><div id="question-keys" aria-label="Bee keyboard"></div><div class="question-actions"><button type="button" id="question-delete">⌫ Delete</button><button type="button" id="question-clear">Clear</button><button type="submit" id="question-submit">Submit spelling</button></div></form></div><div id="question-clues" aria-label="Listen to the flower’s clues"></div></div>
 <div class="question-actions"><button type="button" id="question-stop" hidden>Stop audio</button><button type="button" id="question-retry" hidden>Try loading again</button></div>`;
 document.body.append(host);
 const $=id=>document.getElementById(id),status=$('question-status'),input=$('question-answer'),submit=$('question-submit');
 const bee=new URLSearchParams(location.search).get('bee')||'preview',letters=createHeroAlphabet(),memory=createMemoryAudio();
 let active=false,busy=false,question=null,attemptId=null,epoch=0,player=null,heard=false,audioTicket=0,loadingTimer=null,mode='test',result=null,practiceIndex=0,practiceStreak=0,aligned=false,seedView=null;
 const collector=document.createElement('aside');collector.id='hall-seedkeeper';collector.hidden=true;collector.setAttribute('aria-label','Portable seed collector practice');collector.innerHTML='<div class=keeper-heading><div>SEEDKEEPER <span>Practice · Esc to leave</span></div></div><div id=practice-seed></div><div id=practice-card></div>';document.body.append(collector);
 let dismissLesson=null;
 const guide=()=>mode==='test'&&question?.memoryLesson&&!heardClues.size&&heard&&!player&&!input.value;
 function offerMemory(){
  const key='memory-lesson:'+attemptId;
  try{if(sessionStorage.getItem(key))return;}catch{}
  dismissLesson=showMemoryLesson(kind=>{
   dismissLesson=null;
   try{sessionStorage.setItem(key,'seen');}catch{}
   input.focus({preventScroll:true});
   if(kind)void play(kind);
   paint();
  });
 }
 const heardClues=new Set();
 const coach=createCoach(()=>{if(!busy&&mode==='result')submit.click();});
 const mandatory=()=>!!result?.required?.length;
 const needSentence=()=>mode==='practice-show'&&mandatory()&&!!question?.audio?.sentence&&!question.studiedSentence;
 const card=createPracticeCard(collector.querySelector('#practice-card'));
 const portableNodes=['question-title','question-status','question-form','question-clues','question-stop','question-close'].map(id=>{const node=$(id),anchor=document.createComment(id);node.before(anchor);return {node,anchor};});
 function showCollector(){for(const {node} of portableNodes)collector.append(node);collector.querySelector('.keeper-heading').append($('question-close'));collector.hidden=false;collector.scrollTop=0;document.body.classList.add('collector-practice');$('question-close').textContent='End practice';}
 function hideCollector(){card.clear();seedView?.dispose();seedView=null;for(const {node,anchor} of portableNodes)anchor.after(node);collector.hidden=true;document.body.classList.remove('collector-practice');$('question-close').textContent='Back to Hall';}

 const labels={flowerPrompt:'Hear the word',sentence:'Sentence',definition:'Meaning',partOfSpeech:'Word type',wordHistory:'Word history'};
 const runes={flowerPrompt:'hear',sentence:'sentence',definition:'definition',partOfSpeech:'partOfSpeech',wordHistory:'wordHistory'};
 const clueButtons={};
 for(const [kind,label] of Object.entries(labels)){const b=document.createElement('button');b.type='button';b.innerHTML=icon(runes[kind]);b.querySelector('svg')?.setAttribute('aria-hidden','true');b.setAttribute('aria-label',label);b.onclick=()=>play(kind);$('question-clues').append(b);clueButtons[kind]=b;}
 let shifted=false;
 const shift=document.createElement('button');shift.id='question-shift';shift.type='button';
 function setShift(on){shifted=on;shift.setAttribute('aria-pressed',String(on));shift.textContent=on?'⇧ ✓':'⇧ Shift'}
 setShift(false);shift.onclick=()=>{if(canType()){setShift(!shifted);paint()}};
 $('question-delete').before(shift);
 for(const key of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',' ',"'"]){const b=document.createElement('button');b.type='button';b.textContent=key===' '?'␣':key==="'"?'’':key;b.className=key===' '?'space-key':'';b.setAttribute('aria-label',key===' '?'Space':key==="'"?'Apostrophe':key);b.onclick=()=>{if(!canType())return;input.setRangeText(shifted?key:key.toLowerCase(),input.selectionStart??input.value.length,input.selectionEnd??input.value.length,'end');input.value=input.value.slice(0,120);setShift(false);void letters.play(key);input.focus({preventScroll:true});};$('question-keys').append(b);}
 const canType=()=>active&&!busy&&((mode==='test'&&heard&&!question?.saved)||mode==='practice-hide');
 const canAdvance=()=>!busy&&((mode==='result'&&(result?.status==='perfect'||result?.missed?.length))||mode==='practice-show'||mode==='practice-done');
 function controls(){
  for(const e of $('question-form').querySelectorAll('input,button'))e.disabled=!canType();
  submit.disabled=!(canType()||canAdvance());
  $('question-close').disabled=busy;
  submit.textContent=needSentence()?'Listen to sentence':mode==='practice-show'?'Hide & spell':mode==='practice-done'?(practiceIndex+1===result.missed.length?'Finish practice':'Next word'):mode==='practice-hide'?'Check spelling':mode==='result'?(result?.status==='perfect'?'Return to garden':'Use seed collector'):'Submit spelling';
  for(const [kind,b] of Object.entries(clueButtons)){b.disabled=busy||mode==='result'||!!question?.saved||!question?.audio?.[kind];}
  $('question-retry').hidden=mode==='result'||!!question&&(question.saved||!!question.audio?.flowerPrompt);
 }
 function stopAudio(){audioTicket++;clearTimeout(loadingTimer);player?.pause();memory.stop();if(player){player.onended=null;player.onerror=null;player.ondurationchange=null;player.onplaying=null;}player=null;letters.stop();$('question-stop').hidden=true;for(const b of Object.values(clueButtons))b.classList.remove('listening');}
 async function play(kind){
  const src=(kind==='flowerPrompt'&&heard&&question?.audio?.human)||question?.audio?.[kind];if(!active||busy||mode==='result'||question?.saved||!src)return;
  stopAudio();const ticket=audioTicket;player=new Audio(src);player.preload='none';setClueSpeed(player,kind,1.15);
  const current=player;status.textContent=kind==='flowerPrompt'?'The flower speaks…':'A memory echoes…';clueButtons[kind].classList.add('listening');$('question-stop').hidden=false;
  const fail=()=>{if(ticket!==audioTicket)return;stopAudio();
  if(kind==='sentence'&&needSentence()&&question.sentence){
   question.studiedSentence=true;question.readSentence=true;
   status.textContent='Read the sentence instead. '+question.sentence.replace(/\[[^\]]*\]/g,'');
   controls();return;
  }if(mode==='test'&&!heard)shot('stone');status.textContent='The recording could not play. Press its rune to try again. Your spelling has not been submitted.';controls();};
  current.onerror=fail;current.onplaying=()=>clearTimeout(loadingTimer);loadingTimer=setTimeout(fail,15000);
  current.onended=()=>{if(ticket!==audioTicket)return;const firstPrompt=mode==='test'&&kind==='flowerPrompt'&&!heard;
  if(mode==='test'&&kind!=='flowerPrompt')heardClues.add(kind);
  if(mode==='practice-show'&&kind==='sentence')question.studiedSentence=true;
  if(kind==='flowerPrompt')heard=true;stopAudio();status.textContent=mode.startsWith('practice')?practiceMessage():heard?testPrompt(kind):'Listen to the flower before spelling.';controls();
  if(firstPrompt){shot('stone');input.focus({preventScroll:true});if(question.memoryLesson)offerMemory();}paint();};
  try{await memory.connect(current,kind!=='flowerPrompt');if(ticket!==audioTicket)return;await current.play();}catch{fail();}
 }
 async function request(action,extra={}){const r=await fetch('/api/hall-question',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bee,attemptId,action,...extra}),cache:'no-store',signal:AbortSignal.timeout(90000)});const d=await r.json();if(!r.ok)throw Error(d.error||'The Hall could not complete that request.');return d;}
 async function motion(){wake();const start=performance.now();while(dais.busy&&active&&performance.now()-start<6000)await new Promise(r=>setTimeout(r,40));paint();}
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resultMessage(){if(mandatory())return result.score+' / '+result.wordCount+'. Touch ✓ to finish the Ritual of Three before your retest.';return result.status==='perfect'?`Perfect! ${result.score} / ${result.wordCount}. You earned ${result.prizeHalfHexes/2} HoneyHexes. Your pouch holds ${result.balanceHalfHexes/2}. Touch ✓ to return to the garden.`:`${result.score} / ${result.wordCount}. No prize this time. Touch ✓ to practise missed words or choose Retake test.`;}
 const capitalHint='You got all the letters right! Use Shift for the first letter. Keep the rest lowercase.';
 const reminder='You’ve missed this word a few times. Use your memory seed. Tap the Sentence rune before spelling.';
 function testPrompt(kind){
  if(guide())return 'Try Sentence or Meaning on the right. Which word fits?';
  if(kind==='flowerPrompt'&&question?.suggestClue&&question.audio?.sentence)
   return reminder;
  return 'Take your time. The runes can help you remember.';
 }
 function listenHint(){return question?.audio?.sentence?sentenceHint(question.word):'';}
 function practiceMessage(){
  if(needSentence())return 'Listen to the sentence. Then hide the word and spell it three times in a row.';
  if(mode==='practice-done'&&mandatory())return 'Three in a row! Continue to the next missed word.';
  if(mode==='practice-done'&&result.number>=2)return cloverLines.ready;
  return mode==='practice-show'?`Practice · ${practiceStreak} / 3. Study the card, then hide it and spell from memory.`:mode==='practice-done'?'Remembered three times! Continue or retake the test.':`Practice · ${practiceStreak} / 3. Spell it from memory, then touch ✓.`;}
 async function present(turn=false){
  const ticket=epoch;mode='test';question=null;heard=false;heardClues.clear();input.value='';setShift(false);controls();status.textContent=turn?'✓ Answer saved. Calling the next flower…':'Calling the next flower…';
  const questionReady=globalThis.beeMetrics?.timer?.('question');
  const q=await request('current');questionReady?.();if(ticket!==epoch||!active)return;question=q;
  if(q.complete){result=q;
   if(q.required?.length)result.missed=[...q.required];
   if(q.status==='needs-practice'&&q.number)coach.show(q);mode='result';dais.setProjectionVisible(false);$('question-title').textContent=q.status==='perfect'?'Spelling Bee Champion':'A little more practice';status.textContent=resultMessage();void onComplete(q);if(q.status==='perfect'){await onCelebrate(q,{fresh:turn});status.textContent=resultMessage();if(turn){try{await onReturn(q);}catch(e){status.textContent=e.message+' Touch ✓ to retry returning to the garden.';}}}return;}
  $('question-title').textContent=`${plants[q.species]?.[0]||'Flower'} · Word ${q.position+1} / ${q.wordCount}`;
  if(!aligned){dais.setCount(q.wordCount);dais.setProjectionVisible(false);dais.turnTo(q.position,true,true);aligned=true;}
  else if(turn||dais.state.index!==q.position){dais.turnTo(q.position,reduced());await motion();}
  const modelReady=globalThis.beeMetrics?.timer?.('flower',q.species);
  if(!await dais.setFlower(q.species,q.colour))throw Error('The flower could not load. Touch the display to try again.');
  if(ticket!==epoch||!active){dais.setProjectionVisible(false);return;}
  modelReady?.();
  shot("flower");dais.rise(reduced());await motion();
  status.textContent=q.audio.flowerPrompt?'The flower is ready.':'The question recording is missing. Ask your teacher to record it, then touch the display to try again. Your test is saved.';
 }
 async function load(){
  if(busy)return;busy=true;stopAudio();controls();
  try{await present();}catch(e){question=null;status.textContent=e.message;}
  finally{busy=false;controls();paint();if(active&&mode==='test'&&question?.audio?.flowerPrompt)void play('flowerPrompt');}
 }
 async function practiceNext(){
  busy=true;stopAudio();controls();dais.lower(reduced());await motion();
  try{question=await request('practice',{position:result.missed[practiceIndex]});practiceStreak=question.streak||0;mode=practiceStreak===3?'practice-done':'practice-show';input.value='';setShift(false);
   showCollector();seedView?.dispose();seedView=createSeedkeeperView(collector.querySelector('#practice-seed'),question.word);seedView.sync(1,false,true);card.show(spelling(question.word),practiceStreak,practiceStreak?true:question.capitalOnly?false:undefined,!practiceStreak&&question.capitalOnly);$('question-title').textContent=`Practice · ${practiceIndex+1} / ${result.missed.length}`;status.textContent=practiceStreak?practiceMessage():question.capitalOnly?capitalHint:listenHint()||practiceMessage();
  }catch(e){hideCollector();mode='result';question=result;status.textContent=e.message;}
  finally{busy=false;controls();paint();if(!collector.hidden)submit.focus({preventScroll:true});}
 }
 $('question-form').onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  if(mode==='result'){if(result?.status==='perfect'){busy=true;controls();try{await onReturn(result);}catch(e){status.textContent=e.message;}finally{busy=false;controls();paint();}return;}if(result?.missed?.length){practiceIndex=0;await practiceNext();}return;}
  if(needSentence()){if(!player||!clueButtons.sentence.classList.contains('listening'))void play('sentence');return;}
  if(mode==='practice-show'){stopAudio();card.hide(practiceStreak);mode='practice-hide';input.value='';setShift(false);status.textContent=practiceMessage();controls();input.focus({preventScroll:true});return;}
  if(mode==='practice-done'){if(++practiceIndex<result.missed.length)await practiceNext();else close();return;}
  if(!canType()||!input.value.trim())return;
  if(mode==='practice-hide'){
   const capital=caseOnly(input.value,question.word);
   let correct=correctSpelling(input.value,question.word);
   if(question.ritual){
    busy=true;stopAudio();controls();status.textContent='Saving practice…';
    try{
     const saved=await request('recall',{position:question.position,turn:question.turn,answer:input.value,
      sentence:!!question.studiedSentence&&!question.readSentence,readSentence:!!question.readSentence});
     question.turn=saved.turn;practiceStreak=saved.streak;correct=practiceStreak>0;
     if(practiceStreak===3&&mandatory()){
      result.required=result.required.filter(i=>i!==question.position);
      if(!result.required.length)void onComplete(result);
     }
    }catch(e){status.textContent='Practice not confirmed. Check your connection and press Check spelling again.';busy=false;controls();paint();return;}
    busy=false;
   }else practiceStreak=correct?practiceStreak+1:0;
   mode=practiceStreak===3?'practice-done':'practice-show';input.value='';setShift(false);status.textContent=correct?practiceMessage():capital?capitalHint:listenHint()||'Look again at the card. Your three-in-a-row practice begins again.';
   if(practiceStreak===3){busy=true;controls();await card.finish(spelling(question.word),collector.querySelector('#practice-seed'));busy=false;}else card.show(spelling(question.word),practiceStreak,correct,capital);controls();submit.focus({preventScroll:true});paint();return;
  }
  busy=true;stopAudio();controls();status.textContent='Saving your spelling…';let saved=false;
  try{await request('submit',{position:question.position,answer:input.value,clues:[...heardClues]});saved=true;question.saved=true;status.textContent='✓ Answer saved';paint();dais.lower(reduced());await motion();await present(true);}
  catch(e){if(saved){question=null;status.textContent='Your answer is saved. Touch the display to load the next flower.';}else status.textContent='Could not confirm the save. Touch ✓ again; an answer already saved will not change.';}
  finally{busy=false;controls();paint();if(saved&&mode==='test'&&question?.audio?.flowerPrompt)void play('flowerPrompt');else if(active&&!saved&&document.activeElement===document.body)input.focus({preventScroll:true});}
 };
 input.addEventListener('keydown',e=>{e.stopPropagation();if(shifted&&canType()&&/^[a-z]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('question-keys').children[e.key.toUpperCase().charCodeAt(0)-65].click();return;}if(e.key==='Escape'){e.preventDefault();input.blur();document.getElementById('scene').focus({preventScroll:true});paint();return;}if(e.key==='Enter'){e.preventDefault();if(!e.repeat&&!e.isComposing&&canType()&&input.value.trim())submit.click();return;}if(!e.isComposing&&e.key.length===1&&/[a-z '\u2019]/i.test(e.key)&&canType())void letters.play(e.key);});
 $('question-delete').onclick=()=>{const end=input.selectionEnd??input.value.length,start=input.selectionStart??end;input.setRangeText('',start===end?Math.max(0,start-1):start,end,'end');input.focus({preventScroll:true});};
 $('question-clear').onclick=()=>{input.value='';setShift(false);input.focus({preventScroll:true});};
 $('question-stop').onclick=()=>{stopAudio();if(mode==='test'&&!heard)shot('stone');status.textContent='Audio stopped. Press a rune to listen again.';};
 $('question-retry').onclick=()=>void load();
 function close(){if(busy)return;dismissLesson?.();dismissLesson=null;coach.close();epoch++;active=false;stopAudio();hideCollector();host.hidden=true;document.body.classList.remove('answering');dais.setProjectionVisible(false);paint();document.getElementById('scene').focus({preventScroll:true});}
 $('question-close').onclick=close;
 collector.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing)return;
  e.preventDefault();e.stopPropagation();close();
 },true);
 const hidden=()=>{if(document.hidden&&active){stopAudio();if(mode==='test'&&!heard)shot('stone');status.textContent=mode==='result'?resultMessage():mode.startsWith('practice')?practiceMessage():'Audio paused. Press a rune when you are ready to listen again.';}};
 document.addEventListener('visibilitychange',hidden);
 const observer=new MutationObserver(()=>paint());observer.observe(host,{subtree:true,childList:true,characterData:true,attributes:true});
 host.addEventListener('input',paint);host.addEventListener('click',()=>queueMicrotask(paint));host.addEventListener('focusin',paint);host.addEventListener('focusout',()=>queueMicrotask(paint));
 const runeKinds={hear:'flowerPrompt',sentence:'sentence',definition:'definition',partOfSpeech:'partOfSpeech',wordHistory:'wordHistory'};
 const controlsByAction={shift:'question-shift',delete:'question-delete',clear:'question-clear',submit:'question-submit',stop:'question-stop',leave:'question-close'};
 function focusedAction(){const el=document.activeElement;const index=[...$('question-keys').children].indexOf(el);if(index>=0)return 'key:'+([... 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',' ',"'"][index]);for(const [r,k] of Object.entries(runeKinds))if(clueButtons[k]===el)return 'rune:'+r;return Object.entries(controlsByAction).find(([,id])=>$(id)===el)?.[0];}
 return {beginRitual(id){
   if(busy||!collector.hidden)return;
   if(active&&id===attemptId&&mode==='result'){if(mandatory())submit.click();else void onComplete(result);return;}
   this.open(id);
  },get required(){return active&&mandatory();},announce(message){status.textContent=message;paint();},get active(){return active;},close,get working(){return busy;},get practicing(){return !collector.hidden;},get busy(){return busy||!collector.hidden;},get complete(){return !!result;},get typing(){return document.activeElement===input;},blur(){input.blur();},
 snapshot(){if(!collector.hidden)return {title:'Seed collector practice',status:'Practise with your memory seed. Put the collector away to return to the test stone.',answer:'',enabled:[]};const enabled=[];if(canType())enabled.push(...[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',' ',"'"].map(k=>'key:'+k),'shift','delete','clear','submit','type');if(canAdvance())enabled.push('submit','type');for(const [r,k] of Object.entries(runeKinds))if(!clueButtons[k].disabled)enabled.push('rune:'+r);if(!busy)enabled.push('leave');if(player)enabled.push('stop');return {canSubmit:mode==='test'&&canType()&&!!input.value.trim(),inTest:mode==='test',readyForAnswer:mode==='test'&&canType(),title:$('question-title').textContent,status:status.textContent,answer:mode==='practice-show'?spelling(question?.word||''):input.value,typing:document.activeElement===input,enabled,guide:!!guide(),lit:shifted?'shift':!input.value&&status.textContent===reminder?'rune:sentence':focusedAction()||Object.entries(runeKinds).find(([r,k])=>clueButtons[k].classList.contains('listening'))?.map((x,i)=>i===0?'rune:'+x:x)[0]};},
 activate(action){if(!active||!collector.hidden)return;if(action==='type'){if(canAdvance()){submit.click();return;}if(canType())input.focus({preventScroll:true});else if(!$('question-retry').hidden)$('question-retry').click();return;}if(action.startsWith('rune:')){clueButtons[runeKinds[action.slice(5)]]?.click();return;}if(action.startsWith('key:')){const index=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',' ',"'"].indexOf(action.slice(4));$('question-keys').children[index]?.click();return;}const button=$(controlsByAction[action]);if(button&&!button.hidden)button.click();},
 open(id){if(active&&id===attemptId)return;hideCollector();epoch++;stopAudio();mode='test';result=null;aligned=false;attemptId=id;active=true;host.hidden=false;document.body.classList.add('answering');focus();$('question-title').focus();void load();},dispose(){dismissLesson?.();coach.dispose();observer.disconnect();epoch++;active=false;stopAudio();memory.dispose();document.removeEventListener('visibilitychange',hidden);hideCollector();collector.remove();host.remove();}};
}

// Share the station's normal admission checks. Closing practice never spends hexes.
export function createRetestButton(){
 const button=document.createElement('button');
 button.type='button';button.id='hall-retest';button.hidden=true;
 document.body.append(button);
 return function sync(question,admission,ready,near){
  const practice=question?.practicing,required=question?.required||admission?.required;
  const visible=ready&&question&&admission?.lastResultId&&!admission.prepared&&
   (practice||near||question.active)&&(admission.canPay||admission.busy||required)&&!(practice&&required);
  if(!visible){if(!button.hidden)button.hidden=true;return;}
  const parent=practice?document.querySelector('#hall-seedkeeper .keeper-heading'):document.body;
  if(button.parentNode!==parent)parent.append(button);
  if(button.hidden)button.hidden=false;
  const disabled=question.working||admission.busy;
  if(button.disabled!==disabled)button.disabled=disabled;
  const label=admission.busy?'Checking seeds…':required?'Ritual of Three · Practise':'Retake test · '+admission.fee;
  if(button.textContent!==label)button.textContent=label;
  button.onclick??=()=>{
   if(button.hidden||button.disabled||question.working)return;
   if(question.required||admission.required){question.beginRitual(admission.lastResultId);return;}
   if(!admission.canPay)return;
   if(question.active)question.close();
   void admission.scan();
  };
 };
}
