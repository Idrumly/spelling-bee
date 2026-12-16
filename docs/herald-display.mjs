import {speciesNames} from './plant-catalog.mjs';
import {flowerColour} from './flower-colours.mjs';

export const warning='Lord FireBee is not pleased that there’s a Planet Ten bee learning to spell!';
export function announcement(e){
 const species=e.species===0?'Lumen Frond':speciesNames[e.species];
 switch(e.type){
  case 'species':return ['pollen', 'Our hive discovered its first ',species,'!'];
  case 'colour':return ['pollen','Our hive discovered its first ',flowerColour(e.colour).name+' '+species,'!'];
  case 'gold':return ['bloom','A ','Golden '+species,' was just discovered!'];
  case 'seeds':return ['royal','Our hive has gathered ',e.total.toLocaleString('en-CA')+' Memory Seeds','!'];
  case 'species-complete':return ['bloom','One bee has discovered ','all 32 flowers','!'];
  case 'journal-complete':return ['bloom','A bee has collected ','all 160 varieties','!'];
  case 'title':return ['royal','A bee has earned the title “',e.title,'”!'];
  case 'interception':return ['signal','Lord FireBee is ','not pleased',' that there’s a Planet Ten bee learning to spell!'];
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
 const title=element('div','herald-title',kind==='signal'?'Incoming transmission  ·  Sizzle-Fizzle':'Hive Herald');
 const text=element('div','herald-text',start);text.append(element('strong','',emphasis),end);
 const writing=element('div','herald-copy');writing.append(title,text);
 if(event.mine&&kind!=='signal')writing.append(element('div','herald-mine','All of Planet Ten has heard of your achievement!'));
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
  current=banner(event);
  if(!$('garden-motion')?.checked)current.classList.add('still');
  document.body.classList.add('herald-showing');document.body.append(current);
  const signal=event.type==='interception';
  after=Date.now()+20000;
  finish=Date.now()+(signal?9800:event.mine?9000:7200);
  if(!sound.enabled||!sound.volume)return;
  if(signal){
   sound.setFocus('herald',true);
   player=new Audio(new URL('./media/sizzle-warning.mp3',import.meta.url).href);
   player.volume=Math.min(1,Math.sqrt(sound.volume)*1.55);
   const clip=player;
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
