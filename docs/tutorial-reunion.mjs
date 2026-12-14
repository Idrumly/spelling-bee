import {gardenPoint} from './garden-layout.mjs';
import {habitats,safePosition} from './garden-exploration.mjs';
// Stay beside the stalk so Clover can be seen and selected independently.
export const cloverByLumen={x:habitats[0].x+2.3,z:habitats[0].z+.6};
export const cloverRest=gardenPoint({x:-16,z:-5});
export const reunionScript=[
 {id:'reunion-report',speaker:'hero',text:'Elder Clover, the craziest things just happened! Lumen Frond talked to me!'},
 {id:'reunion-proud',speaker:'elder',text:'Ha ha ha, slow down you bee. I am so impressed. I knew you could do it. Only the most caring and kind bees are given the honor of having the flowers speak their wisdom.'},
 {id:'reunion-wonder',speaker:'hero',text:'The flowers in the garden... They are going to talk to... me? I am so honoured!'},
 {id:'reunion-trust',speaker:'elder',text:'When the flowers feel your humility, compassion, and courage, they will share their knowledge. You are the first of your generation to earn this privilege. I am so very proud of you. Here, take me back with you to Lumen Frond.'},
 {id:'reunion-flower',speaker:'flower',text:'Spell the word hive.'},
 {id:'reunion-heard',speaker:'hero',text:'She’s asking me to spell a word! Did you hear it?'},
 {id:'reunion-memory',speaker:'elder',text:'Sadly, little bee, I no longer can hear the flowers. I am too old. But they spoke to me once, when I was a young bee, and they taught me to spell. And now, the flowers are ready to trust you and teach you to spell! I am delighted!'},
 {id:'reunion-how',speaker:'hero',text:'Ok, so how do I do it?'},
 {id:'reunion-collector',speaker:'elder',text:'Well, to do that we need to get my old Seed Collector. It is back in my shed just outside of the entry arch.'},
 {id:'reunion-yes',speaker:'hero',text:'Ok, I can do that!'},
 {id:'reunion-batteries',speaker:'elder',text:'And you will need to get the Batteries. Make sure they are Double Bee sized.'},
 {id:'reunion-jiffy',speaker:'hero',text:'I will be back in a jiffy!'}
].map(line=>({...line,event:line.id,after:line.id==='reunion-trust'?'player-leads-clover':'audio-ended'}));
export const reunionNext={
 'reunion-report':'reunion-proud','reunion-proud':'reunion-wonder','reunion-wonder':'reunion-trust','reunion-trust':'lead-clover',
 'reunion-flower':'reunion-heard','reunion-heard':'reunion-memory','reunion-memory':'reunion-how','reunion-how':'reunion-collector','reunion-collector':'reunion-yes','reunion-yes':'reunion-batteries','reunion-batteries':'reunion-jiffy','reunion-jiffy':'shed-next'
};
export const reunionStages=['find-clover',...reunionScript.slice(0,4).map(l=>l.id),'lead-clover',...reunionScript.slice(4).map(l=>l.id),'shed-next'];
export function cloverPhase(stage){if(['affection','flower','startled','flower-repeat','surprise','find-clover',...reunionScript.slice(0,4).map(l=>l.id)].includes(stage))return 'away';if(stage==='lead-clover')return 'follow';if([...reunionScript.slice(4).map(l=>l.id),'shed-next'].includes(stage))return 'home';return 'hidden';}
export function canMeetClover(stage,player,elder){return stage==='find-clover'&&!!elder&&Math.hypot(player.x-elder.x,player.z-elder.z)<5;}
export function backAtLumen(stage,player,elder){const h=habitats[0];return stage==='lead-clover'&&!!elder&&Math.hypot(player.x-h.x,player.z-h.z)<6&&Math.hypot(elder.x-h.x,elder.z-h.z)<8;}
export function openingPosition(state){if(state.position)return safePosition(state.position);if(reunionScript.slice(0,4).some(l=>l.id===state.stage))return {...cloverRest,z:cloverRest.z+4,yaw:0,pitch:-.1};return {x:habitats[0].x,z:habitats[0].z+6,yaw:0,pitch:-.25};}
// Follow the bee's actual route. A faster walking pace closes gaps without teleporting.
export function createCloverEscort(start){let position={x:start.x,z:start.z},trail=[];return {step(player,dt){const last=trail.at(-1)||position;if(Math.hypot(player.x-last.x,player.z-last.z)>.65)trail.push({x:player.x,z:player.z});if(Math.hypot(player.x-position.x,player.z-position.z)<2.2){trail=[];return {...position};}let budget=6.2*Math.min(.05,Math.max(0,dt));while(trail.length&&budget>0){const p=trail[0],dx=p.x-position.x,dz=p.z-position.z,d=Math.hypot(dx,dz),step=Math.min(d,budget);if(d){position.x+=dx/d*step;position.z+=dz/d*step;}budget-=step;if(d<=step)trail.shift();else break;}return {...position};}};}
