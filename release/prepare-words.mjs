import {spelling} from './spelling-case.mjs';
import {encodeWord} from './word-audio.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {planLeveledGarden} from '../google-backend/domain/learning-policy.mjs';
import {adaptiveChallenge} from '../google-backend/domain/adaptive-challenge.mjs';
const fields=['flowerPrompt','sentence','definition','partOfSpeech','wordHistory'];
const base='/spelling-bee/';
const key=w=>'sd2:'+w.toLowerCase();
export function prepareAssignments(assignments,mapping,saves,words){
 const updates=[],unmapped=[],previews=[];const targets=new Set();
 for(const a of assignments){const id=mapping[a.beeId];if(!id){unmapped.push(a.beeId);continue;}if(targets.has(id))throw Error('Two workspace bees map to the same live bee.');targets.add(id);
  const s=saves.find(s=>s.beeId===id);if(!s)throw Error('No live save snapshot for '+id);
  const settings={...s.settings,path:a.path,assigned:a.assigned,needs:a.needs};
  const learned=[...new Set([...Object.keys(s.garden.collection).map(key),...s.garden.round.map(key)])];
  const round=s.garden.roundNumber+1;
  const adjusted=adaptiveChallenge(a.path,s.attempts?.map(a=>({...a,garden_id:a.gardenId,created_at:a.createdAt,correct_count:a.score,total:a.words.length}))||[]);
  const plan=a.path?.enabled?planLeveledGarden({words:words.map(w=>({...w,key:key(w.word),playable:true})),path:adjusted.profile,needs:a.needs,assigned:a.assigned,learned,seed:id+':'+round}):null;
  updates.push({beeId:id,settings,expectedSaveRevision:s.revision});previews.push({beeId:id,round,plan});
 }
 return {updates,unmapped,previews};
}
export function backendWords(words,levels,incoming){
 const profiles=new Map(levels.map(w=>[w.key,w]));
 for(const w of incoming)if(w.profile)profiles.set(key(w.word),{profile:w.profile,levelApproved:w.levelApproved});
 return words.map(w=>({...w,...profiles.get(key(w.word))}));
}
export async function prepareWords({packet,existing,download,encode=encodeWord,replaceWords=[]}){
 if(packet.format!=='planet-ten-word-publication'||packet.version!==1||!Array.isArray(packet.words))throw Error('Unsupported publishing package.');
 const words=structuredClone(existing.words),known=new Map(words.map(w=>[w.word.toLowerCase(),w])),media=new Map(),urls=new Map(),added=[],retained=[],repaired=[];
 const replace=new Set(replaceWords.map(key)),replaced=[];
 for(const id of replace){
  const matches=packet.words.filter(w=>key(w.word)===id);
  if(matches.length!==1||!known.has(id.slice(4))||fields.some(k=>!matches[0][k]?.trim()))
   throw Error('Expected one complete replacement for '+id);
 }
 for(const w of packet.words){
  const prior=known.get(w.word.toLowerCase());
  const replacing=replace.has(key(w.word));
  const needed=replacing?fields:fields.filter(k=>!prior?.audio?.[k]?.url);
  if(prior&&!replacing){
   if(!needed.length||!w.audio){retained.push(w.word);continue;}
   const voices=new Set(fields.map(k=>prior.audio?.[k]?.voice).filter(Boolean));
   if(needed.some(k=>!prior[k]||prior[k]!==w[k]||(voices.size&&!voices.has(w.audio[k]?.voice))))throw Error('Review changed text or voice before repairing '+w.word);
  }
  const audio={};
  for(const kind of needed){const clip=w.audio?.[kind];if(!clip?.url)throw Error('Missing '+kind+' for '+w.word);
   if(!/^\/api\/(elevenlabs|speechify)\?id=[a-zA-Z0-9_-]+$/.test(clip.url))throw Error('Unexpected audio source.');
   let local=urls.get(clip.url);if(!local){const {bytes,type}=await download(clip.url);if(!bytes?.length||!/^audio\//.test(type)||clip.bytes&&bytes.length!==clip.bytes)throw Error('Invalid or incomplete audio for '+w.word+' '+kind);
    // Keep source-based IDs stable for Google WordBank rows and saved games.
    local='media/'+createHash('sha256').update(bytes).digest('hex')+'.mp3';
    if(!media.has(local))media.set(local,encode(bytes));
    urls.set(clip.url,local);}
   audio[kind]={url:base+local,voice:clip.voice};
  }
  if(replacing){
   for(const field of fields)prior[field]=w[field];
   prior.audio=audio;
   if(w.needsFreeContext!=null)prior.needsFreeContext=!!w.needsFreeContext;
   replaced.push(prior.word);
   continue;
  }
  if(prior){prior.audio={...prior.audio,...audio};repaired.push({word:w.word,fields:needed});continue;}
  words.push({word:w.word.toLowerCase(),displayWord:spelling(w.word),...Object.fromEntries(fields.map(k=>[k,w[k]])),needsFreeContext:!!w.needsFreeContext,profile:w.profile,levelApproved:!!w.levelApproved,audio});known.set(w.word.toLowerCase(),words.at(-1));added.push(w.word);
 }
 return {content:{...existing,words},media,report:{added,retained,repaired,replaced,mediaFiles:media.size,note:replaced.length?'Only explicitly selected entries replaced.':'Existing text and recordings retained. Only missing audio slots are filled.'}};
}
async function main(){
 const args=process.argv.slice(2);
 const replaceWords=args.filter(x=>x.startsWith('--replace=')).map(x=>x.slice(10));
 const [packageFile,existingFile,output,privateInputs]=args.filter(x=>!x.startsWith('--replace='));if(!output)throw Error('Usage: node release/prepare-words.mjs package.json docs/student-content.json PRIVATE_OUTPUT [live-inputs.json]');
 const out=path.resolve(output),root=path.resolve('.');if(out===root||out.startsWith(root+path.sep))throw Error('Choose a private output directory outside this repository.');
 const packet=JSON.parse(await fs.readFile(packageFile,'utf8')),existing=JSON.parse(await fs.readFile(existingFile,'utf8'));
 if(packet.recordings&&privateInputs)throw Error("Audio-only bundles do not contain assignments.");
 // Read an optional Sites bypass token from stdin, never arguments or a file.
 let token='';if(!packet.recordings)for await(const c of process.stdin)token+=c;token=token.trim();
 const result=await prepareWords({packet,existing,replaceWords,download:async url=>{
  if(packet.recordings){
   if(typeof packet.recordings[url]!=='string')throw Error('Missing audio in the download. Export the batch again.');
   return {bytes:Buffer.from(packet.recordings[url],'base64'),type:'audio/mpeg'};
  }
  const r=await fetch('https://planet-ten-spelling-teacher.idrumly.chatgpt.site'+url,{headers:token?{'OAI-Sites-Authorization':token}:{},signal:AbortSignal.timeout(60000),redirect:'error'});if(!r.ok)throw Error('Audio download failed: '+r.status);return {bytes:Buffer.from(await r.arrayBuffer()),type:r.headers.get('content-type')||''};}});
 await fs.mkdir(out,{recursive:true});
 for(const [file,bytes]of result.media){await fs.mkdir(path.dirname(path.join(out,file)),{recursive:true});await fs.writeFile(path.join(out,file),bytes);}
 await fs.writeFile(path.join(out,'student-content.json'),JSON.stringify(result.content));
 const levels=JSON.parse(await fs.readFile(new URL('../google-backend/word-levels.json',import.meta.url),'utf8'));
 const liveWords=backendWords(result.content.words,levels,packet.words);
 await fs.writeFile(path.join(out,'word-bank-rows.json'),JSON.stringify(liveWords.map(w=>[w.word,JSON.stringify(w)])));
 if(privateInputs){const inputs=JSON.parse(await fs.readFile(privateInputs,'utf8'));const assignments=prepareAssignments(packet.assignments,inputs.mapping,inputs.saves,liveWords);await fs.writeFile(path.join(out,'private-assignments.json'),JSON.stringify(assignments,null,2));result.report.assignmentCount=assignments.updates.length;result.report.unmapped=assignments.unmapped;}
 else result.report.assignments='Not prepared: provide live save snapshots and explicit bee mapping.';
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify(result.report,null,2));console.log(JSON.stringify({added:result.report.added.length,retained:result.report.retained.length,mediaFiles:result.media.size,output:out}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)await main();
