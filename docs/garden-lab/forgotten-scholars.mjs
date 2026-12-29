import * as T from 'three';

// A worn painted seal shared by the tapestry and the surviving frescoes.
function cloth(banner){
 const c=document.createElement('canvas');c.width=512;c.height=768;
 const g=c.getContext('2d');let seed=52;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 if(banner){g.fillStyle='#562735';g.fillRect(0,0,512,768)}
 g.strokeStyle=g.fillStyle=banner?'#dcaf62':'#643a24';g.lineWidth=9;
 g.strokeRect(22,18,468,700);g.lineWidth=3;g.strokeRect(36,32,440,670);
 g.translate(256,328);
 for(let i=0;i<6;i++){
  g.rotate(Math.PI/3);g.beginPath();g.moveTo(-108,-187);g.lineTo(108,-187);g.stroke();
  for(let k=-3;k<=3;k++){g.beginPath();g.arc(k*28,-173,4,0,7);g.fill()}
 }
 for(const side of [-1,1]){
  g.save();g.scale(side,1);g.lineWidth=6;
  for(let i=0;i<2;i++){
   g.beginPath();g.ellipse(77,i*60-34,63-i*17,26,i*.9-.5,0,7);g.stroke();
  }
  g.beginPath();g.moveTo(0,-59);g.quadraticCurveTo(26,-123,69,-109);g.stroke();
  g.beginPath();g.moveTo(0,271);g.quadraticCurveTo(61,211,158,233);g.lineTo(158,302);g.quadraticCurveTo(78,282,0,330);g.closePath();g.stroke();
  g.restore();
 }
 g.beginPath();g.ellipse(0,17,34,78,0,0,7);g.fill();g.beginPath();g.arc(0,-65,25,0,7);g.fill();
 g.resetTransform();g.globalCompositeOperation='destination-out';
 for(let i=0;i<21000;i++)g.fillRect(rand()*512,rand()*768,rand()*4,rand()*6);
 for(let x=0;x<512;x+=3){
  const y=740-55*Math.sin(x*.017)**6-45*rand();
  g.fillRect(x,y,3,768-y);
  if(banner)g.fillRect(x,0,1,768);
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}

export function scholarsDebris({m,add,block,leaf,column,brass,green}){
 const maps=[cloth(true),cloth(false)];
 const [banner,mural]=maps.map((map,i)=>new T.MeshStandardMaterial({map,transparent:true,opacity:i?.34:.92,depthWrite:false,roughness:1,side:T.DoubleSide}));
 const plane=new T.PlaneGeometry(1,1);
 let seed=94;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const slab=new T.BoxGeometry(1,1,1,4,1,4),p=slab.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),n=Math.cos(x*21+z*43);
  p.setXYZ(i,x*(.98+.02*n),p.getY(i)-.09*n,z*(.98+.02*n));
 }
 const crack=[],v=(x,z)=>new T.Vector3(x,.011,z);
 for(let row=0;row<20;row++)for(let col=0;col<10;col++){
  const x=(col-4.5)*1.27,z=-19.3+row*1.23;
  if(Math.abs(x)>5.4&&rand()<.42)continue;
  const tile=add(slab,rand()<.65?m.purple:m.gold,x,-.081-rand()*.027,z,1.25,.15,1.2);
  tile.rotation.y=rand()*.026;tile.rotation.z=(rand()-.5)*.023;
  if(rand()<.27){
   let a=v(x-.61,z);
   for(let k=0;k<7;k++){
    const b=v(x-.47+k*.14,z+rand()*.17-.085+k*.035);crack.push(a,b);a=b;
   }
  }
  if(Math.abs(x)>3&&rand()<.32)for(let j=0;j<6;j++){
   const weed=add(leaf,green,x+.63,-.05,z+rand()*.25);weed.scale.setScalar(.14+rand()*.42);weed.rotation.y=j;
  }
 }

 function pigment(color){return new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide})}
 const split=new T.LineSegments(new T.BufferGeometry().setFromPoints(crack),new T.LineBasicMaterial({color:'#271c18',transparent:true,opacity:.64}));
 const folds=new T.PlaneGeometry(2.8,4.2,32,8),fp=folds.attributes.position;
 for(let i=0;i<fp.count;i++){
  const x=fp.getX(i);fp.setZ(i,.068*Math.cos(x*13));fp.setY(i,fp.getY(i)+.12*x*x);
 }
 add(folds,banner,-4.46,3.38,-19.37);block(brass,-4.46,5.8,-19.36,3.17,.08,.08);
 const drips= pigment('#594132');drips.transparent=true;drips.opacity=.21;drips.depthWrite=false;
 for(const side of [-1,1]){
  for(const z of [-15,-9,-3]){
   if(side>0&&z===-9)continue;
   add(plane,mural,side*6.225,3.77,z,2.9,3.8,1).rotation.y=-side*Math.PI/2;
   for(let j=0;j<24;j++){
    const h=.4+rand()**3*3.6;
    add(plane,drips,side*6.23,5.87-h/2,z+rand()*2.8-1.4,.025+rand()*.13,h,1).rotation.y=-side*Math.PI/2;
   }
  }
 }
 // A split bench, fallen books, and an ink stain spreading under the pot.
 for(const z of [-8.8,-10.2]){
  block(m.wood,-5.16,.46,z,.88,.14,1.38).rotation.x=z===-8.8?.18:-.18;
  for(const x of [-5.43,-4.9])block(m.wood,x,.29,z+(z===-8.8?-.58:.58),.1,.58,.12);
 }
 const paper=pigment('#c2a476'),leather=pigment('#552b23'),ink=pigment('#1b1622');
 for(let i=0;i<4;i++){
  const x=-4.75+rand(),z=-7-i*.68;
  for(let j=-1;j<=1;j++)block(j?leather:paper,x,.07+j*.053,z,j?.63:.58,j?.018:.086,.45).rotation.y=i*1.68;
 }
 add(column,ink,-5.08,1.44,-4.17,.13,.12,.27).rotation.z=1.46;
 add(column,ink,-4.91,1.434,-4.12,.21,.21,.009).scale.z=.134;
 return {split,dispose(){maps.forEach(t=>t.dispose());split.geometry.dispose();split.material.dispose()}};
}
