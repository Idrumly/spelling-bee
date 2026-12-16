// Public transport only. Bee access codes are supplied at runtime, never bundled.
export const GAME_ENDPOINT='https://planet-ten-pilot-794673031121.northamerica-northeast2.run.app/game';
export function createGameClient({token,fetcher=globalThis.fetch,endpoint=GAME_ENDPOINT,onHerald}){
 if(typeof token!=='string'||!token.trim())throw new Error('Enter your bee access code.');
 if(endpoint!==GAME_ENDPOINT)throw new Error('Unknown game save service.');
 async function request(route,data={},requestId,metrics){
  let response;
  const payload={token,route,data,...(requestId?{requestId}:{})};
  let body=JSON.stringify(payload);
  if(metrics&&body.length<249000){
   try{
    const extra=JSON.stringify({...payload,metrics});
    if(extra.length<250000&&(body.length>60000||new Blob([extra]).size<=60000))body=extra;
   }catch{}
  }
  const keepalive=(route==='aux'||route==='player-progress')&&data.action==='save'&&new Blob([body]).size<=60000;
  try{response=await fetcher(endpoint,{method:'POST',mode:'cors',credentials:'omit',redirect:'follow',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:AbortSignal.timeout(30000),body,keepalive});}
  catch{throw Object.assign(new Error('Google saves could not be reached. Your saved progress has not been replaced. Retry the same save when the connection returns.'),{status:503});}
  if(!response.ok)throw Object.assign(new Error('Google saves returned HTTP '+response.status+'.'),{status:response.status});
  let result;try{result=await response.json();}catch{throw Object.assign(new Error('Google returned a page instead of game data. Check the connection and web app deployment.'),{status:502});}
  if(result?.ok!==true)throw Object.assign(new Error(result?.error||'The game save was rejected.'),{status:result?.status||400});
  if(!result.data||typeof result.data!=='object')throw Object.assign(new Error('The game returned an incomplete response.'),{status:502});
  // Older WordBank rows and saved chapters still point at the original Pages site.
  if(result.herald)try{onHerald?.(result.herald)}catch{/* A bulletin never blocks a save. */}
  return relocateSavedPaths(result.data);
 }
 return {request};
}

function relocateSavedPaths(value) {
  const previous = '/planet-ten/spelling/';
  if (typeof value === 'string' && value.startsWith(previous)) return '/spelling-bee/' + value.slice(previous.length);
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = relocateSavedPaths(value[key]);
  }
  return value;
}
