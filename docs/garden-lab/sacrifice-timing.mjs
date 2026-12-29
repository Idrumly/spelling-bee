import {MathUtils} from 'three';

// Seconds from the final turn. The Hall camera begins its existing sweep after the breach.
export const snap=8.6, fracture=14.8, firstLight=fracture+4.2;
export const tendril=3, flood=4.45, doorLight=firstLight+1.5;
export const breach=doorLight+tendril+flood+3.05, finish=breach+22;
export const pulses=[breach-2.62,breach-1.35,breach-.03];
const ease=MathUtils.smoothstep;
export function drive(seconds){
 const t=Math.min(seconds,fracture);
 let angle=0,load=0;
 // Each failed advance kicks backwards against the brake.
 for(const [at,length,travel] of [[.3,1.28,.42],[2.15,.75,.65],[3.65,1.14,1.1],[5.24,.56,.62],[6.12,.39,.76]]){
  const u=(t-at)/length;
  angle+=travel*(ease(u,0,1)-.18*ease(u,1,1.24));
  load+=ease(u,0,.48)*(1-ease(u,.87,1.31));
 }
 const strain=ease(t,6.45,8.24)*(1-ease(t,snap,snap+.2));
 const free=Math.max(0,t-snap),speed=free/(fracture-snap);
 const shudder=(.024*load+.105*strain)*Math.sin(39*t)+.012*strain*Math.sin(73*t);
 angle+=shudder+.25*ease(free,0,.13)+.58*free+.33*free**2+.055*free**3;
 return {angle,load,strain,speed,shudder};
}
