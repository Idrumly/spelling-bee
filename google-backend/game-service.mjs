import {chapterOneGate,availableAfterMemory,loreProgress,chapters,hallThreshold,passedWordCount,isApprentice,finalSealReady} from '../docs/lore-catalog.mjs';
import {caseOnly,correctSpelling,spelling} from '../release/spelling-case.mjs';
import {restoreGarden,prize,ready,studied,requiredClues} from './domain/flower-study.mjs';
import {restoreTutorial,clueKeys} from './domain/seed-tutorial-state.mjs';
import {tutorialScript} from './domain/tutorial-script.mjs';
import {selectGardenWords,selectCompetitionWords,tutorialRules} from './domain/competition-selection.mjs';
import {planLeveledGarden,validatePath} from './domain/learning-policy.mjs';
import {adaptiveChallenge} from './domain/adaptive-challenge.mjs';
import {speciesSlugs,speciesNames,speciesForRound} from './domain/plant-catalog.mjs';
import {coloursForGardens} from './domain/flower-colours.mjs';

export class GameError extends Error{constructor(message,status=400){super(message);this.status=status;}}
const fail=(message,status=409)=>{throw new GameError(message,status);};
const clone=x=>JSON.parse(JSON.stringify(x));
const key=w=>'sd2:'+w.toLowerCase();
export function createGameService({words,now=Date.now,uuid,random=Math.random,latestSettings}){
 const bank=new Map(words.map(w=>[w.word,w])),keys=words.map(w=>key(w.word));
 function milestones(s,lore=loreProgress(s)){
  const n=passedWordCount(s),gate=chapterOneGate(n,lore.mastered);
  return {completedWords:n,hallUnlocked:n>=hallThreshold,storeUnlocked:n>=50,challengeUnlocked:gate.finaleUnlocked,...gate};
 }
 function colours(s){return coloursForGardens(s.gardens.map(g=>g.words.map(key)),s.gardens.map(g=>g.catalogSize??30));}
 const restorationWins=s=>s.attempts.filter(a=>a.status==='perfect').length;
 function read(s){const lore=loreProgress(s);return {lore,restorationWins:restorationWins(s),bee:s.beeId,garden:s.garden,tutorial:s.tutorial,revision:s.revision,writeId:s.writeId,flowerCatalogSize:s.gardens.at(-1)?.catalogSize??30,flowerColours:colours(s).at(-1)||[],milestones:milestones(s,lore)};}
 const twins=['vile','vial'];
 const isPair=list=>twins.every(name=>list.includes(name));
 function lessonDone(s){
  return s.memoryLessonComplete||s.attempts.some(a=>isPair(a.words.map(w=>w.word))&&a.words.some(w=>twins.includes(w.word)&&w.submitted!==null));
 }
 function plan(s,round){
  const pendingLesson=!lessonDone(s);
  const lesson=pendingLesson&&twins.every(name=>['flowerPrompt','sentence','definition','partOfSpeech','wordHistory'].every(kind=>bank.get(name)?.audio?.[kind]?.url));
  const path=s.settings?.path;
  const adjusted=path?.enabled?adaptiveChallenge(path,s.attempts.map(a=>({...a,garden_id:a.gardenId,created_at:a.createdAt,correct_count:a.score,total:a.words.length}))).profile:null;
  // Reserve story slots before either picker runs. Personal lists cannot bypass the story order.
  const {hallOpen,mastered,librarySeen}=loreProgress(s);
  const lore=[];
  if(hallOpen){
   const pairs=chapters[0].pairs;
   const final=finalSealReady(mastered);
   const easy=adjusted&&adjusted.currentGrade<adjusted.classGrade;
   for(const pair of final?[pairs.at(-1)]:pairs.slice(0,-1)){
    if(pair.some(w=>mastered.includes(w)))continue;
    const word=pair[easy?0:1];
    if(!availableAfterMemory(word,librarySeen)||!bank.has(word))continue;
    lore.push(word);
    if(lore.length===2)break;
   }
  }
  const count=(lesson?8:10)-lore.length;
  function finishPlan(keys){
   const list=keys.map(k=>k.slice(4));
   lore.forEach((word,i)=>list.splice(i?6:2,0,word));
   if(lesson){list.splice(3,0,twins[0]);list.splice(7,0,twins[1]);}
   return list;
  }
  const available=words.filter(w=>(!pendingLesson||!twins.includes(w.word))&&!isApprentice(w.word)).map(w=>({...w,key:key(w.word),playable:true})),learned=Object.keys(s.garden?.collection||{}).map(key);
  if(adjusted){
   const p=planLeveledGarden({words:available,path:adjusted,needs:s.settings.needs||[],assigned:s.settings.assigned||[],learned,count,firstWord:round===1?'sd2:hive':null,seed:s.beeId+':'+round});
   if(!p.ready)fail('Your progress is safe. Your teacher needs to prepare this garden. '+p.warnings.join(' '));return finishPlan(p.keys);
  }
  return finishPlan(selectGardenWords({available:available.map(w=>w.key),assigned:s.settings?.assigned||[],starter:s.settings?.starter||[],learned,count,firstWord:round===1?'sd2:hive':null},random));
 }
 function fresh(beeId,settings={}){
  const s={version:1,beeId,settings,revision:0,writeId:uuid(),started:false,garden:null,tutorial:restoreTutorial(null,tutorialScript),gardens:[],attempts:[],ledger:[],library:{},aux:{opening:null,story:{}},auxRevision:0,receipts:[]};
  const round=plan(s,1);s.garden=restoreGarden({version:2,round,roundNumber:1},words.map(w=>w.word));s.gardens.push({id:uuid(),catalogSize:speciesSlugs.length,level:1,words:round,rules:{...tutorialRules}});return s;
 }
 function balance(s){return s.ledger.reduce((n,e)=>n+e.amount,0);}
 function award(s,id,amount,reason){if(!s.ledger.some(e=>e.id===id))s.ledger.push({id,amount,reason,at:now()});s.garden.balance=balance(s);}
 function changed(s,id){s.revision++;s.writeId=id||uuid();}
 function inspect(s){const g=s.gardens.at(-1),seeds=g.words.map((word,index)=>({word,index,collected:!!s.garden.collection[word]})),b=balance(s),fee=g.rules.entryHalfHexes,cover=g.level===1&&g.rules.cloverSubsidy&&b<fee;
  return {lore:loreProgress(s),...milestones(s),gardenId:g.id,level:g.level,seeds,collected:seeds.filter(w=>w.collected).length,required:seeds.length,canTravel:seeds.every(w=>w.collected),balanceHalfHexes:b,entryHalfHexes:fee,prizeHalfHexes:g.rules.prizeHalfHexes,cloverCovers:!!cover,canAfford:b>=fee||!!cover,wordCount:g.rules.newCount+g.rules.reviewCount,restorationWins:restorationWins(s)};}
 function pending(a){
  if(!a?.ritual||a.status!=='needs-practice'||a.number<2)return [];
  return a.words.flatMap((w,i)=>!w.correct&&w.streak!==3?[i]:[]);
 }
 function status(s){const {seeds,...info}=inspect(s),attempts=s.attempts.filter(a=>a.gardenId===info.gardenId),active=attempts.find(a=>a.status==='reserved'),last=attempts.filter(a=>a.status!=='reserved').at(-1);
  return {...info,libraryActivated:!!s.library.completedAt,complete:attempts.some(a=>a.status==='perfect'),lastResult:last?{id:last.id,required:pending(last).length,status:last.status,score:last.score}:null,attempt:active?{id:active.id,number:active.number,wordCount:active.words.length,status:'prepared'}:null};}
 function requireLibrary(s){if(milestones(s).hallUnlocked&&!s.library.completedAt)fail('The testing stone is dormant. Explore the Word Warden’s library first.');}
 function attempt(s,id){const a=s.attempts.find(a=>a.id===id);if(!a)fail('Choose a saved test.');return a;}
 function appearance(s,a,w){const gi=s.gardens.findIndex(g=>g.id===a.gardenId),g=s.gardens[gi],index=g.words.indexOf(w.word);return {species:speciesForRound(g.words.map(key),g.catalogSize??30)[Math.max(0,index)],colour:colours(s)[gi][Math.max(0,index)]};}
 function audio(s,a,w){const human=bank.get(w.word)?.human?.url;return {...appearance(s,a,w),audio:{...clone(w.audio),...(human?{human}:{})}};}
 function result(s,a){return {number:a.ritual?a.number:undefined,required:pending(a),usedClues:a.words.some(w=>w.clues?.length),attemptId:a.id,complete:true,status:a.status,score:a.score,wordCount:a.words.length,prizeHalfHexes:s.ledger.find(e=>e.id==='prize:'+a.id)?.amount||0,balanceHalfHexes:balance(s),missed:a.words.flatMap((w,i)=>w.correct?[]:[i])};}
 function finish(s,a){if(a.status!=='reserved'||a.words.some(w=>w.submitted===null))return;a.score=a.words.filter(w=>w.correct).length;a.status=a.score===a.words.length?'perfect':'needs-practice';a.completedAt=now();a.challengeRule=2;if(a.status==='perfect')award(s,'prize:'+a.id,s.gardens.find(g=>g.id===a.gardenId).rules.prizeHalfHexes,'Perfect spelling test');changed(s);}
 function journal(s){const entries=speciesSlugs.map((slug,index)=>({slug,index,name:speciesNames[index],words:[],colours:[]})),palettes=colours(s);s.gardens.forEach((g,r)=>{const species=speciesForRound(g.words.map(key),g.catalogSize??30);g.words.forEach((w,i)=>{if(!s.garden.collection[w])return;const e=entries[species[i]];if(!e.words.includes(w))e.words.push(w);if(!e.colours.includes(palettes[r][i]))e.colours.push(palettes[r][i]);});});return {entries,lore:loreProgress(s)};}
 function handle(s,route,d={}){
  if(route==='landing')return {bee:s.beeId,name:s.settings.name||'Sp’lling · connection preview',started:s.started||!!s.aux.story.started,chapterOne:s.tutorial.owned,...milestones(s),story:s.aux.story,classSeeds:Object.keys(s.garden.collection).length};
  if(route==='garden')return {scope:'google-v1',words,sources:{assigned:(s.settings.assigned||[]).map(k=>k.slice(4)),starter:(s.settings.starter||[]).map(k=>k.slice(4))}};
  if(route==='session')return {...read(s),aux:clone(s.aux),auxRevision:s.auxRevision};
  if(route==='aux'){
   if(d.action==='open')return {aux:clone(s.aux),revision:s.auxRevision};
   if(!['opening','story'].includes(d.channel)||!d.value||typeof d.value!=='object'||Array.isArray(d.value)||JSON.stringify(d.value).length>20000)fail('Invalid story save.',400);
   if(d.revision!==s.auxRevision)fail('Your story changed in another tab. Reload before continuing.');
   s.aux[d.channel]=clone(d.value);s.auxRevision++;s.started=true;return {aux:clone(s.aux),revision:s.auxRevision};
  }
  if(route==='player-progress'){
   if(d.action==='open'){s.started=true;return read(s);}
   if(d.action==='flower-journal')return journal(s);
   if(d.action==='next-garden'){
    const a=attempt(s,d.attemptId),g=s.gardens.find(g=>g.id===a.gardenId);if(a.status!=='perfect')fail('Finish a perfect test before returning for new words.');
    if(s.garden.roundNumber>g.level)return read(s);
    // Only server-supplied settings can change the next garden. Existing rounds stay fixed.
    if(latestSettings)s.settings={...s.settings,...clone(latestSettings)};
    const round=plan(s,g.level+1);
    s.garden={...s.garden,round,roundNumber:g.level+1,exploration:undefined};s.gardens.push({id:uuid(),catalogSize:speciesSlugs.length,level:g.level+1,words:round,rules:{...tutorialRules}});changed(s);return read(s);
   }
   if(d.action!=='save'||!['garden','tutorial'].includes(d.channel)||!d.value||typeof d.value!=='object')fail('Invalid progress save.',400);
   if(d.revision!==s.revision)fail('Progress changed in another tab or device. Reload before continuing.');
   if(d.channel==='garden'){
    const g=restoreGarden(d.value,words.map(w=>w.word));if(g.roundNumber!==s.garden.roundNumber||JSON.stringify(g.round)!==JSON.stringify(s.garden.round))fail('Keep this garden until its test is complete.');
    const old=s.garden.collection,added=[];for(const name of Object.keys(g.collection))if(!old[name]){const w=bank.get(name),study=g.studies[name];if(!s.garden.round.includes(name)||!w||!study||!ready(study)||!studied(study,requiredClues(w)))fail('Finish the clues and three correct spellings before collecting this seed.',400);added.push({name,amount:prize(study)});}
    g.collection={...old,...Object.fromEntries(added.map(a=>[a.name,{at:now()}]))};g.balance=balance(s);s.garden=g;for(const a of added)award(s,'seed:'+a.name,a.amount,'Memory seed earned');
   }else{
    const t=restoreTutorial(d.value,tutorialScript);if(t.owned&&!s.tutorial.owned){if(t.streak!==3||!clueKeys.every(k=>t.listened.includes(k)))fail('Finish Lumen’s clues and three correct spellings first.',400);s.garden.collection.hive ||= {at:now()};}t.owned ||= s.tutorial.owned;s.tutorial=t;
   }
   changed(s,d.writeId);return read(s);
  }
  if(route==='hall-entrance'){
   if(d.action==='inspect')return inspect(s);if(d.action==='status')return status(s);
   if(!['travel','scan'].includes(d.action))fail('Unknown Hall action.',400);
   const info=inspect(s);if(!info.canTravel)fail('Collect every seed in this garden, then return to Elder Clover.');if(d.action==='travel')return info;
   requireLibrary(s);const prior=status(s);if(prior.attempt||prior.complete)return prior;if(prior.lastResult?.required)fail('Finish the Ritual of Three at the spelling stone before your next test.');if(!info.canAfford)fail('Return to the garden to earn more HoneyHexes.');
   const g=s.gardens.at(-1),past=s.attempts.filter(a=>a.gardenId===g.id),selected=selectCompetitionWords({garden:g.words.map(key),available:keys,progress:[],reviewCount:g.rules.reviewCount},random);
   const a={ritual:true,id:uuid(),gardenId:g.id,number:past.length+1,createdAt:now(),status:'reserved',score:0,words:selected.map(({key:k})=>{const w=bank.get(k.slice(4));return {word:w.word,submitted:null,correct:null,audio:Object.fromEntries(['flowerPrompt','sentence','definition','partOfSpeech','wordHistory'].filter(kind=>w.audio?.[kind]?.url).map(kind=>[kind,w.audio[kind].url]))};})};
   if(a.words.some(w=>!w.audio.flowerPrompt))fail('A question recording is missing. Your teacher needs to finish it.');
   s.attempts.push(a);if(info.cloverCovers)award(s,'clover:'+a.id,info.entryHalfHexes,'Elder Clover admission gift');award(s,'entry:'+a.id,-info.entryHalfHexes,'Seed scanner admission');changed(s);return status(s);
  }
  if(route==='hall-question'){
   const a=attempt(s,d.attemptId);if(d.action!=='practice'&&a.status==='reserved')requireLibrary(s);
   if(d.action==='current'||d.action==='first'){finish(s,a);if(a.status!=='reserved')return result(s,a);const position=a.words.findIndex(w=>w.submitted===null);
    const current=a.words[position];
    const needsClue=a.number>=3&&s.attempts.filter(old=>
     old.gardenId===a.gardenId&&old.number<a.number&&old.status==='needs-practice'&&
     old.words.some(w=>w.word===current.word&&w.correct===false)
    ).length>=2;
    const memoryLesson=!lessonDone(s)&&twins.includes(current.word)
     &&a.words.some(w=>w.word===(current.word==='vile'?'vial':'vile'))
     &&position===a.words.findIndex(w=>['vile','vial'].includes(w.word));
    return {...(memoryLesson?{memoryLesson:true}:{}),...(a.ritual?{trackClues:true}:{}),attemptId:a.id,position,wordCount:a.words.length,complete:false,...audio(s,a,current),...(needsClue?{suggestClue:true}:{})};
   }
   if(d.action==='recall'){
    const w=a.words[d.position];
    if(!Number.isInteger(d.position)||!a.ritual||a!==s.attempts.at(-1)||a.status!=='needs-practice'||!w||w.correct)
     fail('Open practice for your latest test.');
    const snapshot=()=>({streak:w.streak||0,turn:w.turn||0,remaining:pending(a).length});
    if(w.streak===3||d.turn!==(w.turn||0))return snapshot();
    if(w.audio.sentence&&d.sentence!==true&&d.readSentence!==true&&a.number>=2)fail('Use the sentence clue first.');
    if(typeof d.answer!=='string'||!d.answer.trim()||d.answer.length>120)fail('Enter your spelling.');
    w.streak=correctSpelling(d.answer,bank.get(w.word)?.displayWord||w.word)?(w.streak||0)+1:0;
    w.turn=(w.turn||0)+1;
    if(d.sentence===true||d.readSentence===true)w.studiedSentence=true;
    changed(s);return snapshot();
   }
   if(d.action==='practice'){const w=a.words[d.position];if(a.status!=='needs-practice'||!w||w.correct||s.attempts.some(x=>x.gardenId===a.gardenId&&x.status==='reserved'))fail('Practice missed words between tests.');return {practice:true,ritual:!!a.ritual,turn:w.turn||0,streak:w.streak||0,studiedSentence:!!w.studiedSentence,sentence:bank.get(w.word)?.sentence,capitalOnly:caseOnly(w.submitted,bank.get(w.word)?.displayWord||w.word),position:d.position,wordCount:a.words.length,word:spelling(bank.get(w.word)?.displayWord||w.word),...audio(s,a,w)};}
   if(d.action!=='submit'&&d.action!=='submit-first')fail('Unknown test action.',400);
   const position=d.action==='submit-first'?0:d.position,w=a.words[position];if(!Number.isSafeInteger(position)||!w||typeof d.answer!=='string'||!d.answer.trim()||d.answer.length>120)fail('Enter your spelling.',400);
   if(w.submitted!==null)return {saved:true,position};if(a.status!=='reserved'||a.words.findIndex(w=>w.submitted===null)!==position)fail('Answer the current flower first.');
   if(a.ritual&&Array.isArray(d.clues))w.clues=['sentence','definition','partOfSpeech','wordHistory'].filter(k=>w.audio[k]&&d.clues.includes(k));
   if(twins.includes(w.word)&&isPair(a.words.map(item=>item.word)))s.memoryLessonComplete=true;
   w.submitted=d.answer;w.correct=correctSpelling(d.answer,bank.get(w.word)?.displayWord||w.word);finish(s,a);return {saved:true,position};
  }
  if(route==='library-memory'){
   if(!milestones(s).hallUnlocked)fail('Discover the grand hall first.');if(d.action==='start')s.library.startedAt ||= now();
   else if(d.action==='complete'){if(!s.library.startedAt||now()-s.library.startedAt<231420)fail('Let the library memory finish first.');s.library.completedAt ||= now();}else fail('Unknown memory action.',400);
   return {libraryActivated:!!s.library.completedAt};
  }
  fail('This action is not connected yet.',404);
 }
 return {fresh,handle,read,milestones,validatePath};
}
