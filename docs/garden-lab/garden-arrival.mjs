import {gardenScale} from './garden-layout.mjs';
export const ARRIVAL_SECONDS=8;
export function arrivalPose(seconds){const t=Math.min(1,Math.max(0,seconds/ARRIVAL_SECONDS)),u=t*t*(3-2*t);return {t,hero:{x:Math.sin(t*Math.PI)*.45,y:1.1+Math.sin(t*Math.PI)*.4,z:(35-17*u)*gardenScale},camera:{x:0,y:3.2-1*u,z:(40-17*u)*gardenScale},look:{x:0,y:3.1-.8*u,z:(28-10*u)*gardenScale}};}
export function shouldPlayArrival(raw,force=false){return force||(!raw?.arrivalSeen&&!(raw?.found?.length));}
