import {firstWordAction,restoreFirstWord,firstWordSave,fromTutorialSave,inFirstWord} from '/spelling-bee/tutorial-first-word-state.mjs';
import {clueKeys} from '/spelling-bee/seed-tutorial-state.mjs';
import {studied} from '/spelling-bee/flower-study.mjs';
import {runeDefinitions} from '/spelling-bee/tutorial-runes.mjs';
import {createStudyAudio} from '/spelling-bee/flower-audio.mjs';
import {createHeroAlphabet} from '/spelling-bee/hero-alphabet.mjs';
import {createPracticeCard} from '/spelling-bee/practice-card.mjs';
import {openProgress} from '/spelling-bee/sheets/central-progress.mjs';
const tutorialReplay=new URLSearchParams(location.search).get('tutorial-replay')==='1';
const clean=t=>String(t||'').replace(/\[[^\]]*\]/g,'');
export function createFirstWord({getState,setState,world:worldRef,collector}){
 const $=id=>document.getElementById(id),voice=createStudyAudio(),letters=createHeroAlphabet();let priorOwned=false,central=null,word=null,rows=[],loading=null,loaded=false,epoch=0,busy=false,answer='',lastPlayback=null,finishReading=null,finishing=false,travelling=false,tutorialKey='';
 const root=document.createElement('section');root.id='first-word-ui';root.hidden=true;root.setAttribute('aria-label','Memory seed lesson');root.innerHTML='<div id="first-runes" aria-label="Collector runes"></div><button id="first-seed-touch" hidden aria-label="Take memory seed to pouch"></button><section id="first-practice" hidden aria-label="Spelling practice"><div id="first-card"></div><button id="first-hide">Hide & spell</button><output id="first-answer" aria-live="polite"></output><div id="first-keyboard" aria-label="Bee keyboard"></div><div class="first-key-actions"><button id="first-erase">Erase</button><button id="first-submit">Check spelling</button></div></section>';
 document.body.append(root);const card=createPracticeCard($('first-card'));card.clear();
 for(const [i,r]of runeDefinitions.entries()){const b=document.createElement('button');b.className='first-rune-hit';b.dataset.firstRune=r.id;b.setAttribute('aria-label',r.name+' rune');b.title=r.name+' · '+(i+1);b.onclick=()=>use(r.id);$('first-runes').append(b);}
 for(const chars of ['abcdefg','hijklmn','opqrstu',"vwxyz '"]){const row=document.createElement('div');row.className='first-key-row';for(const ch of chars){const b=document.createElement('button');b.textContent=ch===' '?'␣':ch==="'"?'’':ch.toUpperCase();b.setAttribute('aria-label',ch===' '?'Space':ch==="'"?'Apostrophe':ch.toUpperCase());b.onclick=()=>type(ch);row.append(b);}$('first-keyboard').append(row);}
 const lesson=()=>getState().firstWord||restoreFirstWord();const world=()=>worldRef();
 function stop(){epoch++;voice.stop();letters.stop();busy=false;finishReading=null;$('rune-read').hidden=true;world()?.setSpeaking(false);}
 function caption(text,speaker='Sp’lling'){$('speech').hidden=false;$('speaker').textContent=speaker;$('caption').textContent=clean(text);$('caption').scrollTop=0;}
 function save(s){setState({...getState(),stage:s.owned?'opening-complete':'first-word',firstWord:s});if(tutorialReplay)return;const value=firstWordSave(s);if(!priorOwned||s.owned)central?.save('tutorial',value);if(tutorialKey&&(!priorOwned||s.owned))try{localStorage.setItem(tutorialKey,JSON.stringify(value));}catch{}}
 function dispatch(action){const before=lesson(),next=firstWordAction(before,action);if(next!==before){save(next);render(action.type==='answer'?next.study.streak>0:undefined);}return next;}
 function render(correct){const s=lesson();root.hidden=!inFirstWord(getState().stage);document.body.dataset.firstPhase=s.phase;
 $('objective').textContent=s.owned?'First memory seed · in your pouch':s.phase==='clues'?'Gather Lumen’s memories · '+s.study.listened.length+' / 5':s.phase==='collect'?'Take your memory seed':'Remember · '+s.study.streak+' / 3';
 $('next').hidden=true;$('rune-read').hidden=true;finishReading=null;
 const practice=['show','recall'].includes(s.phase);$('first-practice').hidden=!practice&&!finishing;$('touch').hidden=practice||finishing;$('first-runes').hidden=!loaded||s.phase!=='clues';$('first-seed-touch').hidden=!loaded||s.phase!=='collect'||finishing;
 for(const b of $('first-runes').children)b.setAttribute('aria-pressed',String(s.study.listened.includes(b.dataset.firstRune)));
 if(practice){if(s.phase==='show')card.show('hive',s.study.streak,correct);else card.hide(s.study.streak);$('first-hide').hidden=s.phase!=='show';$('first-hide').disabled=finishing;answer='';updateAnswer();caption(s.phase==='show'?'Look carefully. When you are ready, hide the word.':'Spell it from memory.');}
 else if(!finishing)card.clear();
 if(s.phase==='clues')caption(studied(s.study,clueKeys)?'All five memories are here. Touch Learn to practise.':'Lumen, I’m ready. I can touch the collector’s runes to hear your clues.');
 if(s.phase==='collect')caption('Three in a row! Touch the seed to tuck it into your pouch.');
 if(s.owned){caption('Thank you, Lumen Frond, for trusting me with your memory seed.');$('next').textContent=tutorialReplay?'Return to my storybook':'Explore the garden';$('next').hidden=false;$('next').onclick=travel;}
 }
 async function load(){if(loaded)return;if(loading)return loading;loading=(async()=>{caption('The collector is finding Lumen’s memories…');$('next').hidden=true;
 const bee=new URLSearchParams(location.search).get('bee')||'preview';const json=async url=>{const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(90000)});const p=await r.json();if(!r.ok)throw Error(p.error||'Could not load Lumen’s memories.');return p;};
 const [pack,plan]=await Promise.all([json('/api/garden?bee='+encodeURIComponent(bee)),json('/api/tutorial-audio')]);word=pack.words.find(w=>w.word.toLowerCase()==='hive');if(!word)throw Error('Lumen’s hive lesson is not available yet. Ask your teacher to check the word bank.');rows=plan.rows||[];
 tutorialKey='planetTen.sheets.memorySeedTutorial.v2:'+pack.scope+(bee==='preview'?'':':'+bee);const gardenKey='planetTen.sheets.flowerStudy.v1:'+pack.scope+':'+bee;let oldTutorial=null,oldGarden=null;try{oldTutorial=JSON.parse(localStorage.getItem(tutorialKey)||'null');oldGarden=JSON.parse(localStorage.getItem(gardenKey)||'null');}catch{}
 if(!tutorialReplay)central=await openProgress({bee,scope:pack.scope,legacy:{garden:oldGarden,tutorial:oldTutorial}});
 const local=restoreFirstWord(getState().firstWord),remote=fromTutorialSave(central?.initial.tutorial);let resumed=local;
 priorOwned=remote.owned;
 if(remote.owned&&local.owned)resumed=remote;else if(!remote.owned&&(!getState().firstWord||remote.study.listened.length>local.study.listened.length||remote.study.streak>local.study.streak))resumed=remote;
 loaded=true;save(resumed);render();if(resumed.phase==='clues')void line('practice-prompt','Spell the word hive.','flower');
 })().catch(e=>{caption(e.message);$('next').hidden=false;$('next').textContent='Retry loading memories';$('next').onclick=()=>load();}).finally(()=>loading=null);return loading;}
 async function play(row,onComplete){stop();const token=epoch;lastPlayback=()=>play(row,onComplete);caption(row.text,row.speaker==='elder'?'Elder Clover':row.speaker==='hero'?'Sp’lling':'Lumen Frond');$('next').hidden=true;
 const fallback=()=>{if(token!==epoch)return;busy=false;world()?.setSpeaking(false);finishReading=()=>{stop();onComplete?.();};$('next').textContent='I’ve read it';$('next').hidden=false;$('next').onclick=()=>finishReading?.();$('rune-read').hidden=true;};
 if(!row.clip?.url){fallback();return;}busy=true;world()?.setSpeaking(row.speaker==='flower');$('rune-read').hidden=false;$('rune-read').onclick=()=>{stop();fallbackAfterStop();};
 function fallbackAfterStop(){finishReading=()=>{stop();onComplete?.();};$('next').textContent='I’ve read it';$('next').hidden=false;$('next').onclick=()=>finishReading?.();}
 const result=await voice.play({url:row.clip.url,kind:row.kind,rate:row.speaker==='elder'?1.15:1.25});if(token!==epoch)return;busy=false;world()?.setSpeaking(false);$('rune-read').hidden=true;if(result==='ended'){onComplete?.();}else fallback();
 }
 function line(id,text,speaker,done=()=>{}){const r=rows.find(r=>r.id===id);return play(r||{text,speaker},done);}
 async function use(id){if(!loaded||finishing||lesson().owned)return;const s=lesson();if(id==='seed'){await collect();return;}if(s.phase!=='clues')return;stop();render();
 if(id==='learn'){if(!studied(s.study,clueKeys)){caption('There are still memories to hear. I should listen to every glowing rune first.');return;}void line('ritual','Look carefully at the word. Hide it and spell it from memory three times in a row.','elder',()=>{dispatch({type:'learn'});$('first-hide').focus({preventScroll:true});});return;}
 if(!clueKeys.includes(id))return;const saved=rows.find(r=>r.id==='clue-'+id),text=id==='human'?'Hive':clean(saved?.text||word[id]);if(!text){caption('This memory is not ready yet. Ask your teacher to add the missing clue, then reload.');return;}
 const url=id==='human'?word.human?.url:saved?.clip?.url||word.audio?.[id]?.url;
 await play({text,kind:id,speaker:'flower',clip:url?{url}:null},()=>{dispatch({type:'clue',key:id});if(studied(lesson().study,clueKeys))void line('seed-formed','There it is. A memory seed!','elder');else caption('A memory remembered. The seed is growing.');});
 }
 function updateAnswer(){$('first-answer').textContent=answer||'…';const enabled=lesson().phase==='recall'&&!finishing;for(const b of $('first-keyboard').querySelectorAll('button'))b.disabled=!enabled;$('first-erase').disabled=!enabled||!answer;$('first-submit').disabled=!enabled||!answer.trim();}
 function type(ch){if(lesson().phase!=='recall'||finishing||answer.length>=30)return;answer+=ch;updateAnswer();void letters.play(ch);}
 $('first-hide').onclick=()=>{stop();dispatch({type:'hide'});$('first-submit').focus({preventScroll:true});};
 $('first-erase').onclick=()=>{if(lesson().phase!=='recall'||finishing)return;answer=answer.slice(0,-1);updateAnswer();};
 $('first-submit').onclick=async()=>{if(lesson().phase!=='recall'||finishing||!answer.trim())return;const attempt=answer;stop();const next=dispatch({type:'answer',answer:attempt});
 if(next.phase==='collect'){finishing=true;$('first-practice').hidden=false;$('first-seed-touch').hidden=true;updateAnswer();const token=epoch;await card.finish('hive',collector.seedTarget);if(token!==epoch)return;finishing=false;render();void line('seed-earned','Three in a row! The seed is yours.','elder');}
 else if(next.study.streak===0){void line('retry','Not quite yet. The seed is safe. Let us look again.','elder',()=>{caption('You tried “'+attempt+'”. The word is “hive”: h – i – v – e. Take another look, then begin three in a row again.','Elder Clover');$('first-hide').focus({preventScroll:true});});}
 else {void line(next.study.streak===1?'first-success':'second-success',next.study.streak+' in a row. Look again, then hide and spell.','elder');$('first-hide').focus({preventScroll:true});}};
 async function collect(){if(lesson().phase!=='collect'||finishing)return;stop();finishing=true;const token=epoch;await collector.collect();if(token!==epoch)return;finishing=false;const earned=dispatch({type:'collect'});if(earned.owned)world()?.flyToShed();await line('thanks','Thank you, flower, for trusting me with your memory seed.','hero',()=>{if(tutorialReplay){render();return;}void travel();});}
 $('first-seed-touch').onclick=collect;
 async function travel(){if(!lesson().owned||travelling)return;if(tutorialReplay){location.assign('/spelling-bee/sheets/play.html?bee='+encodeURIComponent(new URLSearchParams(location.search).get('bee')||'preview'));return;}stop();travelling=true;$('next').disabled=true;caption('Keeping your seed safe before we explore…');try{await central.whenSaved();const bee=new URLSearchParams(location.search).get('bee')||'preview';location.assign('/spelling-bee/sheets/flower-garden.html?source=teacher&from=tutorial&bee='+encodeURIComponent(bee));}catch(e){caption(e.message);$('next').disabled=false;travelling=false;$('next').textContent='Try exploring again';$('next').hidden=false;$('next').onclick=travel;}}
 function pause(){if(!inFirstWord(getState().stage))return;const interrupted=busy||finishing;stop();collector.cancelFlight();if(finishing){finishing=false;card.clear();}if(interrupted){render();caption('Your memories are safe. Replay the line to finish listening, or keep practising.');}}
 function keydown(e){if(!inFirstWord(getState().stage)||!loaded||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(['show','recall'].includes(lesson().phase)||finishing){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();document.exitPointerLock?.();$('menu-open').click();return;}if(/^[a-zA-Z '’]$/.test(e.key)||['Enter','Backspace'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.key==='Enter'){if(lesson().phase==='show')$('first-hide').click();else $('first-submit').click();}else if(e.key==='Backspace')$('first-erase').click();else type(e.key.toLowerCase());}}
 else if(/^[1-6]$/.test(e.key)&&lesson().phase==='clues'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)use(runeDefinitions[Number(e.key)-1].id);}}
 document.addEventListener('keydown',keydown,true);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('pagehide',()=>{stop();card.clear();collector.cancelFlight();central?.dispose();});
 return {activate(){root.hidden=false;world()?.lookAtFlower(0);void load();},use,pause,replay(){if(loaded&&lastPlayback)lastPlayback();},hint(){pause();caption(lesson().owned?'My first seed is safe. Time to discover the other flowers.':lesson().phase==='clues'?'The glowing symbols on my collector remember Lumen’s clues. Learn comes after all five.':'Look at the card, hide it, then spell from memory. Three in a row makes the seed mine.');},get practising(){return ['show','recall'].includes(lesson().phase)||finishing;},get active(){return loaded;},render};
}
