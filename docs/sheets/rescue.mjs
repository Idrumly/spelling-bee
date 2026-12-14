// Recover only completed gardens. The normal server checks every new seed and awards it once.
export async function recoverSeeds(client,storage,confirm,practice){
 const state=await client.request('session'),{bee,garden:g}=state;
 if(!bee||!g?.round?.length)throw Error('No current garden.');
 const key='planetTen.sheets.centralOutbox.v1:google-v1:'+bee;
 const profile='planetTen.sheets.flowerStudy.v1:google-v1:'+bee;
 const raw=storage.getItem(key),local=storage.getItem(profile),prior=storage.getItem(key+'.conflict-backup');
 const queue=JSON.parse(raw),backup=JSON.parse(prior);
 const same=v=>v?.roundNumber===g.roundNumber&&JSON.stringify(v.round)===JSON.stringify(g.round);
 const complete=v=>same(v)&&g.round.every(w=>v.collection?.[w]);
 for(const p of [queue?.packet,queue?.queued]){
  if(p&&(p.channel!=='garden'||!same(p.value)))throw Error('Another save needs attention first.');
 }
 const copies=[JSON.parse(local),queue?.queued?.value,queue?.packet?.value,backup?.queued?.value,backup?.packet?.value,g].filter(same);
 const copy=copies.find(complete);
 if(!copy)throw Error('No complete matching garden found here. Check your bee code and device.');
 const missing=g.round.filter(w=>!g.collection[w]);
 const value=structuredClone(g);
 const reviews=[];
 for(const w of missing){
  // Practising again resets the live streak, even if the seed is already in the pouch.
  const records=copies.map(v=>v.studies?.[w]).filter(Boolean);
  const study=records.find(s=>s.shown&&s.streak===3);
  if(!study)reviews.push(w);
  value.studies[w]={...(study||records[0]),listened:[...new Set(records.flatMap(s=>s.listened||[]))]};
  value.collection[w]=copy.collection[w];
 }
 if(!await confirm(bee,g.round.length-missing.length,g.round.length,reviews))throw Error('Cancelled.');
 function check(){
  if(storage.getItem(key)!==raw||storage.getItem(profile)!==local)throw Error('Garden changed. Check seeds again.');
 }
 check();
 storage.setItem(key+'.rescue-'+state.revision,JSON.stringify({raw,local,prior}));
 for(const w of reviews){
  const s=value.studies[w];
  if(!practice||!s.shown||!s.listened.length)throw Error('Missing practice for '+w+'. Open it in the original garden and practise it again.');
  await practice(w,s);
  if(s.streak!==3)throw Error('Finish practising '+w+' first.');
 }
 for(const w of missing)value.studies[w].settled=true;
 check();
 if(missing.length){
  const writeId=crypto.randomUUID();
  await client.request('player-progress',{action:'save',bee,channel:'garden',value,revision:state.revision,writeId},writeId);
 }
 const verified=await client.request('session');
 if(verified.bee!==bee||!complete(verified.garden))throw Error('Could not verify all seeds online.');
 check();
 if(raw)storage.removeItem(key);
 return bee;
}
