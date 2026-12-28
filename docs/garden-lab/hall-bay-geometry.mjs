import * as T from 'three';
export function createBay(m,{panelOnly=false}={}){const root=new T.Group(),box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,24),hex=new T.CylinderGeometry(1,1,1,6),plane=new T.PlaneGeometry(1,1);
 function add(g,mat,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);root.add(o);return o;}
 const block=(mat,x,y,z,w,h,d)=>add(box,mat,x,y,z,w,h,d);
 if(!panelOnly){
 block(m.stone,0,-.2,1,8,.3,10);
 // One tile geometry with texture tesserae; actual silhouette only at each large hex edge.
 const floorHex=new T.CylinderGeometry(.71,.71,.045,6);floorHex.rotateY(Math.PI/6);
 // Rotate the top UVs with the hexagon: the painted gold border must follow its physical edges.
 const positions=floorHex.attributes.position,normals=floorHex.attributes.normal,uv=floorHex.attributes.uv;
 for(let i=0;i<positions.count;i++)if(Math.abs(normals.getY(i))>.9)uv.setXY(i,.5+positions.getX(i)/1.42,.5+positions.getZ(i)/1.42);
 const rowStep=Math.sqrt(3)*.71;
 for(let col=-3;col<=3;col++)for(let row=-3;row<=4;row++){const x=col*1.065,z=row*rowStep+(Math.abs(col)%2)*rowStep/2;if(z>5.8)continue;const o=add(floorHex,(col+row)%4===0?m.ivory:m.tile,x,0,z);o.rotation.y=((col+row)%3)*Math.PI*2/3;}
 }
 // Opaque wax fills the arched recess; no outside sightline through the Hall.
 const wall=new T.Shape();wall.moveTo(-4,0);wall.lineTo(4,0);wall.lineTo(4,8.7);wall.lineTo(-4,8.7);wall.closePath();const opening=new T.Path();opening.moveTo(-2.45,1.1);opening.lineTo(-2.45,5.3);for(let i=0;i<=32;i++){const a=Math.PI-i/32*Math.PI;opening.lineTo(Math.cos(a)*2.45,5.3+Math.sin(a)*2.45);}opening.lineTo(2.45,1.1);opening.closePath();wall.holes.push(opening);add(new T.ExtrudeGeometry(wall,{depth:.65,bevelEnabled:false}),m.stone,0,0,-3.5);
 const arch=new T.Shape();for(let i=0;i<=32;i++){const a=i/32*Math.PI;if(i===0)arch.moveTo(Math.cos(a)*2.9,5.3+Math.sin(a)*2.9);else arch.lineTo(Math.cos(a)*2.9,5.3+Math.sin(a)*2.9);}for(let i=32;i>=0;i--){const a=i/32*Math.PI;arch.lineTo(Math.cos(a)*2.45,5.3+Math.sin(a)*2.45);}arch.closePath();const ag=new T.ExtrudeGeometry(arch,{depth:.7,bevelEnabled:false});add(ag,m.stone,0,0,-2.95);
 add(box,m.stone,0,4.4,-3.62,5.8,8,.14);
 add(new T.PlaneGeometry(5.5,7.8),m.wax,0,4.4,-3.1);
 const cell=new T.Shape();for(let i=0;i<=6;i++){const a=i*Math.PI/3;if(i===0)cell.moveTo(Math.cos(a)*.47,Math.sin(a)*.47);else cell.lineTo(Math.cos(a)*.47,Math.sin(a)*.47);}const hole=new T.Path();for(let i=0;i<=6;i++){const a=-i*Math.PI/3;if(i===0)hole.moveTo(Math.cos(a)*.425,Math.sin(a)*.425);else hole.lineTo(Math.cos(a)*.425,Math.sin(a)*.425);}cell.holes.push(hole);const cg=new T.ExtrudeGeometry(cell,{depth:.05,bevelEnabled:false});

 for(let c=-3;c<=3;c++)for(let r=0;r<9;r++){const x=c*.705,y=1.5+r*.814+(Math.abs(c)%2)*.407;if(y>5.3&&Math.hypot(x,y-5.3)>2.4)continue;add(cg,m.gold,x,y,-3.0);}

 // Shared rounded mouldings and Ionic scrolls catch highlights without live reflections.
 const ring=new T.TorusGeometry(.56,.055,8,32);
 const scrollFace=new T.SphereGeometry(1,24,12);
 const scrollPoints=[];
 for(let i=0;i<=72;i++){
  const t=i/72,a=t*Math.PI*3.5,r=.35*(1-t)+.025;
  scrollPoints.push(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,.035*t));
 }
 const scroll=new T.TubeGeometry(new T.CatmullRomCurve3(scrollPoints),72,.036,6,false);
 for(const x of [-3.6,3.6]){
  block(m.stone,x,.18,-2.25,1.45,.3,1.45);block(m.gold,x,.4,-2.25,1.25,.12,1.25);add(cylinder,m.stone,x,.65,-2.25,.62,.4,.62);
  add(cylinder,m.purple,x,4.05,-2.25,.49,6.3,.49);
  for(const y of [1,6.9,7.25])add(cylinder,m.gold,x,y,-2.25,.57,.14,.57);
  add(cylinder,m.gold,x,7.42,-2.25,.66,.38,.66);
  for(const y of [1.04,6.96,7.22]){const rim=add(ring,m.gold,x,y,-2.25);rim.rotation.x=Math.PI/2;}
  block(m.gold,x,7.76,-2.25,1.65,.16,1.45);
  block(m.gold,x,7.87,-2.25,1.78,.08,1.55);
  for(const side of [-1,1]){
   add(scrollFace,m.gold,x+side*.53,7.43,-1.64,.43,.43,.17);
   const curl=add(scroll,m.gold,x+side*.53,7.43,-1.46);curl.scale.x=side;
  }
  const sh=add(plane,new T.MeshBasicMaterial({map:m.shadow,transparent:true,depthWrite:false}),x,.035,-2.25,3,3,1);sh.rotation.x=-Math.PI/2;
 }
 block(m.stone,0,8.05,-2.25,8,.35,1.6);block(m.gold,0,8.3,-1.42,8,.14,.08);
 if(!panelOnly){
 // Ceiling repeats one coffer and one textured gold border.
 for(let x=-3;x<=3;x+=2)for(let z=-1;z<=5;z+=2){block(m.purple,x,8.65,z,1.9,.16,1.9);for(const d of [-.93,.93]){block(m.stone,x+d,8.5,z,.14,.3,2);block(m.stone,x,8.5,z+d,2,.3,.14);block(m.gold,x+d*.86,8.38,z,.04,.025,1.6);block(m.gold,x,8.38,z+d*.86,1.6,.025,.04);}add(hex,m.gold,x,8.53,z,.3,.035,.3);}
 // Light is authored onto inexpensive floor quads, not live volumetric fog.

 }
 return root;
}
// Flatten transforms and batch identical meshes across all repeated bays.
export function instanceBays(source,count){const group=new T.Group(),buckets=new Map(),matrix=new T.Matrix4(),translation=new T.Matrix4();source.updateMatrixWorld(true);for(let n=0;n<count;n++){translation.makeTranslation((n-(count-1)/2)*8,0,0);source.traverse(o=>{if(!o.isMesh)return;const key=o.geometry.uuid+':'+o.material.uuid;let b=buckets.get(key);if(!b)buckets.set(key,b={geo:o.geometry,mat:o.material,items:[]});matrix.multiplyMatrices(translation,o.matrixWorld);b.items.push(matrix.clone());});}for(const b of buckets.values()){const mesh=new T.InstancedMesh(b.geo,b.mat,b.items.length);b.items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();group.add(mesh);}return group;}
