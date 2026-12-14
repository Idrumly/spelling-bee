// Recover only completed gardens. The normal server checks every new seed and awards it once.
export async function recoverSeeds(client,storage,confirm){
 const state=await client.request('session'),{bee,garden:g}=state;
 if(!bee||!g?.round?.length)throw Error('No current garden.');
 const key='planetTen.centralOutbox.v1:google-v1:'+bee;
 const profile='planetTen.flowerStudy.v1:google-v1:'+bee;
 const raw=storage.getItem(key),local=storage.getItem(profile),prior=storage.getItem(key+'.conflict-backup');
 const queue=JSON.parse(raw),backup=JSON.parse(prior);
 const same=v=>v?.roundNumber===g.roundNumber&&JSON.stringify(v.round)===JSON.stringify(g.round);
 const complete=v=>same(v)&&g.round.every(w=>v.collection?.[w]);
 for(const p of [queue?.packet,queue?.queued]){
  if(p&&(p.channel!=='garden'||!same(p.value)))throw Error('Another save needs attention first.');
 }
 const copy=[JSON.parse(local),queue?.queued?.value,queue?.packet?.value,backup?.queued?.value,backup?.packet?.value].find(complete);
 if(!copy)throw Error('No complete matching garden found here. Check your bee code and device.');
 const missing=g.round.filter(w=>!g.collection[w]);
 const value=structuredClone(g);
 for(const w of missing){
  const study=copy.studies?.[w];
  if(!study?.settled||!study.shown||study.streak!==3)throw Error('The practice record is incomplete.');
  value.studies[w]=study;
  value.collection[w]=copy.collection[w];
 }
 if(!await confirm(bee,g.round.length-missing.length,g.round.length))throw Error('Cancelled.');
 function check(){
  if(storage.getItem(key)!==raw||storage.getItem(profile)!==local)throw Error('Garden changed. Check seeds again.');
 }
 check();
 storage.setItem(key+'.rescue-'+state.revision,JSON.stringify({raw,local,prior}));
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
