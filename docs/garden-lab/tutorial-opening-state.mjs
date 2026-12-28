import {firstWordStages,inFirstWord,restoreFirstWord} from './tutorial-first-word-state.mjs';
import {runeStages,restoreRunes} from './tutorial-runes.mjs';
import {collectorStages} from './tutorial-collector.mjs';
import {reunionStages} from './tutorial-reunion.mjs';
import {safePosition} from './garden-exploration.mjs';
export const stages=['arrival','find','call','welcome','weeds','water','permission','watering','patience','affection','flower','startled','flower-repeat','surprise',...reunionStages,...collectorStages,...runeStages,...firstWordStages];
export function restoreOpening(raw){return restoreFirstWordOpening(restoreRunes({stage:raw?.stage==='done'?'find-clover':stages.includes(raw?.stage)?raw.stage:'arrival',weeds:[...new Set((Array.isArray(raw?.weeds)?raw.weeds:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<3))],...(raw?.position?{position:safePosition(raw.position)}:{})},raw),raw);}
export function pullWeed(state,id){if(state.stage!=='weeds'||!Number.isInteger(id)||id<0||id>2||state.weeds.includes(id))return state;const weeds=[...state.weeds,id];return {...state,weeds,stage:weeds.length===3?'water':'weeds'};}
export const dialogue={
arrival:['Sp’lling','Hello garden. Hello flowers! I am here for garden tending time!'],
call:['Sp’lling',"Now where did Elder Clover go? Elder Clover. It’s me, Sp’lling Bee! Are you here?"],
welcome:['Elder Clover',"Oh, hello, young Spelling Bee. You’re back! It is garden tending time. In fact, Lumen Frond is in need of some tending right now!"],
water:['Sp’lling',"Now let’s get you some water. But while I water the flower, can I ask you a question, Elder Clover?"],
watering:['Sp’lling',"When I first started tending flowers, you said it was the very bestest way to improve my spelling skills so I could be a spelling champion. But none of this has been helping. Oh, not that I mind. I love working here in the garden with you!"],
patience:['Elder Clover',"Patience young bee, patience! I think very soon, maybe even this very day, you might begin to be a better speller! Now, I am off to work in another part of the garden. I will speak to you later."],
affection:['Sp’lling',"It seems more likely that I will be a champion gardener! Oh Lumen Frond, you look so beautiful today. Would you like some more water? The Planet Ten toaster strudels have made some lovely fertilizer for you."],
flower:['Lumen Frond','Spell the word hive.'],
surprise:['Sp’lling','What? Who said that? Lumen Frond… you can talk?']
};

function restoreFirstWordOpening(state,raw){return inFirstWord(state.stage)?{...state,runes:['human','sentence','definition','partOfSpeech','wordHistory','learn'],firstWord:restoreFirstWord(raw?.firstWord)}:state;}
