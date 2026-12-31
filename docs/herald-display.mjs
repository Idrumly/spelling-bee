import {speciesNames} from './plant-catalog.mjs';
import {flowerColour} from './flower-colours.mjs';

const transmissions=[
 {
  "id": "HH01",
  "text": "Lord FireBee is not pleased that there’s a Planet Ten bee learning to spell!",
  "speaker": "sizzle",
  "seconds": 6.19,
  "file": "./media/herald-1.mp3"
 },
 {
  "id": "HH02",
  "text": "Forty flowers. Forty little voices. Did you think I couldn’t hear them? You might want to think about the consequences of your actions.",
  "speaker": "firebee",
  "seconds": 9,
  "file": "./media/herald-forty.mp3"
 },
 {
  "id": "HH03",
  "text": "He’s asked me to find the bee who keeps collecting those seeds. You haven’t seen them, have you?",
  "speaker": "sizzle",
  "seconds": 6.77,
  "file": "./media/herald-3.mp3"
 },
 {
  "id": "HH04",
  "text": "Every time you open that journal, another flower lights up. And if you light up enough of them, I will have to burn down the garden and all who live there.",
  "speaker": "firebee",
  "seconds": 11.55,
  "file": "./media/herald-4.mp3"
 },
 {
  "id": "HH05",
  "text": "My lord, they have nearly filled the journal! Oh. Wrong channel. You weren't supposed to hear that.",
  "speaker": "sizzle",
  "seconds": 7.89,
  "file": "./media/herald-5.mp3"
 },
 {
  "id": "HH06",
  "text": "So few empty spaces left in that little book. Shall I tell you what happened to the last spelling champion?",
  "speaker": "firebee",
  "seconds": 8.44,
  "file": "./media/herald-6.mp3"
 }
];
const byMilestone=new Map([20,40,60,80,120,140].map((n,i)=>[n,transmissions[i]]));
export function transmission(milestone){
 return byMilestone.get(milestone)??transmissions[0];
}
export function announcement(e){
 const alias=e.alias;
 const species=e.species===0?'Lumen Frond':speciesNames[e.species];
 if(e.mine&&e.type!=='interception'){
  const heard=(kind,start,what)=>[kind,start,what,' has been announced across the realm!'];
  switch(e.type){
   case 'species':
   case 'colour':
   case 'gold':{
    const colour=e.type==='gold'?'Golden ':e.colour&&e.colour!=='original'?flowerColour(e.colour).name+' ':'';
    return heard(e.type==='gold'?'bloom':'pollen','Your discovery of ',colour+species);
   }
   case 'species-complete':return heard('bloom','Your discovery of ','all 32 flowers');
   case 'journal-complete':return heard('bloom','Your collection of ','all 160 varieties');
   case 'title':return heard('royal','Your new title of ','“'+e.title+'”');
   case 'seeds':return heard('royal','Your hive’s milestone of ',e.total.toLocaleString('en-CA')+' Memory Seeds');
   case 'lore-found':
   case 'lore-mastered':{
    const mastery=e.type==='lore-mastered';
    const what=e.word?'“'+e.word+'”':'an Apprentice word';
    return heard(mastery?'royal':'pollen',mastery?'Your mastery of ':'Your discovery of ',what);
   }
  }
 }
 switch(e.type){
  case 'species':return ['pollen', alias?alias+' discovered our hive’s first ':'Our hive discovered its first ',species,'!'];
  case 'colour':return ['pollen',alias?alias+' discovered our hive’s first ':'Our hive discovered its first ',flowerColour(e.colour).name+' '+species,'!'];
  case 'gold':return alias?['bloom',alias+' has found a ','Golden '+species,'!']:['bloom','A ','Golden '+species,' was just discovered!'];
  case 'lore-found':
  case 'lore-mastered':{
   const rank=['first','second','third','fourth','fifth','sixth','seventh','eighth'][e.ordinal-1];
   if(!rank)return;
   const mastered=e.type==='lore-mastered',verb=mastered?'mastered':'discovered';
   const bee=alias||(/^[1-9][A-Z]$/.test(e.classCode)?'A '+e.classCode+' bee':'A bee');
   return [mastered?'royal':'pollen',bee+' has '+verb+' their ',rank+' Word of the Apprentice','!'];
  }
  case 'seeds':return ['royal','Our hive has gathered ',e.total.toLocaleString('en-CA')+' Memory Seeds','!'];
  case 'species-complete':return ['bloom',(alias||'One bee')+' has discovered ','all 32 flowers','!'];
  case 'journal-complete':return ['bloom',(alias||'A bee')+' has collected ','all 160 varieties','!'];
  case 'title':return ['royal',(alias||'A bee')+' has earned the title “',e.title,'”!'];
  case 'interception':return ['signal',(e.take||transmissions[0]).text,'',''];
 }
}
const element=(tag,css,text='')=>{const node=document.createElement(tag);node.className=css;node.textContent=text;return node};

