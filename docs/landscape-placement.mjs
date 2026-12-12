import {gardenRadius,entranceZ,moonPool} from './garden-layout.mjs';
import {landmarks,habitats} from './garden-exploration.mjs';
import {innerStoneObstacles,inGuardianApproach} from './garden-stones-layout.mjs';
import {onGardenPath} from './garden-routes.mjs';
export function canPlantLandscape(x,z){return !inGuardianApproach(x,z)&&Math.hypot(x,z)<gardenRadius-.8&&!onGardenPath(x,z,.65)&&Math.hypot(x-moonPool.x,z-moonPool.z)>4.3&&!landmarks.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.65)&&!innerStoneObstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.65)&&!habitats.some(h=>Math.hypot(x-h.x,z-h.z)<1.9)&&!(Math.abs(x)<5&&z>entranceZ-4);}
