// Replaying the same saved evidence is deterministic: refreshes never promote a bee.
export const challengeNames={confidence:'Easy',growing:'Medium',challenge:'Harder'};
export const challengeStages=['confidence','growing','challenge'];
export function adaptiveChallenge(path,attempts=[]){
 const result={profile:{...path},changes:[],successes:0,struggles:0,reason:'Automatic challenge is off.'};
 if(!path.enabled||!path.automatic)return result;
 result.reason='Waiting for a completed garden.';
 let previousNine=false;
 const groups=new Map();
 for(const a of attempts){
  if(!a.garden_id)continue;
  if(!groups.has(a.garden_id))groups.set(a.garden_id,[]);
  groups.get(a.garden_id).push(a);
 }
 const gardens=[...groups.values()].map(rows=>rows.sort((a,b)=>a.number-b.number)).filter(rows=>rows[0].number===1&&rows[0].created_at>=path.adaptiveSince&&rows.some(a=>a.status==='perfect')).sort((a,b)=>a[0].created_at-b[0].created_at||a[0].garden_id.localeCompare(b[0].garden_id));
 for(const rows of gardens){
  const first=rows[0],finished=rows.filter(a=>a.status==='perfect'||a.status==='needs-practice');
  // Old saves replay their original rule. Only newly completed gardens
  // carry the new marker, including a retry of an unfinished garden.
  if(finished.some(a=>a.status==='perfect'&&a.challengeRule===2)){
   const score=first.total>0?first.correct_count/first.total:0;
   const support=finished.length>=3||score<0.7;
   const nine=!support&&score>=0.9&&first.status!=='perfect';
   const up=!support&&(first.status==='perfect'||nine&&previousNine);
   previousNine=nine&&!up;
   result.successes=Number(previousNine);
   result.struggles=0;
   if(!support&&!up){
    result.reason=nine?'One more 90% first try earns a step up.':'Keeping this level after a 70–89% first try.';
    continue;
   }
   let index=challengeStages.indexOf(result.profile.stage),grade=result.profile.currentGrade;
   if(support){
    if(index>0)index--;
    else if(grade>Math.max(1,path.currentGrade-1))grade--;
    result.reason=finished.length>=3?'Three or more tries. Adding easier words.':'Below 70% on the first try. Adding easier words.';
   }else{
    if(grade<path.currentGrade){grade++;index=0;}
    else if(index<2)index++;
    else if(grade<path.maxGrade){grade++;index=0;}
    result.reason=nine?'Two consecutive 90% first tries.':'Perfect on the first try.';
   }
   const stage=challengeStages[index];
   if(grade===result.profile.currentGrade&&stage===result.profile.stage){
    result.reason=support?'Holding at the easiest allowed level.':'Holding at the highest allowed level.';
   }else{
    result.changes.push({garden:first.garden_id,grade,stage,reason:result.reason});
    Object.assign(result.profile,{currentGrade:grade,stage});
   }
   continue;
  }
  previousNine=false;
  const easy=first.status==='perfect';
  const difficult=first.total>0&&first.correct_count/first.total<0.7||finished.length>=3;
  result.successes=easy?result.successes+1:0;
  result.struggles=difficult?result.struggles+1:0;
  let index=challengeStages.indexOf(result.profile.stage),grade=result.profile.currentGrade;
  if(result.successes>=2){
   if(index<2)index++;
   else if(grade<path.maxGrade){grade++;index=0;}
   result.successes=0;
   result.reason='Two consecutive gardens passed on the first attempt.';
  }else if(result.struggles>=2){
   if(index>0)index--;
   else if(grade>path.currentGrade){grade--;index=0;}
   result.struggles=0;
   result.reason='Two gardens needed extra support; adding confidence-building words.';
  }else continue;
  const stage=challengeStages[index];
  if(grade!==result.profile.currentGrade||stage!==result.profile.stage){
   result.changes.push({garden:first.garden_id,grade,stage,reason:result.reason});
   result.profile.currentGrade=grade;result.profile.stage=stage;
  }else result.reason='Holding at the teacher’s limit.';
 }
 return result;
}