export function banner(event){
 const [kind,start,emphasis,end]=announcement(event);
 const host=element('div','hive-banner '+kind);
 host.setAttribute('role','status');host.setAttribute('aria-atomic','true');
 const strip=element('div','herald-strip');
 const fx=element('div','herald-fx');fx.setAttribute('aria-hidden','true');
 const icon=element('span','herald-icon');icon.setAttribute('aria-hidden','true');
 const title=element('div','herald-title',kind==='signal'?'Incoming transmission  ·  '+(event.take?.speaker==='firebee'?'Lord FireBee':'Sizzle-Fizzle'):'Hive Herald');
 const text=element('div','herald-text',start);text.append(element('strong','',emphasis),end);
 const writing=element('div','herald-copy');writing.append(title,text);
 if(event.mine&&kind!=='signal'&&event.type.startsWith('lore-')&&event.ordinal){
  const verb=event.type==='lore-mastered'?'mastered':'discovered';
  writing.append(element('div','herald-mine','Words of the Apprentice · '+event.ordinal+' of 8 '+verb));
 }
 if(kind==='pollen'||kind==='signal'){
  const fire=kind==='signal';
  for(let i=0;i<(fire?30:42);i++){
   const mote=element('i',''),x=Math.random();
   mote.style.left=(fire?(i%2?100-x*10:x*10):x*95)+'%';
   mote.style.bottom=(fire?-5:2+Math.sin(6*x)*4+Math.random()*5)+'%';
   mote.style.setProperty('--delay',-(Math.random()*(fire?5:2))+'s');
   mote.style.setProperty('--size',(1+Math.random()*(fire?5:2))+'px');
   fx.append(mote);
  }
 }
 if(kind==='bloom')for(const side of ['left','right']){
  const sprig=element('span','herald-sprig '+side);
  for(let i=0;i<5;i++)sprig.append(element('i',''));
  strip.append(sprig);
 }
 strip.append(icon,writing);host.append(strip,fx);
 return host;
}

export function installHerald({available,sound}){
 const $=id=>document.getElementById(id);
 let current,claiming=false,after=Date.now()+3500,finish,player,timeout;
 const allowed=()=>available()&&!document.hidden&&document.hasFocus()&&!document.querySelector('dialog[open],body.module-loading,body.studying,body.world-study,body.arriving');
 function close(){
  if(!current)return;
  clearTimeout(timeout);player?.pause();player=null;
  sound.setFocus('herald',false);
  current.remove();current=null;
  document.body.classList.remove('herald-showing');
 }
 function show(event){
  const signal=event.type==='interception';
  const take=signal?transmission(event.milestone):null;
  current=banner({...event,take});
  if(!$('garden-motion')?.checked)current.classList.add('still');
  document.body.classList.add('herald-showing');document.body.append(current);
  after=Date.now()+20000;
  finish=Date.now()+(signal?Math.max(9800,take.seconds*1000+2400):event.mine?9000:7200);
  if(!sound.enabled||!sound.volume)return;
  if(signal){
   sound.setFocus('herald',true);
   player=new Audio(new URL(take.file,import.meta.url).href);
   player.volume=Math.min(1,Math.sqrt(sound.volume)*1.55);
   const clip=player;
   clip.onplaying=()=>{if(player===clip)finish=Math.max(finish,Date.now()+1000*(take.seconds-clip.currentTime)+1500)};
   timeout=setTimeout(()=>{if(player===clip&&allowed())clip.play().catch(()=>{})},600);
  }else sound.cue('herald-'+announcement(event)[0]);
 }
 async function tick(){
  if(current){
   if(!allowed()||Date.now()>=finish)close();
   else if(Date.now()>finish-550)current.classList.add('leaving');
   return;
  }
  if(claiming||Date.now()<after||!window.hiveHerald||!allowed())return;
  claiming=true;after=Date.now()+1500;
  try{
   const event=await window.hiveHerald.next(allowed);
   if(event&&announcement(event)&&allowed())show(event);
  }catch{after=Date.now()+5000}
  finally{claiming=false}
 }
 const interval=setInterval(tick,180);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
 window.addEventListener('pagehide',()=>{clearInterval(interval);close()},{once:true});
}
