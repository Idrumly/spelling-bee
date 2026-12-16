import {speciesSlugs} from './plant-catalog.mjs';

export const modelUrls=speciesSlugs.map((slug,i)=>new URL('assets/'+(
 i===0?'lumenfrond/lumenfrond.glb?v=1':
 i===1?'lanternwhorl/lanternwhorl-botanical.glb?v=2':
 'plants/'+slug+'.glb?v=face-detail-2'),import.meta.url).href);

export async function downloadModels(cache,order,signal,progress,fetchFile=fetch){
 let count=0;
 const missing=[];
 for(const i of new Set([...order,...modelUrls.keys()])){
  signal.throwIfAborted();
  const url=modelUrls[i];
  if(await cache.match(url))count++;
  else missing.push(url);
 }
 progress(count);
 for(const url of missing){
  signal.throwIfAborted();
  if(!await cache.match(url)){
   const response=await fetchFile(url,{signal,priority:'low',cache:'no-store',credentials:'omit',redirect:'error'});
   if(response.status!==200||/text\/html/i.test(response.headers.get('content-type')||''))throw Error('Unavailable model');
   const file=await response.blob();
   if(await file.slice(0,4).text()!=='glTF')throw Error('Invalid model');
   signal.throwIfAborted();
   await cache.put(url,new Response(file,{headers:{'Content-Type':'model/gltf-binary'}}));
  }
  progress(++count);
 }
}
export function installGraphicsDownload(round){
 const panel=document.getElementById('world-status'),menu=document.getElementById('menu');
 if(!panel||!menu||!('caches' in window)||!('serviceWorker' in navigator))return;
 const button=document.createElement('button'),note=document.createElement('p');
 button.type='button';button.textContent='Download flower graphics';
 note.className='small';note.setAttribute('role','status');
 note.textContent='Up to 66 MB on this device. Keep this menu open. You can pause and resume.';
 panel.after(button,note);
 let job;
 menu.addEventListener('close',()=>job?.abort());
 button.onclick=async()=>{
  if(job){job.abort();return;}
  job=new AbortController();
  let count=0;
  button.textContent='Pause download';
  note.textContent='Checking saved flowers…';
  try{
   const cache=await caches.open('spelling-bee-plant-models-v1');
   await downloadModels(cache,round(),job.signal,n=>{
    count=n;note.textContent=n+' of '+modelUrls.length+' flowers saved on this device.';
   });
   button.textContent='Check saved graphics';
  }catch{
   note.textContent=(job.signal.aborted?'Paused. ':'Could not finish. ')+count+' flowers checked and saved. You can keep playing.';
   button.textContent='Resume download';
  }finally{job=null;}
 };
}
