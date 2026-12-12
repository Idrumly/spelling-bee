// Saved Ana clips only: keyboard presses never generate speech or alter pitch.
export function createHeroAlphabet({fetcher=fetch,makeAudio=src=>new Audio(src)}={}){
 let clips={},loaded=false,current=null,sequence=0;const players=new Map();
 const ready=fetcher('/api/azure-speech?alphabet=1',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(s=>{for(const c of s?.clips||[])if(c.url)clips[c.key]=c.url;loaded=true;}).catch(()=>{loaded=true;});
 function stop(){sequence++;current?.pause();current=null;}
 async function play(key){stop();const ticket=sequence;key=key===' '?'space':key==="'"||key==='’'?'apostrophe':key.toLowerCase();if(!loaded)await ready;if(ticket!==sequence)return 'stopped';const url=clips[key];if(!url)return 'unavailable';try{let player=players.get(key);if(!player){player=makeAudio(url);player.preload='none';player.playbackRate=1;player.preservesPitch=true;players.set(key,player);}current=player;player.currentTime=0;await player.play();return ticket===sequence?'played':'stopped';}catch{players.delete(key);return ticket===sequence?'unavailable':'stopped';}}
 return {play,stop,ready};
}
