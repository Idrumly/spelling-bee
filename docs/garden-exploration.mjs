import {gardenScale,gardenRadius,entranceZ,gardenPoint} from './garden-layout.mjs';
import {innerStoneObstacles} from './garden-stones-layout.mjs';
// Navigation and discovery rules are independent of WebGL and the spelling economy.
export const habitats=[
 {x:-11,z:-24,name:'Lumen’s far glade'}, {x:15,z:12,name:'Amber thicket'},
 {x:-20,z:7,name:'Whispering reeds'}, {x:20,z:-5,name:'Ember terrace'},
 {x:-11,z:-9,name:'Moon pool'}, {x:7,z:0,name:'Chiming arch'},
 {x:-22,z:-15,name:'Starwatch rise'}, {x:8,z:-23,name:'Sunstone hollow'},
 {x:-3,z:-25,name:'Ghostwood sanctuary'}, {x:23,z:-18,name:'Spiral overlook'}
].map(gardenPoint);
export const landmarks=[{x:-10,z:-3,r:3.1,h:3.8},{x:12,z:7,r:2.3,h:3.5},{x:-17,z:-12,r:2.5,h:3.9},{x:14,z:-14,r:3.2,h:4.6},{x:0,z:-16,r:2.2,h:3.6},{x:-18,z:17,r:2.2,h:3.4}].map(gardenPoint);
export const entranceObstacles=[{x:-3.85,z:entranceZ,r:1.2},{x:3.85,z:entranceZ,r:1.2}];
export const spawn={...gardenPoint({x:0,z:23}),yaw:0,pitch:0};
export function heightAt(x,z){x/=gardenScale;z/=gardenScale;return .8*Math.sin(x*.11)*Math.cos(z*.09)+2.5*Math.exp(-((x-20)**2+(z+12)**2)/100)+1.8*Math.exp(-((x+23)**2+(z+16)**2)/95);}
// Two feet straddle the straight stretch of the Moonbloom circuit.
export const wardenSite={x:-10,z:-33.6,yaw:Math.atan2(-13,5)};
const wardenFeet=[-3.53,3.53].map(d=>({
 x:wardenSite.x+d*Math.cos(wardenSite.yaw),z:wardenSite.z-d*Math.sin(wardenSite.yaw),r:1.62
}));
export const willowSite={x:-7.9,z:-13.55,r:1.39};
export const emberSite={x:23,z:-1.3,r:1.74,yaw:-1.05};
export const navigationObstacles=[emberSite,willowSite,...wardenFeet,...landmarks,...entranceObstacles,...innerStoneObstacles];
export const navigable=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x,z)<=gardenRadius&&!navigationObstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.5);
export function safePosition(p){
 if(!p||![p.x,p.z,p.yaw].every(Number.isFinite)||Math.hypot(p.x,p.z)>gardenRadius+8)return {...spawn};
 const position={x:p.x,z:p.z,yaw:p.yaw,pitch:Number.isFinite(p.pitch)?Math.max(-.7,Math.min(.7,p.pitch)):0};
 if(navigable(p.x,p.z))return position;
 // Recover old saves just outside the boundary or inside newly solid scenery.
 for(let radius=.25;radius<=8;radius+=.25)for(let i=0;i<48;i++){const a=i*Math.PI/24,x=p.x+Math.sin(a)*radius,z=p.z+Math.cos(a)*radius;if(navigable(x,z))return {...position,x,z};}
 return {...spawn};
}
export function restoreExploration(raw){const p=raw?.position;return {arrivalSeen:raw?.arrivalSeen===true,elderCalled:raw?.elderCalled===true,found:[...new Set((Array.isArray(raw?.found)?raw.found:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<10))],wildlife:[...new Set((Array.isArray(raw?.wildlife)?raw.wildlife:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<4))],position:safePosition(p)};}
export function nearestUnfound(position,found,count=10){let best=-1,distance=Infinity;habitats.slice(0,count).forEach((h,i)=>{const d=Math.hypot(h.x-position.x,h.z-position.z);if(!found.includes(i)&&d<distance){best=i;distance=d;}});return best;}
export function bearing(from,to){return Math.atan2(to.x-from.x,from.z-to.z);}
export function moveThroughGarden(position,forward,side,dt,allowed=()=>true){const speed=5*Math.min(.05,Math.max(0,dt)),length=Math.max(1,Math.hypot(forward,side)),dx=(Math.sin(position.yaw)*forward+Math.cos(position.yaw)*side)*speed/length,dz=(-Math.cos(position.yaw)*forward+Math.sin(position.yaw)*side)*speed/length;
 const valid=(x,z)=>navigable(x,z)&&allowed(x,z);
 let {x,z}=position;if(valid(x+dx,z))x+=dx;if(valid(x,z+dz))z+=dz;return {...position,x,z};}
