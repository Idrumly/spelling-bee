// Published cue IDs, not subtitle equality, connect recordings to scene actions.
export const openingCueMap={arrival:'arrival',welcome:'welcome',water:'why-spelling',permission:'patience',watering:'garden-joy',patience:'greet-lumenfrond',affection:'first-challenge',flower:'surprise',startled:'repeat-challenge','flower-repeat':'call-clover',surprise:'discovery'};
export function revisedOpening(rows){return rows.some(r=>r.id==='surprise'&&r.speaker==='flower')&&rows.some(r=>r.id==='first-challenge'&&r.speaker==='hero');}
export function openingCue(stage,rows){
 const ids=revisedOpening(rows)?openingCueMap:{arrival:'arrival',welcome:'welcome',watering:'why-spelling',patience:'patience',affection:'greet-lumenfrond',flower:'first-challenge',startled:'surprise','flower-repeat':'repeat-challenge',surprise:'call-clover'};
 return rows.find(r=>r.id===ids[stage]);
}
export const speakerNames={hero:'Sp’lling',elder:'Elder Clover',flower:'Lumen Frond'};
export async function loadSceneAudio(scene,fetcher=fetch){
 const response=await fetcher('/api/tutorial-audio?scene='+encodeURIComponent(scene),{cache:'no-store',signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('Could not load '+scene+' recordings. Reload to retry.');
 const data=await response.json();if(!Array.isArray(data.rows))throw Error('Missing '+scene+' dialogue.');return data.rows;
}
