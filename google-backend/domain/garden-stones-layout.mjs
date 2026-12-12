import {gardenPoint,hengeRadius} from './garden-layout.mjs';
// Shared by navigation and scenery so the visible supports are solid.
export const innerGateways=[{x:7,z:-2,tint:'#a2d9bc'},{x:-11,z:-13,tint:'#c3b0e6'},{x:-24,z:5,tint:'#83d9dc'}].map(gardenPoint);
export const innerStoneObstacles=innerGateways.flatMap(g=>[-1,1].map(side=>({x:g.x+side*3,z:g.z,r:.95})));
export const standingStones=Array.from({length:25},(_,n)=>{const i=n+2,a=i*Math.PI*2/28;return {x:Math.sin(a)*hengeRadius,z:Math.cos(a)*hengeRadius,angle:a+Math.PI,height:7.1+.45*Math.sin(i*2.1),width:2.15+.2*Math.sin(i*1.7)};});

// Leave space to approach and read either face of a guardian stone.
export const inGuardianApproach=(x,z)=>innerStoneObstacles.some(s=>Math.abs(x-s.x)<1.6&&Math.abs(z-s.z)<5);
