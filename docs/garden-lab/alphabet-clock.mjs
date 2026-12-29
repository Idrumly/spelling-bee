import * as T from 'three';


const tau=2*Math.PI;
// One inscription per physical socket. There is no alphabet or translation key.
const inscriptions=[
 'M0 -29 L21 -10 0 7 -21 -10 Z M0 7 V27 M-13 13 L0 25 13 13',
 'M-23 19 Q-24 -17 0 -26 Q24 -17 23 19 M-11 3 L0 22 11 3 M0 -25 V-11',
 'M-19 -23 L0 -10 19 -23 M0 -10 V8 L-14 21 0 29 14 21 0 8 M-20 -7 V6',
 'M-24 0 Q0 -34 24 0 Q0 34 -24 0 Z M0 -27 V-10 L8 0 0 10 -8 0 0 -10 M0 17 V28',
 'M-21 -18 L-8 -27 5 -18 V6 L18 15 5 26 -8 15 M-21 -18 V3 L-9 -5 M18 -9 V5',
 'M0 -29 V28 M-25 -15 Q0 -15 0 10 Q0 -15 25 -15 M-17 6 L0 18 17 6',
 'M-21 -11 L0 -27 21 -11 V12 L0 27 -21 12 Z M-21 -11 L0 4 10 -4 M0 4 V26',
 'M-20 -25 V-9 Q-20 8 0 8 Q20 8 20 -9 V-25 M0 -18 V27 M-11 19 L0 27 11 19',
 'M-25 1 L-10 -19 5 1 -10 21 Z M-10 1 H10 L22 -16 M10 1 L22 18',
 'M0 -28 L18 -9 0 10 -18 -9 Z M-25 6 Q0 39 25 6 M0 10 V28',
 'M-22 -17 Q0 -2 22 -17 M0 -28 V-9 L-17 12 0 25 17 12 0 -9 M0 7 V12',
 'M-24 -5 L-7 -21 7 -5 -7 11 Z M7 -5 L21 9 7 24 M-7 11 V27 M21 -21 V-12',
 'M-22 20 L0 -26 22 20 M-24 0 Q0 28 24 0 M0 12 V28',
 'M-21 -22 L0 -6 21 -22 M-21 -5 L0 11 21 -5 M0 -6 V27 M-9 22 H9',
 'M-20 22 V-10 L0 -26 20 -10 V6 L0 21 -9 12 0 3 9 12 M0 -26 V-10',
 'M0 -28 L-21 -5 0 14 21 -5 Z M-25 -5 H-10 M10 -5 H25 M-12 26 L0 14 12 26',
 'M-22 -15 Q-15 6 0 4 Q15 6 22 -15 M0 4 V27 M-9 -19 L0 -28 9 -19 0 -10 Z M-16 12 V20',
 'M-21 -18 L0 -27 21 -18 0 -8 Z M0 -8 V26 M-18 3 L0 16 18 3 M-18 3 V15',
 'M-24 10 L-11 -10 0 7 11 -10 24 10 M-11 -10 L0 -25 11 -10 M0 7 L-10 22 H10 Z',
 'M-22 -21 Q-26 4 0 24 Q26 4 22 -21 M0 -27 V9 M-10 -13 L0 -3 10 -13'
];

