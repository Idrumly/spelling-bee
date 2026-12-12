export async function hallJourney(bee,action='inspect'){
 const response=await fetch('/api/hall-entrance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bee,action}),signal:AbortSignal.timeout(90000),cache:'no-store'});
 const data=await response.json();if(!response.ok)throw new Error(data.error||'Clover could not check your saved seeds. Try again.');return data;
}
export const honeyHexes=n=>(n/2).toLocaleString('en-CA',{maximumFractionDigits:1});
export function nextSeedIndex(round,collection,position,habitats){
 let best=-1,distance=Infinity;
 round.forEach((w,i)=>{if(collection[w]||!habitats[i])return;const d=Math.hypot(habitats[i].x-position.x,habitats[i].z-position.z);if(d<distance){distance=d;best=i;}});
 return best;
}
