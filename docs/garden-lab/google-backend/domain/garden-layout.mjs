// Expand the ground plan, not the size of flowers, characters or interaction reach.
export const gardenScale=1.33;
export const gardenRadius=31.5*gardenScale;
export const hengeRadius=34*gardenScale;
export const entranceZ=29*gardenScale;
export const gardenPoint=p=>({...p,x:p.x*gardenScale,z:p.z*gardenScale});
export const moonPool=gardenPoint({x:-8,z:-8});
