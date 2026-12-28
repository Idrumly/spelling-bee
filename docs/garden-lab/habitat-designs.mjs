import {habitats} from './garden-exploration.mjs';
import {onGardenPath} from './garden-routes.mjs';
export const habitatDesigns=[
 {motif:'fern',color:'#80bca5',glow:'#e5b8db',detail:'Soft ferns and pearl-pink blossoms'},
 {motif:'lantern',color:'#827d54',glow:'#ffc875',detail:'Amber lantern pods in a sheltered thicket'},
 {motif:'reed',color:'#73b9c2',glow:'#d7f2ec',detail:'Tall silver reeds with feathery seed heads'},
 {motif:'terrace',color:'#9c687c',glow:'#f3a879',detail:'Layered purple stone and warm coral blooms'},
 {motif:'pool',color:'#568f9c',glow:'#a6e7e5',detail:'Moonlit lily bowls beside the water'},
 {motif:'chime',color:'#528d7c',glow:'#a5efd0',detail:'Hanging jade bells on curling stems'},
 {motif:'orbit',color:'#7b76ac',glow:'#c2b9ff',detail:'Star-shaped flowers and orbiting seed hoops'},
 {motif:'sail',color:'#a29466',glow:'#ffe0a0',detail:'Translucent golden fans in a sunstone hollow'},
 {motif:'ghost',color:'#9598b8',glow:'#c5dcff',detail:'Pale curled branches and blue-white lanterns'},
 {motif:'spiral',color:'#90759c',glow:'#e6b1e7',detail:'Coiled violet fronds on the overlook'}
];
export function inHabitat(x,z){return habitats.some(h=>Math.hypot(x-h.x,z-h.z)<4.3);}
export function nurseryPositions(index){const h=habitats[index],result=[];for(let i=0;i<32&&result.length<3;i++){const a=i*2.4+index,r=2.1+(i%3)*.45,x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;if(!onGardenPath(x,z,.7))result.push({x,z});}return result;}
