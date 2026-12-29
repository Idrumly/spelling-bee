import * as T from 'three';


const tau=2*Math.PI;
// A celestial alphabet clock. The dial is independent of the spelling word.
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
  c.font='bold 56px Georgia';c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<26;i++){
   c.fillStyle='#ffe2a1';c.shadowColor='#ffa942';c.shadowBlur=8;c.fillText(String.fromCharCode(65+i),0,-451);
   c.shadowBlur=0;c.rotate(Math.PI/26);c.fillStyle='#b7985a';c.fillRect(-1.4,-489,2.8,71);
   c.fillStyle='#fce5a7';c.fillRect(-4,-455,8,8);c.rotate(Math.PI/26);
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
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 return {
  sync(angle,amount){
   const power=reduced?Number(amount>0):amount;
   dial.rotation.z=-angle*20/26;
   sky.rotation.z=angle*.5;
   dial.material.color.setScalar(.32+.68*power);
   sky.material.color.setScalar(.46+.54*power);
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
