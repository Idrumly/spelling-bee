import {chapters} from '../../docs/lore-catalog.mjs';
import {speciesSlugs} from './plant-catalog.mjs';
import {flowerColours} from './flower-colours.mjs';

const lifetime=300000;
const speciesCount=speciesSlugs.length;
const combinationCount=speciesCount*flowerColours.length;
export function collection(service,state){
 const {entries,lore}=service.handle(state,'player-progress',{action:'flower-journal'});
 const flowers=entries.flatMap(e=>e.colours.map(c=>e.index+'-'+c));
 const classCode=state.beeId?.match(/^([1-9][a-z])-/i)?.[1].toUpperCase();
 return {classCode,lore,seeds:Object.keys(state.garden.collection).length,flowers};
}
const speciesOf=ids=>new Set(ids.map(id=>Number(id.split('-')[0])));
// Persist the last issued milestone with the seed save, including on a catch-up.
// A bee without a marker gets just the first missed warning per new seed.
export const warningMilestones=[20,40,60,80,120,140];
export function discoveries(before,after,at,lastIssued=0){
 const prior=new Set(before.flowers),current=new Set(after.flowers).size;
 const milestone=after.seeds>before.seeds&&warningMilestones.find(n=>n>lastIssued&&current>=n);
 // One milestone per pair. The spelling is for the owner alone.
 function gained(field){
  const previous=before.lore?.[field]||[],current=after.lore?.[field]||[];
  const owned=pair=>pair.some(w=>previous.includes(w));
  const start=chapters[0].pairs.filter(owned).length;
  const words=chapters[0].pairs.filter(pair=>!owned(pair)).map(pair=>pair.find(w=>current.includes(w))).filter(Boolean);
  return {words,ranks:words.map((_,i)=>start+i+1)};
 }
 const found=gained('found'),mastery=gained('mastered');
 return {at,classCode:after.classCode,foundWords:found.ranks,mastered:mastery.ranks,
  privateFound:found.words,privateMastered:mastery.words,milestone:milestone||0,seeds:after.seeds-before.seeds,flowers:after.flowers.filter(id=>!prior.has(id)),
  full:speciesOf(before.flowers).size<speciesCount&&speciesOf(after.flowers).size===speciesCount,
  complete:prior.size<combinationCount&&after.flowers.length===combinationCount};
}
export function baseline(id,collections){
 return {id,sequence:0,total:collections.reduce((sum,c)=>sum+c.seeds,0),
  found:[...new Set(collections.flatMap(c=>c.flowers))],events:[]};
}
export function advance(feed,changes,now){
 const found=new Set(feed.found),species=speciesOf(feed.found);
 const events=feed.events.filter(e=>e.expires>now);
 let {total,sequence}=feed;
 for(const change of [...changes].sort((a,b)=>a.at-b.at)){
  const at=Math.min(change.at,now),expires=at+lifetime;
  function emit(type,priority,extra={}){
   const named=change.alias&&type!=='seeds'&&type!=='interception';
   if(expires>now)events.push({id:++sequence,type,priority,at,expires,owner:change.owner,...(named?{alias:change.alias}:{}),...extra});
  }
  const classCode=/^[1-9][A-Z]$/.test(change.classCode)?change.classCode:undefined;
  function lore(type,priority,ranks=[],words=[]){
   ranks.forEach((ordinal,i)=>{
    if(Number.isInteger(ordinal))emit(type,priority,{ordinal,classCode,...(words[i]?{privateWord:words[i]}:{})});
   });
  }
  lore('lore-found','rare',change.foundWords,change.privateFound);
  lore('lore-mastered','legendary',change.mastered,change.privateMastered);
  if(change.mastered?.includes(chapters[0].pairs.length))emit('title','mythic',{title:'Acolyte'});
  for(const code of change.flowers){
   const [index,colour]=code.split('-'),i=Number(index);
   const detail={species:i,colour};
   if(colour==='gold')emit('gold','legendary',{...detail,classFirst:!found.has(code)});
   else if(!species.has(i))emit('species','rare',detail);
   else if(!found.has(code))emit('colour','rare',detail);
   found.add(code);species.add(i);
  }
  if(change.milestone&&change.owner)emit('interception','legendary',{milestone:change.milestone});
  if(change.full)emit('species-complete','legendary');
  if(change.complete)emit('journal-complete','mythic');
  for(let n=100*(Math.floor(total/100)+1);n<=total+change.seeds;n+=100)
   emit('seeds','special',{total:n});
  total+=change.seeds;
 }
 return {...feed,total,sequence,found:[...found],events:events.slice(-256)};
}
export function packet(feed,now,viewer){
 // Strip the internal routing stamp, including on cached responses.
 const events=[];
 for(const {owner,privateWord,...event} of feed.events){
  if(event.type.startsWith("lore-")&&event.word)continue;
  const mine=!!owner&&owner===viewer;
  if(event.expires<=now||(event.type==='interception'&&!mine))continue;
  events.push(mine?{...event,mine:true,...(privateWord?{word:privateWord}:{})}:event);
 }
 return {hive:feed.id,now,events};
}
