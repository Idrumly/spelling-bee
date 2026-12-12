import {innerGateways} from './garden-stones-layout.mjs';
export const runeDefinitions=[
 {id:'human',name:'Human Recording',glyph:'human',text:'Our words and language come from a far away planet, called Earth. When you use this rune on the rune collector the Memory Seed will receive that ancient recording.'},
 {id:'sentence',name:'Sentence',glyph:'sentence',text:'With this rune you can hear the word being used in a sentence, a vital clue if you are dealing with a homonym, a word that is said the same way but spelled in a different way.'},
 {id:'definition',name:'Definition',glyph:'definition',text:'This rune gives context to the word. By knowing what the word means, you have an important clue as to what root, prefix or suffix might be being used.'},
 {id:'partOfSpeech',name:'Part of Speech',glyph:'partOfSpeech',text:'When you use this rune you will learn if the word is a noun, verb, adjective, adverb or something else. Clues here are often important for how the word is spelled.'},
 {id:'wordHistory',name:'History',glyph:'wordHistory',text:'A word’s rich history can help you figure out the spelling pattern. History can often help us understand why a word evolved to be spelled the way it is.'},
 {id:'learn',name:'Learn',glyph:'test',text:'Once a flower gives you all the clues it is time to reflect on the gift you have received. To make the memory seed one that you can carry, you must show you have mastered spelling the word. If you can spell the word three times in a row, the seed will be yours, and will live in your memory.'}
].map((r,i)=>({...r,x:innerGateways[Math.floor(i/2)].x+(i%2?3:-3),z:innerGateways[Math.floor(i/2)].z}));
export const runeIds=runeDefinitions.map(r=>r.id);
export const runeStages=['runes-next','rune-listen','rune-locked','runes-return','runes-report','runes-ready','runes-reminder','first-word-ready'];
export const inRuneSection=stage=>runeStages.includes(stage);
export const clueRunesReady=runes=>runeIds.slice(0,5).every(id=>runes?.includes(id));
export const allRunesReady=runes=>clueRunesReady(runes)&&runes.includes('learn');
export function cleanRunes(raw){const ids=runeIds.filter(id=>Array.isArray(raw)&&raw.includes(id));return ids.filter(id=>id!=='learn'||clueRunesReady(ids));}
export function restoreRunes(state,raw){if(!inRuneSection(state.stage))return state;const runes=cleanRunes(raw?.runes);let stage=state.stage;if(['rune-listen','rune-locked'].includes(stage))stage=allRunesReady(runes)?'runes-return':'runes-next';if(stage==='runes-next'&&allRunesReady(runes))stage='runes-return';if(['runes-return','runes-report','runes-ready','runes-reminder','first-word-ready'].includes(stage)&&!allRunesReady(runes))stage='runes-next';return {...state,stage,runes};}
export function startRune(state,id,player){const r=runeDefinitions.find(r=>r.id===id);if(!['runes-next','runes-return'].includes(state.stage)||!r||!player||Math.hypot(player.x-r.x,player.z-r.z)>5.2)return state;return {...state,activeRune:id,stage:id==='learn'&&!clueRunesReady(state.runes)?'rune-locked':'rune-listen'};}
export function finishRune(state){if(state.stage==='rune-locked')return {...state,stage:'runes-next',activeRune:null};if(state.stage!=='rune-listen'||!runeIds.includes(state.activeRune))return state;if(state.activeRune==='learn'&&!clueRunesReady(state.runes))return {...state,stage:'runes-next',activeRune:null};const runes=cleanRunes([...(state.runes||[]),state.activeRune]);return {...state,runes,activeRune:null,stage:allRunesReady(runes)?'runes-return':'runes-next'};}
export function nextRuneHint(state,player){return runeDefinitions.filter(r=>!state.runes?.includes(r.id)&&(r.id!=='learn'||clueRunesReady(state.runes))).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];}
export const runeScript=[...runeDefinitions.map(r=>({id:'rune-'+r.id,speaker:'flower',text:r.text,event:'restore-'+r.id,after:'rune-explanation-finished'})),
 {id:'rune-wait',speaker:'flower',text:'I am the Learn rune. I cannot be activated until the other five runes are restored. Listen to their wisdom, then come back to me.',event:'learn-locked',after:'return-to-exploration'},
 {id:'runes-report',speaker:'elder',text:'So how did you do, little bee?',after:'audio-ended'},
 {id:'runes-ready',speaker:'hero',text:'I have the seed collector. I’m ready to collect the seed.',after:'audio-ended'},
 {id:'runes-reminder',speaker:'elder',text:'Excellent. Remember, you need to hear the wisdom of the flower all the way through. Once all the runes have lit up, you will show you have mastered the word by spelling it three times. Then the flower will release the seed to you.',after:'first-word-practice'}
];
export const runeNext={'runes-report':'runes-ready','runes-ready':'runes-reminder','runes-reminder':'first-word-ready'};
