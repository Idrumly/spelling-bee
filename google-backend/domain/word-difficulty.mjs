import {caseOnly, spelling} from '../../release/spelling-case.mjs';

// Only return shared near-spellings. Never send raw submissions or bee IDs.
function near(a,b){
 if(!/^[a-z]+$/.test(a)||Math.abs(a.length-b.length)>2)return false;
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(const c of a){
  const next=[row[0]+1];
  for(let i=0;i<b.length;i++)next.push(Math.min(next[i]+1,row[i+1]+1,row[i]+Number(c!==b[i])));
  row=next;
 }
 return row[b.length]<=Math.min(2,Math.ceil(b.length/3));
}
export function wordDifficulty(words,saves){
 const bank=new Map(words.map(w=>[w.word.toLowerCase(),w])),rows=new Map();
 let tests=0,players=0;
 const memory={attemptsToPass:0,withClue:0,withCorrect:0,withoutClue:0,withoutCorrect:0,optional:0,studied:0};
 const sets={first:0,second:0,later:0,open:0};
 for(const s of saves){
  const attempts=s.attempts.filter(a=>['perfect','needs-practice'].includes(a.status));
  if(attempts.length)players++;
  tests+=attempts.length;
  // Each player's garden is one test set, regardless of the number of retakes.
  const gardens=new Map();
  for(const a of attempts){
   const best=gardens.get(a.gardenId)??Infinity;
   gardens.set(a.gardenId,a.status==='perfect'?Math.min(best,a.number):best);
  }
  for(const n of gardens.values()){
   sets[n===Infinity?'open':n===1?'first':n===2?'second':'later']++;
   if(Number.isFinite(n))memory.attemptsToPass+=n;
  }
  const first=new Set(),seen=new Set();
  for(const a of attempts)for(const w of a.words){
   if(Array.isArray(w.clues)){
    const group=w.clues.length?'with':'without';
    memory[group+'Clue']++;
    if(w.correct)memory[group+'Correct']++;
    if(a.number===1&&!w.correct){memory.optional++;if(w.streak===3)memory.studied++;}
   }
   const key=w.word.toLowerCase(),entry=bank.get(key);
   if(!entry)continue;
   if(!rows.has(key))rows.set(key,{word:spelling(entry.displayWord||key),min:entry.profile?.minGrade,max:entry.profile?.maxGrade,
    tested:0,missed:0,retries:0,errors:0,capitals:0,variants:new Map()});
   const r=rows.get(key);
   if(a.number===1&&!first.has(key)){
    first.add(key);r.tested++;if(!w.correct)r.missed++;
   }
   if(w.correct)continue;
   r.errors++;
   if(a.number>1)r.retries++;
   if(caseOnly(w.submitted,r.word)){r.capitals++;continue;}
   const t=String(w.submitted??'').trim().toLowerCase();
   if(seen.has(key+':'+t)||!near(t,key)||t===key)continue;
   seen.add(key+':'+t);
   r.variants.set(t,(r.variants.get(t)||0)+1);
  }
 }
 return {players,tests,sets,memory,rows:Array.from(rows.values(),({variants,...r})=>{
  const common=[...variants].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const frequent=r.missed>=2&&r.missed/r.tested>=0.4;
  return {...r,common,frequent,flagged:frequent||r.retries>=3||r.capitals>0||common.length>0};
 })};
}
