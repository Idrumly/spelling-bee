import * as T from 'three';

// Bake small carvings by finish before the library's instance pass. All positions
// are relative to the library, so window light still falls across the details.
export function studyDetails({add,material,texture,geometries,silk,wood,brass,plum,teal,dark,rod,block}){
 const parts=new Map();
 function place(g,mat,x=0,y=0,z=0){
  g.translate(x,y,z);
  if(!parts.has(mat))parts.set(mat,[]);
  parts.get(mat).push(g);
 }
 function bead(mat,x,y,z,rx,ry,rz,tilt=0){
  place(new T.SphereGeometry(1,rx<.04?7:10,rx<.04?4:6).scale(rx,ry,rz).rotateZ(tilt),mat,x,y,z);
 }
 function piping(mat,points,r,steps=18){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  place(new T.TubeGeometry(curve,steps,r,6),mat);
 }
 function ring(mat,x,y,z,r,thickness,flat=false){
  const g=new T.TorusGeometry(r,thickness,6,32);
  if(flat)g.rotateX(Math.PI/2);
  place(g,mat,x,y,z);
 }
 function bee(x,y,z,k){
  bead(brass,x,y-.28*k,z,.21*k,.42*k,.11*k);
  bead(brass,x,y+.23*k,z,.25*k,.26*k,.13*k);
  bead(brass,x,y+.56*k,z,.14*k,.13*k,.1*k);
  for(const s of [-1,1])for(const i of [0,1]){
   bead(brass,x+s*(.57-.12*i)*k,y+(.32-.36*i)*k,z,(.43-.14*i)*k,.115*k,.07*k,s*(.4-.76*i));
  }
 }
 // Deep buttoned upholstery. The diagonals meet at the recessed brass tacks.
 const velvet=material({color:'#79234c',map:silk,roughness:.92,side:T.DoubleSide});
 const shape=(x,v)=>[.02+x*(.55+.10*v),1.51+v*(1.94-.17*x*x+.105*Math.cos(Math.PI*x)),1.12+.09*x*x];
 const pad=new T.PlaneGeometry(2,1,40,50),pos=pad.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),v=pos.getY(i)+.5,[a,b,c]=shape(x,v);
  const u=x*2,h=v*5;
  const fold=Math.abs(Math.sin(Math.PI*(u+h))*Math.sin(Math.PI*(u-h)));
  const puff=Math.pow(fold,.44)*.053;
  pos.setXYZ(i,a,b,c+.018+(.035+puff-.025*Math.cos(2*Math.PI*u)*Math.cos(2*Math.PI*h))*Math.min(1,(1-Math.abs(x))*7,(1-v)*12));
 }
 pad.computeVertexNormals();place(pad,velvet);
 for(let row=1;row<10;row++)for(let col=-3;col<=3;col++){
  if((row+col)%2)continue;
  const [x,y,z]=shape(col/4,row/10);
  bead(brass,x,y,z+.049,.021,.021,.016);
 }
 const top=Array.from({length:17},(_,i)=>shape(i/8-1,1));
 const frame=[shape(-1,0),shape(-1,.87),...top,shape(1,.87),shape(1,0)];
 piping(wood,frame,.095,60);
 piping(brass,frame.map(([x,y,z])=>[x,y,z+.092]),.017,60);
 for(const s of [-1,1]){
  rod(wood,[.02+s*.44,.04,1.03],[.02+s*.56,1.66,1.13],.057);
  rod(wood,[.02+s*.44,.04,1.55],[.02+s*.53,1.66,1.55],.057);
  piping(wood,[[.02+s*.59,2,1.17],[.02+s*.58,1.95,1.41],[.02+s*.55,1.94,1.65],[.02+s*.52,1.55,1.59]],.055);
  bead(plum,.02+s*.56,2,1.44,.084,.062,.205);
  piping(brass,[[.02,3.55,1.16],[.02+s*.19,3.68,1.15],[.02+s*.36,3.51,1.17],[.02+s*.6,3.26,1.23]],.025);
 }
 bead(plum,.02,1.52,1.4,.6,.16,.43);
 bead(wood,.02,3.62,1.14,.19,.171,.06);
 ring(brass,.02,3.62,1.2,.154,.017);bee(.02,3.62,1.22,.131);

 // Championship cup with a turned foot, curled handles and a dark enamel badge.
 const gold=material({color:'#efb54e',metalness:.77,roughness:.25});
 const profile=[[0,0],[.26,0],[.27,.032],[.24,.059],[.14,.085],[.08,.115],[.046,.18],[.063,.226],[.115,.25],[.2,.29],[.276,.39],[.305,.49],[.28,.645],[.3,.705],[.319,.725],[.319,.742],[.28,.742],[.26,.67],[.273,.48],[.21,.36],[0,.29]];
 const cx=1.49,cy=3.834,cz=.5;
 block(dark,cx,3.786,cz,.66,.096,.59);
 const plaque=texture(512,96,(c,w,h)=>{
  const glint=c.createLinearGradient(0,0,w,0);
  glint.addColorStop(0,'#a56125');glint.addColorStop(.42,'#ffe49a');glint.addColorStop(1,'#be7627');
  c.fillStyle=glint;c.fillRect(0,0,w,h);c.strokeStyle='#57290d';c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);
  c.fillStyle='#3d1a0d';c.textAlign='center';c.font='bold 57px Georgia';c.fillText('CHAMPION',256,68);
  for(const x of [31,w-31]){c.beginPath();c.arc(x,48,7,0,Math.PI*2);c.fill()}
 });
 place(new T.PlaneGeometry(.48,.086),material({map:plaque,roughness:.42}),cx,3.787,.799);
 place(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),gold,cx,cy,cz);
 for(const [y,r] of [[.042,.263],[.231,.081],[.655,.285],[.731,.316]])ring(brass,cx,cy+y,cz,r,.013,true);
 for(const s of [-1,1]){
  const handle=[[.24,.363],[.395,.434],[.494,.635],[.448,.732],[.353,.722],[.344,.643],[.389,.659]];
  piping(gold,handle.map(([x,y])=>[cx+s*x,cy+y,cz]),.022);
  bead(brass,cx+s*.355,cy+.686,cz,.074,.022,.025,s*.37);
 }
 bead(dark,cx,4.35,.798,.124,.13,.021);
 ring(gold,cx,4.35,.817,.116,.013);bee(cx,4.35,.829,.101);
 // Folded, notched tails are shared by the prize and the map.
 function tails(mat,x,y,z,len,width){
  for(const s of [-1,1]){
   const g=new T.PlaneGeometry(1,1,8,10),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=.5-p.getY(i);
    p.setXYZ(i,x+u*width+s*len*(.08+.22*v*v),y-len*v+Math.pow(v,9)*width*(.5-Math.abs(u)),z+.017*Math.sin(v*5+s)+.014*Math.cos(u*7));
   }
   g.computeVertexNormals();place(g,mat);
  }
 }
 tails(plum,2.37,3.98,.895,.695,.166);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;
  bead(plum,2.37+.149*Math.cos(a),3.98+.149*Math.sin(a),.94,.103,.03,.035,a);
 }
 ring(gold,2.37,3.98,.981,.12,.012);
 bead(brass,2.37,3.98,.972,.106,.106,.034);
 bead(plum,2.37,3.98,1.005,.074,.074,.024);bee(2.37,3.98,1.032,.062);

 // An actual open spiral of speckled vellum, with a bound outer seam.
 const vellum=texture(512,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  for(const [t,v] of [[0,'#875132'],[.045,'#d6ae71'],[.27,'#f5dfb2'],[.53,'#caa475'],[.76,'#efcf98'],[1,'#9d613c']])g.addColorStop(t,v);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  let seed=512;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<18000;i++){c.fillStyle=rand()<.5?'#63311325':'#fff5ce47';c.fillRect(rand()*w,rand()*h,rand()*3,1)}
  for(const x of [15,21,w-21,w-15]){c.fillStyle='#915a34';c.fillRect(x,0,2,h)}
 });
 const parchment=material({map:vellum,side:T.DoubleSide,roughness:.86});
 const scroll=new T.PlaneGeometry(1,1,24,96),p=scroll.attributes.position;
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i)+.5,a=v*Math.PI*6-.6,r=.075+.096*v;
  p.setXYZ(i,1.77+1.94*u+.008*Math.cos(3*a),2.771+r*Math.sin(a)+.01*u,.554+r*Math.cos(a)+.19*u);
 }
 scroll.computeVertexNormals();place(scroll,parchment);
 rod(teal,[1.65,2.77,.542],[1.89,2.77,.566],.18);
 for(const s of [-1,1])rod(brass,[1.77+s*.096,2.77,.554+s*.009],[1.782+s*.096,2.77,.555+s*.009],.183);
 tails(teal,1.77,2.759,.89,.423,.129);
 bead(teal,1.77,2.739,.864,.158,.131,.099);
 ring(brass,1.77,2.735,.968,.11,.013);bee(1.77,2.735,.978,.093);

 // Reuse one indexed buffer per finish, including the fully curved ribbons.
 for(const [mat,list] of parts){
  const merged=new T.BufferGeometry(),indices=[];
  let offset=0;
  for(const g of list){
   for(const i of g.index.array)indices.push(offset+i);
   offset+=g.attributes.position.count;
  }
  for(const name of ['position','normal','uv']){
   const size=name==='uv'?2:3,array=new Float32Array(offset*size);
   let cursor=0;
   for(const g of list){const a=g.attributes[name].array;array.set(a,cursor);cursor+=a.length}
   merged.setAttribute(name,new T.BufferAttribute(array,size));
  }
  merged.setIndex(indices);geometries.push(merged);add(merged,mat,0,0,0);
  list.forEach(g=>g.dispose());
 }
 return {gold,parchment,velvet};
}
