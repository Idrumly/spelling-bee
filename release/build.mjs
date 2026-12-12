import {encodeWord} from './word-audio.mjs';
import fs from 'node:fs/promises';import path from 'node:path';
const [source,media,out]=process.argv.slice(2);if(!out)throw Error('source, media and output required');
const base='/spelling-bee/',seen=new Set(),queue=['play.html','adventure.html','tutorial-opening.html','flower-garden.html','spelling-hall.html','hall-shell.html'];
await fs.mkdir(out,{recursive:true});
while(queue.length){const file=queue.shift();if(seen.has(file)||file.includes('..')||/^(https?:)/.test(file))continue;seen.add(file);let text;try{text=await fs.readFile(file==='garden-preload.mjs'?'release/garden-preload.mjs':path.join(source,file),'utf8');}catch{throw Error('Missing runtime dependency '+file);}
 if(file==='tutorial-rune-art.mjs')text=text.replace('/spelling-bee/g)', '/g)');
 if(file==='adventure.html')text=text.replace('assets/prologue/opening-credits.mp4','movies/opening-titles.mp4');
 if(file==='adventure.mjs')text=await fs.readFile('release/adventure.mjs','utf8');
 if(file==='play.html')text=text.replace('maxlength="60"','maxlength="200"').replace('<a href="/spelling-bee/teacher">Teacher dashboard</a>','');
 if(file==='flower-garden.html')text=text.replace(/<p><a href="(?:fresh-test|garden-studio)\.html">.*?<\/a><\/p>/g,'').replace('<a href="/spelling-bee/alphabet">Alphabet recordings</a>.','');
 if(file==='hall-shell.html')text=text.replace('<a href="hall-bay.html">Material study</a>','');
 if(file==='play.mjs')text=text.replace("sessionStorage.removeItem('planetTen.landingBee');","sessionStorage.removeItem('planetTen.landingBee');sessionStorage.removeItem('planetTen.googleCode.v1');");
 if(file==='story-progress.mjs')text=text.replace("export function saveStory(patch,id=bee){", "export function saveStory(patch,id=bee){window.planetTenCloud?.saveAux('story',{...readStory(id),...patch});");
 if(file==='tutorial-opening.mjs')text=text.replace('function save(){if(tutorialReplay)return;',"function save(){if(tutorialReplay)return;window.planetTenCloud?.saveAux('opening',state);");
 if(file==='tutorial-opening.mjs')text=text.replace('state={...state,position:exploration.position};save();',"state={...state,position:exploration.position};try{localStorage.setItem(key,JSON.stringify(state));}catch{}if(!window._lastOpeningMoveSave||Date.now()-window._lastOpeningMoveSave>60000){window._lastOpeningMoveSave=Date.now();save();}");
 if(file==='tutorial-opening.html')text=text.replace('Garden tending and rune discovery are remembered on this device. Your first memory seed saves to your bee’s central progress.','Your adventure saves to your bee’s central progress. Unsent changes stay on this device until they can sync.').replace('<p><a href="seed-tutorial.html">Original seed tutorial</a></p>','');
 if(file==='library-memory.mjs')text=text.replace("'/api/library-memory-video'","'movies/chapter-one-challenge.mp4'");
 if(file==='central-progress.mjs'){
 text=text.replace('let server,packet=null,queued=null,busy=false,blocked=false,timer=null;','let server,packet=null,queued=null,busy=false,blocked=false,timer=null,batchTimer=null,lastMovement=0;');
 text=text.replace('const deadline=Date.now()+16000;','await window.planetTenCloud?.whenSaved();clearTimeout(batchTimer);batchTimer=null;const deadline=Date.now()+90000;');
 text=text.replace('timer=setTimeout(flush,5000);','timer=setTimeout(flush,5000+Math.random()*7000);').replace('dispose(){clearTimeout(timer);','dispose(){clearTimeout(timer);clearTimeout(batchTimer);');
 text=text.replace("save(channel,value){queued={channel,value:structuredClone(value)};persist();void flush();}","save(channel,value){const snapshot=structuredClone(value);queued={channel,value:snapshot};persist();if(!batchTimer)batchTimer=setTimeout(()=>{batchTimer=null;void flush();},20000+Math.random()*10000);}");
 }
 if(file==='flower-garden.mjs')text=text.replace('onSave:value=>{profile.exploration=value;save();}',"onSave:value=>{profile.exploration=value;try{localStorage.setItem(profileKey,JSON.stringify(profile));}catch{}if(!window._lastMoveSave||Date.now()-window._lastMoveSave>60000){window._lastMoveSave=Date.now();save();}}");
 text=text.replace(/AbortSignal\.timeout\(15000\)/g,'AbortSignal.timeout(90000)');
 const deps=[...text.matchAll(/(?:from\s*|import\s*\(|src=|href=|url\()\s*['"]([^'"\s]+)['"]/g)].map(m=>m[1].split('?')[0].split('#')[0]);
 for(let dep of deps){if(dep.startsWith(base))dep=dep.slice(base.length);else if(dep.startsWith('./'))dep=path.posix.normalize(path.posix.join(path.posix.dirname(file),dep));else if(dep.startsWith('/')||dep.includes(':'))continue;else dep=path.posix.join(path.posix.dirname(file),dep);if(/\.(mjs|css)$/.test(dep))queue.push(dep);}
 if(file.endsWith('.html')){text=text.replace(/<script type="module" src="([^"]+)"><\/script>/g,(_,src)=>`<script type="module">try{await import('${base}bridge.mjs');await import('${src.startsWith('/')||src.startsWith('.')?src:'./'+src}');}catch(e){const p=document.createElement('p');p.style.cssText='position:fixed;z-index:999999;inset:20px;background:#142e28;color:white;padding:30px';p.textContent=e.message+' Reload to retry.';document.body.append(p);}</script>`);text=text.replace('<head>','<head><meta name="referrer" content="no-referrer">');}
 await fs.mkdir(path.dirname(path.join(out,file)),{recursive:true});await fs.writeFile(path.join(out,file),text);
}
// The rendered films replace these production files in student builds.
const productionOnly=new Set([
  "assets/chapter-one/bob.glb",
  "assets/chapter-one/boldwing.glb",
  "assets/chapter-one/co-announcer.glb",
  "assets/chapter-one/dandylion.glb",
  "assets/chapter-one/lexicon.glb",
  "assets/chapter-one/tansy.glb",
  "assets/prologue/bridge-console-background-v1.glb",
  "assets/prologue/bridge-console-v1.glb",
  "assets/prologue/bridge-enamel-v1.webp",
  "assets/prologue/bridge-ornament-v1.webp",
  "assets/prologue/captains-chair-v1.glb",
  "assets/prologue/opening-credits.mp4",
  "assets/prologue/storyboard.png",
  "assets/worker-bee/technician-face-v2.glb",
  "assets/worker-bee/technician-v1.glb"
]);
for(const dir of ['assets','bee-audio','vendor'])await fs.cp(path.join(source,dir),path.join(out,dir),{
 recursive:true,
 filter:file=>!productionOnly.has(path.relative(source,file).split(path.sep).join('/'))
});
for(const f of ['bridge.mjs','sw.js'])await fs.copyFile('release/'+f,path.join(out,f));
for(const dir of ['media','movies'])await fs.cp(path.join(media,dir),path.join(out,dir),{recursive:true});
await fs.copyFile('google-backend/client.mjs',path.join(out,'client.mjs'));
const content=JSON.parse(await fs.readFile(path.join(media,'student-content.json'),'utf8'));
function urls(o){if(!o||typeof o!=='object')return;for(const [k,v]of Object.entries(o)){if(k==='url'&&typeof v==='string'&&v.startsWith('media/'))o[k]=base+v;else urls(v);}}urls(content);
// Full exports include the original recordings. Convert only word-bank tracks.
const tracks=new Set(content.words.flatMap(w=>Object.values(w.audio||{}).map(a=>a.url)));
for (const url of tracks) {
 if (!/^\/spelling-bee\/media\/[a-f0-9]{64}\.mp3$/.test(url)) throw Error('Unexpected word recording path '+url);
 const target=path.join(out,url.slice(base.length));
 const original=await fs.readFile(target);
 const encoded=encodeWord(original);
 if (encoded!==original) await fs.writeFile(target,encoded);
}
await fs.writeFile(path.join(out,'student-content.json'),JSON.stringify(content));await fs.writeFile(path.join(out,'index.html'),await fs.readFile('release/index.html','utf8'));
console.log(JSON.stringify({runtimeFiles:seen.size,entry:base+'play.html'}));
