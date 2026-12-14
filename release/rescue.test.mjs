import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverSeeds} from '../docs/rescue.mjs';
for(const mode of ['success','changed','wrong round','rejected','incomplete','unverified']){
 test('recover full garden '+mode,async()=>{
 const round=Array.from({length:10},(_,i)=>'word'+i);
 const collection=names=>Object.fromEntries(names.map(w=>[w,{at:1}]));
 const g={round,roundNumber:1,collection:collection(round.slice(0,4)),studies:{},balance:15};
 const local={...g,collection:collection(round),studies:Object.fromEntries(round.map(w=>[w,{shown:true,settled:true,streak:3}]))};
 if(mode==='wrong round')local.roundNumber++;
 if(mode==='incomplete')local.studies.word9.streak=2;
 const key='planetTen.centralOutbox.v1:google-v1:test';
 const map=new Map([[key,JSON.stringify({queued:{channel:'garden',value:local}})]]);
 const disk={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 let count=0;
 const client={async request(route,data){
 if(route==='session')return {bee:'test',garden:g,revision:18};
 count++;assert.equal(data.revision,18);assert.equal(Object.keys(data.value.studies).length,6);
 if(mode==='rejected')throw Error('save failed');
 if(mode!=='unverified')Object.assign(g,data.value);
 }};
 const run=()=>recoverSeeds(client,disk,()=>{if(mode==='changed')map.set(key,'{}');return true});
 if(mode==='success'){assert.equal(await run(),'test');assert.ok(!map.has(key));assert.ok(map.has(key+'.rescue-18'))}
 else{await assert.rejects(run);assert.ok(map.has(key))}
 assert.equal(count,['success','rejected','unverified'].includes(mode)?1:0);
 });
}
