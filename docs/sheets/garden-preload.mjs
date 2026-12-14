// Warm the first garden's expensive assets without executing or rendering the garden.
export const gardenAssets=[
 'assets/entrance-arch/entrance-arch.glb?v=1',
 'assets/lumenfrond/lumenfrond.glb?v=1',
 'assets/good-bees/clover-v1.glb',
 'assets/good-bees/splling-v1.glb',
 'assets/weeds/puffroot.glb?v=1',
 'assets/weeds/squintleaf.glb?v=1',
 'assets/weeds/thistlewick.glb?v=1',
 'assets/sanctuary/weathered-stone.webp'
];
export function prepareGarden(video){
 if(navigator.connection?.saveData)return;
 let index=0,busy=false,stopped=false;
 async function next(){
  if(stopped||busy||video.paused||video.seeking||document.hidden||index===gardenAssets.length)return;
  let ahead=0;for(let i=0;i<video.buffered.length;i++)if(video.buffered.start(i)<=video.currentTime)ahead=Math.max(ahead,video.buffered.end(i)-video.currentTime);
  if(ahead<15)return; // Give the movie bandwidth first, including after seeking.
  busy=true;
  try{
   const url=new URL(gardenAssets[index],document.baseURI).href;
   const cache=await caches.open('spelling-bee-garden-start-v2');
   if(!await cache.match(url)){
    const response=await fetch(url,{priority:'low',signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw Error('Optional preload unavailable');
    await cache.put(url,response);
   }
   index++;
  }catch{index++;}finally{busy=false;}
 }
 video.addEventListener('timeupdate',next);
 window.addEventListener('pagehide',()=>{stopped=true;video.removeEventListener('timeupdate',next);},{once:true});
}
