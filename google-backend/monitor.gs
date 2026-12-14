// Called only inside the authenticated teacher roster route. A single snapshot
// of GameSaves avoids competing for the lock used by student transactions.
function classPulse_(book){
 const ids=book.getSheetByName('Bees').getDataRange().getValues().slice(1)
  .filter(r=>r[2]===true&&/^5f-/.test(r[0])).map(r=>r[0]);
 const saves=new Map(book.getSheetByName('GameSaves').getDataRange().getValues().slice(1).map(r=>[r[0],r]));
 const bees=ids.map(id=>{
  const row=saves.get(id),s=row?JSON.parse(row.slice(3).join('')):null;
  if(s&&s.beeId!==id)throw Error('Save mismatch');
  if(BeeTeacher.untouched(s))return {id,started:false,seeds:0,mastered:0};
  const a=s.attempts.at(-1),g=s.garden,o=s.aux.opening;
  const mastered=new Set(s.attempts.filter(x=>x.status==='perfect').flatMap(x=>x.words.map(w=>w.word))).size;
  const seeds=Object.keys(g.collection).length;
  let stage='Opening movie',step='';
  if(a&&a.gardenId===s.gardens.at(-1).id){
   stage=a.status==='reserved'?'Test · '+a.words.filter(w=>w.submitted!==null).length+'/'+a.words.length:
    a.status==='perfect'?'Perfect test':'Missed words';
   step=a.number;
  }else if(s.tutorial.owned||seeds){
   const count=g.round.filter(w=>g.collection[w]).length;
   stage=count===g.round.length?'Ready for test':'Garden '+g.roundNumber+' · '+count+'/'+g.round.length;
   step=Object.values(g.studies).reduce((v,w)=>v+(w.listened||[]).length+(w.streak||0),0);
  }else if(o){
   stage=String(o.stage||'arrival').replace(/-/g,' ').replace(/^./,c=>c.toUpperCase());
   step=[o.weeds,o.runes,s.tutorial.listened,s.tutorial.streak].map(x=>typeof x==='object'&&x?Object.values(x).filter(Boolean).length:Number(x)||0).join('/');
  }else if(s.aux.story.introPassed)stage='Arrival';
  return {id,started:true,seeds,mastered,stage,step,samples:Array.isArray(s.samples)?s.samples.slice(-48):[],saved:new Date(row[2]).getTime()};
 });
 return {bees,now:Date.now()};
}
