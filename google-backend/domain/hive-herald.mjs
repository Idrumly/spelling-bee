import {speciesSlugs} from './plant-catalog.mjs';
import {flowerColours} from './flower-colours.mjs';

const lifetime=300000;
const speciesCount=speciesSlugs.length;
const combinationCount=speciesCount*flowerColours.length;
export function collection(service,state){
 const {entries}=service.handle(state,'player-progress',{action:'flower-journal'});
 const flowers=entries.flatMap(e=>e.colours.map(c=>e.index+'-'+c));
 return {seeds:Object.keys(state.garden.collection).length,flowers};
}
const speciesOf=ids=>new Set(ids.map(id=>Number(id.split('-')[0])));
// Persist the last issued milestone with the seed save, including on a catch-up.
// A bee without a marker gets just the first missed warning per new seed.
export const warningMilestones=[20,40,60,80,120,140];
export function discoveries(before,after,at,lastIssued=0){
 const prior=new Set(before.flowers),current=new Set(after.flowers).size;
 const milestone=after.seeds>before.seeds&&warningMilestones.find(n=>n>lastIssued&&current>=n);
 return {at,milestone:milestone||0,seeds:after.seeds-before.seeds,flowers:after.flowers.filter(id=>!prior.has(id)),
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
   if(expires>now)events.push({id:++sequence,type,priority,at,expires,owner:change.owner,...extra});
  }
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
 for(const {owner,...event} of feed.events){
  const mine=!!owner&&owner===viewer;
  if(event.expires<=now||(event.type==='interception'&&!mine))continue;
  events.push(mine?{...event,mine:true}:event);
 }
 return {hive:feed.id,now,events};
}
