// Follow a rectangular support, leaving room for the stem radius and worn edges.
export function vineSurface(angle,width,depth,clearance=.19){
 const sx=Math.sin(angle),sz=Math.cos(angle),tx=(width/2)/Math.max(1e-9,Math.abs(sx)),tz=(depth/2)/Math.max(1e-9,Math.abs(sz)),r=Math.min(tx,tz);
 const nx=tx<tz?Math.sign(sx):0,nz=tx<tz?0:Math.sign(sz);
 // Expand both coordinates: adjacent segments stay outside even as they round a corner.
 return {x:sx*r+Math.sign(sx)*clearance,z:sz*r+Math.sign(sz)*clearance,yaw:Math.atan2(nx,nz)};
}
