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
 for(const s of saves){
  const attempts=s.attempts.filter(a=>['perfect','needs-practice'].includes(a.status));
  if(attempts.length)players++;
  tests+=attempts.length;
  const first=new Set(),seen=new Set();
  for(const a of attempts)for(const w of a.words){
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
 return {players,tests,rows:Array.from(rows.values(),({variants,...r})=>{
  const common=[...variants].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const frequent=r.missed>=2&&r.missed/r.tested>=0.4;
  return {...r,common,frequent,flagged:frequent||r.retries>=3||r.capitals>0||common.length>0};
 })};
}
