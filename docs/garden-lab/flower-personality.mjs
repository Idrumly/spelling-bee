// Small, rooted poses layered over existing botanical morphs. No new meshes or textures.
export const personalities = [
 {name:'gentle',tempo:.72,sway:.012,tilt:.008},
 {name:'curious',tempo:1.05,sway:.018,tilt:.024},
 {name:'graceful',tempo:.58,sway:.023,tilt:.012},
 {name:'confident',tempo:.85,sway:.009,tilt:.01},
 {name:'sleepy',tempo:.42,sway:.014,tilt:.018},
 {name:'musical',tempo:1.22,sway:.019,tilt:.014},
 {name:'thoughtful',tempo:.65,sway:.012,tilt:.022},
 {name:'buoyant',tempo:.92,sway:.024,tilt:.012},
 {name:'serene',tempo:.38,sway:.017,tilt:.009},
 {name:'sprightly',tempo:1.35,sway:.022,tilt:.02},
 {name:'whispering',tempo:.49,sway:.017,tilt:.01},
 {name:'inquisitive',tempo:.81,sway:.013,tilt:.026},
 {name:'warmhearted',tempo:.43,sway:.006,tilt:.009},
 {name:'radiant',tempo:.76,sway:.018,tilt:.013},
 {name:'bubbly',tempo:1.17,sway:.02,tilt:.019},
 {name:'starry',tempo:.88,sway:.021,tilt:.015},
 {name:'steadfast',tempo:.53,sway:.008,tilt:.012},
 {name:'welcoming',tempo:.67,sway:.015,tilt:.023},
 {name:'spirited',tempo:1.09,sway:.016,tilt:.017},
 {name:'dreamy',tempo:.46,sway:.025,tilt:.011},
 {name:'tender',tempo:.56,sway:.022,tilt:.016},
 {name:'sparkling',tempo:1.13,sway:.018,tilt:.021},
 {name:'cheeky',tempo:.97,sway:.017,tilt:.027},
 {name:'regal',tempo:.44,sway:.009,tilt:.014},
 {name:'flamboyant',tempo:.83,sway:.026,tilt:.018},
 {name:'delicate',tempo:.51,sway:.019,tilt:.013},
 {name:'bold',tempo:1.02,sway:.012,tilt:.019},
 {name:'mischievous',tempo:.79,sway:.018,tilt:.025},
 {name:'reserved',tempo:.47,sway:.011,tilt:.017},
 {name:'sunny',tempo:1.19,sway:.023,tilt:.022},
 {name:'alert',tempo:1.28,sway:.021,tilt:.029},
 {name:'dreamy',tempo:.54,sway:.026,tilt:.016}
];
export const reactionDuration={greet:1.5,clue:1.25,correct:1.6,encourage:1.8,seed:2.4};
export function flowerPose(species,time,{motion=true,engaged=false,speaking=false,reaction='',age=0}={}){
 if(!motion)return {x:0,z:0};
 const p=personalities[species%personalities.length]||personalities[0],phase=species*1.73,t=time*p.tempo;
 const envelope=reactionDuration[reaction]&&age>=0&&age<reactionDuration[reaction]?Math.sin(Math.PI*age/reactionDuration[reaction])**2:0;
 let x=engaged?.018:0,z=Math.sin(t+phase)*p.sway*(engaged?.45:1);
 if(speaking){x+=.014*(.5+.5*Math.sin(t*3.2));z+=Math.sin(t*1.4+phase)*p.tilt*.4;}
 if(reaction==='greet') {x+=envelope*.045;z+=envelope*p.tilt;}
 if(reaction==='clue')x+=envelope*.035;
 if(reaction==='correct'){x+=envelope*.035*Math.sin(age*7);z+=envelope*p.tilt;}
 if(reaction==='encourage'){x+=envelope*.025;z-=envelope*.025;}
 if(reaction==='seed')x+=envelope*.065;
 return {x,z};
}
export function addFlowerPersonality(model,species){
 const update=model.update.bind(model);let clock=0,last=null,reaction='',started=0;
 model.react=kind=>{if(reactionDuration[kind]){reaction=kind;started=clock;}};
 model.update=(time,options={})=>{
  const dt=last===null?0:Math.max(0,Math.min(.06,time-last));last=time;
  if(options.motion!==false)clock+=dt;
  update(time,options);
  if(options.motion===false)reaction='';
  const pose=flowerPose(species,clock,{...options,speaking:options.speaking||Boolean(options.active),reaction,age:clock-started});
  model.body.rotation.x=pose.x;model.body.rotation.z=pose.z;
 };
 return model;
}