export function alphabetClock(root,rotor,gold){
 const geometries=new Set(),materials=[],textures=[];
 function enamel(color,metalness=.48,roughness=.32){
  const m=new T.MeshStandardMaterial({color,metalness,roughness});materials.push(m);return m;
 }
 const navy=enamel('#122640'),brass=enamel('#b26d25',.74),jade=enamel('#116773');
 const lit=new T.MeshBasicMaterial({color:0xffdc81,toneMapped:false});
 const crystal=enamel('#31a9b3',.25,.2);crystal.emissive.set('#38fbe3');
 materials.push(lit);
 function mesh(parent,geo,material,x=0,y=0,z=0){
  const o=new T.Mesh(geo,material);geometries.add(geo);o.position.set(x,y,z);parent.add(o);return o;
 }
 function ring(p,m,r,t,z){
  return mesh(p,new T.TorusGeometry(r,t,6,96),m,0,0,z);
 }
 function batch(parent,parts){
  // Bake rigid details by finish, leaving only the wing hinges and wheel animated.
  const group=new T.Group(),buckets=new Map();
  for(const o of parts.children){
   o.updateMatrix();
   const g=o.geometry.clone().applyMatrix4(o.matrix);
   if(!buckets.has(o.material))buckets.set(o.material,[]);
   buckets.get(o.material).push(g);
  }
  for(const [material,items] of buckets){
   const out=new T.BufferGeometry(),indices=[];
   let offset=0;
   for(const g of items){
    const n=g.getAttribute('position').count;
    for(let i=0;i<(g.index?.count??n);i++)indices.push(offset+(g.index?g.index.getX(i):i));
    offset+=n;
   }
   for(const attr of ['position','normal','uv']){
    const size=attr==='uv'?2:3,values=new Float32Array(offset*size);
    let at=0;
    for(const g of items){
     if(g.attributes[attr])values.set(g.attributes[attr].array,at);
     at+=g.attributes.position.count*size;
    }
    out.setAttribute(attr,new T.BufferAttribute(values,size));
   }
   out.setIndex(indices);mesh(group,out,material);
   for(const g of items)g.dispose();
  }
  parent.add(group);return group;
 }
 // Brass teeth, enamel collar and a double row of beading on the drum.
 const trim=new T.Group(),tooth=new T.BoxGeometry(.114,.26,.095);
 const bead=new T.OctahedronGeometry(.088);
 mesh(trim,new T.CylinderGeometry(4.814,4.814,.44,128,1,true),navy,0,1.11);
 for(const y of [.88,1.34]){
  const band=ring(trim,gold,4.82,.032,0);band.rotation.x=Math.PI/2;band.position.y=y;
 }
 for(let i=0;i<120;i++){
  const a=i*tau/120,x=Math.sin(a),z=Math.cos(a);
  const o=mesh(trim,i%3?tooth:bead,i%3?brass:crystal,x*4.84,1.11,z*4.84);
  o.rotation.y=a;
  if(i%3)o.scale.y=.68;
  else o.scale.set(1.42,1.75,1);
 }
 const rail=new T.BoxGeometry(.026,.018,1.78);
 for(let i=0;i<20;i++){
  const a=i*tau/20;
  mesh(trim,rail,gold,2.87*Math.sin(a),1.49,2.87*Math.cos(a)).rotation.y=a;
 }
 batch(rotor,trim);
 const foot=new T.Group();
 for(const [r,y,h,m] of [[2.14,1.62,.23,navy],[1.91,1.8,.16,brass],[1.79,1.99,.26,jade],[1.82,2.14,.06,gold]]){
  mesh(foot,new T.CylinderGeometry(r,r+.06,h,64),m,0,y,.63);
 }
 const column=new T.CylinderGeometry(.12,.19,2.17,8);
 for(const sign of [-1,1])for(let j=0;j<3;j++){
  const x=sign*(1.67+j*.38),height=1+j*.16;
  mesh(foot,column,j===1?jade:gold,x,1.52+height,.58).scale.y=height;
  mesh(foot,bead,crystal,x,1.59+2*height,.58).scale.set(2,4,2);
 }
 batch(root,foot);
 const mount=new T.Group();root.add(mount);mount.position.set(0,4.71,1.02);
 function disc(radius,z,paint){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');c.translate(512,512);paint(c);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;textures.push(map);
  const m=new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.2});materials.push(m);
  return mesh(mount,new T.CircleGeometry(radius,128),m,0,0,z);
 }
 function line(c,r,color,width){
  c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 const sky=disc(2.94,0,c=>{
  const g=c.createRadialGradient(0,0,0,0,0,512);
  g.addColorStop(0,'#165166');g.addColorStop(.64,'#09202f');g.addColorStop(1,'#080e20');
  c.fillStyle=g;c.fillRect(-512,-512,1024,1024);
  let seed=51;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<630;i++){
   c.fillStyle=i%5?'#aadddf6a':'#ffefadbf';const w=rand()*2.6;c.fillRect(rand()*1024-512,rand()*1024-512,w,w);
  }
  for(let i=0;i<24;i++){
   c.rotate(tau/24);c.beginPath();c.ellipse(0,-199,65,167,0,0,tau);
   c.strokeStyle='#61b8b75a';c.lineWidth=1.6;c.stroke();
  }
  for(const r of [196,285,373,396])line(c,r,'#dba25677',1.8);
 });
 const dial=disc(2.92,.045,c=>{
  c.beginPath();c.arc(0,0,512,0,tau);c.arc(0,0,402,0,tau,true);
  c.fillStyle='#11223a';c.fill();
  for(const radius of [406,413,493,499])line(c,radius,'#bd8a42',3);
  const halfStep=Math.PI/inscriptions.length;
  for(const path of inscriptions){
   c.save();c.translate(0,-451);
   c.lineCap='round';c.lineJoin='round';c.lineWidth=5.4;
   c.strokeStyle='#ffe6a9';c.shadowColor='#ffab47';c.shadowBlur=6;
   c.stroke(new Path2D(path));c.restore();
   c.rotate(halfStep);
   c.fillStyle='#b7985a';c.fillRect(-1.4,-489,2.8,71);
   c.fillStyle='#fce5a7';c.fillRect(-4,-455,8,8);c.rotate(halfStep);
  }
 });
 const frame=new T.Group();
 for(const [r,w,z,m] of [[3.02,.112,-.02,brass],[2.96,.056,.09,gold],[3.15,.022,0,gold],[2.32,.047,.09,gold],[2.22,.012,.09,lit]])ring(frame,m,r,w,z);
 for(let i=0;i<78;i++){
  const a=i*tau/78;
  const o=mesh(frame,tooth,i%3?gold:brass,3.11*Math.sin(a),3.11*Math.cos(a),0);
  o.rotation.z=-a;o.scale.set(.74,i%3?.72:1.52,1);
 }
 for(let i=0;i<6;i++){
  const a=tau*i/6;
  mesh(frame,bead,gold,Math.sin(a)*3.19,Math.cos(a)*3.19,.04).scale.set(2.8,3.4,1.8);
  mesh(frame,bead,crystal,Math.sin(a)*3.19,Math.cos(a)*3.19,.17).scale.set(1.5,2.25,1);
 }
 const crest=new T.OctahedronGeometry(1);
 for(let i=-2;i<=2;i++){
  const h=1-Math.abs(i)*.26;
  mesh(frame,crest,i===0?crystal:gold,i*.32,3.17+.27*h,.04).scale.set(.15,.55*h,.125);
 }
 batch(mount,frame);
 // Ribbed glass pinions hinge behind the escapement.
 const wings=[];
 for(const side of [-1,1]){
  const fan=new T.Group();
  for(let j=0;j<4;j++){
   const endX=side*(3.55-.36*j),endY=3.15-1.19*j,depth=-.17*j;
   const p=(t,w)=>new T.Vector3(endX*t,endY*t+Math.sin(Math.PI*t)*w,depth-.4*t*t+.2*Math.sin(Math.PI*t));
   const verts=[],tri=[];
   for(let i=0;i<=28;i++){
    const t=i/28;
    for(const w of [-.19,1.12])verts.push(...p(t,w).toArray());
    if(i){const a=i*2;tri.push(a-2,a-1,a,a,a-1,a+1)}
   }
   const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(verts,3));shape.setIndex(tri);shape.computeVertexNormals();
   const glass=enamel(['#4ba4a8','#267f90','#24527a','#403875'][j],.26,.23);
   glass.side=T.DoubleSide;glass.transparent=true;glass.opacity=.8;glass.emissive.copy(glass.color).multiplyScalar(.42);
   mesh(fan,shape,glass);
   for(const w of [-.19,.31,.79,1.12]){
    const path=Array.from({length:13},(_,i)=>p(i/12,w));
    mesh(fan,new T.TubeGeometry(new T.CatmullRomCurve3(path),24,w===.31||w===.79?.014:.042,5),gold);
   }
   for(let i=1;i<6;i++){
    const a=p(i/7,.31),b=p((i+.72)/7,1.12);
    mesh(fan,new T.TubeGeometry(new T.LineCurve3(a,b),1,.012,4),gold);
   }
  }
  const wing=batch(mount,fan);wing.position.set(side*2.16,-1.42,-.34);wings.push(wing);
 }
 const lightwell=new T.Group();root.add(lightwell);lightwell.position.set(0,1.6,4.1);
 for(let j=0;j<3;j++){
  const o=ring(lightwell,j===1?lit:gold,.37+j*.13,.02,0);
  o.rotation.x=Math.PI/2;o.position.y=.12*j;
 }
 const rays=new T.Group(),ray=new T.CylinderGeometry(.006,.012,1.6,4);
 for(let i=0;i<18;i++){
  const a=tau*i/18;
  const o=mesh(rays,ray,i%3?crystal:lit,.31*Math.sin(a),.8,.31*Math.cos(a));o.rotation.order='YXZ';o.rotation.y=a;o.rotation.x=.16;
 }
 batch(lightwell,rays);
 let awakened=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 return {
  awaken(t){awakened=t},
  sync(angle,amount){
   const power=reduced?Number(amount>0):amount;
   dial.rotation.z=-angle;
   sky.rotation.z=angle*.5;
   dial.material.color.setScalar(Math.max(.32+.68*power,awakened*1.65));
   sky.material.color.setScalar(Math.max(.46+.54*power,awakened));
   crystal.emissiveIntensity=.08+.72*power;
   lightwell.visible=power>0;lightwell.scale.y=Math.max(.001,power);
   wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.53*(1-power)));
  },
  dispose(){
   for(const g of geometries)g.dispose();
   for(const m of materials)m.dispose();
   for(const t of textures)t.dispose();
  }
 };
}
