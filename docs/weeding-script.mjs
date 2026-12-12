// Shared by the action subtitles and the teacher's recording console.
export const weedRunSeconds=2;
export const weedCaption='[unknown flower language]';
export const weedingScript=[
 {id:'weed-first',speaker:'hero',text:'Find some other place to grow',event:'weed-pulled',after:'audio-ended'},
 {id:'weed-second',speaker:'hero',text:'Scooch along, Lumen Frond is on this patch.',event:'weed-pulled',after:'audio-ended'},
 {id:'weed-third',speaker:'hero',text:'Ah ha! You were a wee tricky one! Find your own spot now',event:'weed-pulled',after:'audio-ended'},
 {id:'weed-giggle',speaker:'weed',text:'Hee hee hee!',event:'weed-giggles',after:'audio-ended'}
];
