import {honeyGlass} from './clover-garden.mjs';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {arch,canopy,carvedKnot} from './clover-canopy.mjs';
import {abandonedWorkshop} from './clover-patina.mjs';
import * as T from 'three';

// Local front is -Z. Keep the middle open for the tutorial's pickup ray.
// Batch by breakaway part and material, not by individual leaf or book.
export function buildHut(shed, wood) {
 const V=T.Vector3, {sin,cos,PI}=Math, tau=2*PI;
 const bark=wood.clone();
 bark.side=T.DoubleSide;bark.color.set('#ffffff');bark.vertexColors=true;bark.bumpScale=.09;bark.emissiveIntensity=.025;
 const matte=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76});
 const glass=honeyGlass();
 const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const batches=new Map();
 function part(name){
   const p=new T.Group();p.name=name;shed.add(p);batches.set(p,new Map());return p;
 }
 let seed=231;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const base=part('Stone sill'),walls=part('Hollow trunk'),roof=part('Leaf canopy'),desk=part('Workshop');
 function add(p,g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0,m=matte){
   const group=batches.get(p);
   if(!group.has(m))group.set(m,{pos:[],norm:[],uv:[],tint:[],index:[]});
   const b=group.get(m),offset=b.pos.length/3;
   g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
   const a=g.attributes,c=new T.Color(color);
   for(let i=0;i<a.position.count;i++){
     b.pos.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
     b.norm.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
     
     const X=a.position.getX(i),Y=a.position.getY(i),Z=a.position.getZ(i);
     let u=a.uv?.getX(i)||0,v=a.uv?.getY(i)||0;
     if(m===bark){
       if(g.userData.root) [u,v]=[u*2,v*1.6];
       else if(p===desk||p===bench||p===shelves) [u,v]=[Z+Y,X*.28];
       else if(p===lid) [u,v]=[X*.82,Z*.27];
       else [u,v]=[.55*(X+Z),Y*.25];
     }
     b.uv.push(u,v);
     const shade=a.color?.getX(i)??1;
     
     if(m===glow||m===glass){b.tint.push(c.r,c.g,c.b);continue}
     // Bake cool shade under the eaves and warm pools around the amber glass.
     const sq=n=>n*n;
     const lamp=Math.exp(-1.7*(sq(Math.abs(X)-1.99)+sq(Y-2.8)+sq(Z+2.24)));
     const pane=Math.exp(-.62*(sq(X-.55)+sq(Y-2.47)+sq(Z-1.75)));
     const pool=lamp*3.1+pane*1.48;
     const interior=Z>-2.02&&Y<3.95&&p!==roof;
     let light=interior?.43+.15*Math.cos(Y*1.4-2):.89;
     if(p===lid)light=.055+.35*Math.max(0,-Z*.65)+1.8*Math.exp(-3*(sq(X+.25)+sq(Z+1.4)));
     if((p===desk||p===bench||p===shelves)&&Y>1.2&&Y<1.27)light=.94;
     if(m===bark&&p===walls)light*=.62+.38*Math.min(1,Math.abs(Y));
     const fleck=p===roof&&m===matte?Math.max(0,sin(X*13+Y*27)*cos(Z*17+Y*19))**4:0;
     b.tint.push((c.r+.19*fleck)*shade*(light+pool),c.g*shade*(light+pool*.54),c.b*shade*(light*1.24+pool*.24));
   }
   for(const i of g.index?.array ?? Array.from({length:a.position.count},(_,i)=>i))b.index.push(offset+i);
 }
 const box=(p,c,x,y,z,w,h,d,m)=>add(p,new T.BoxGeometry(w,h,d,...(m===bark?[w>1?6:1,h>1?6:1,d>1?4:1]:[1,1,1])),c,x,y,z,0,0,0,m);
 const orb=(p,c,x,y,z,w,h,d,r=0,m)=>add(p,new T.SphereGeometry(1,h<.08?5:7,h<.08?3:5).scale(w,h,d),c,x,y,z,0,0,r,m);
 function twig(p,c,r,...points){
   const curve=new T.CatmullRomCurve3(points.map(v=>new V(...v)));
   add(p,new T.TubeGeometry(curve,r<.02?5:points.length*2,r,r<.02?3:6),c);
 }
 const bronze='#bc7c38',gold='#ffcc6a';
 const bench=part('Workbench'),shelves=part('Bookcases');
 const placeholder=part('Root arch fallback');
 const lid=part('Concealed floor');
 // Continuous disguised floor. The sides and back survive the strike.
 for(let i=0;i<9;i++){
   for(const z of [-2,2])box(base,i%2?'#746363':'#675961',(i-4)*.725,-.17,z,.71,.36,.57);
 }
 for(const s of [-1,1])box(base,'#605160',3*s,-.17,0,.51,.36,3.5);

 box(lid,'#453544',0,-.006,0,5.53,.014,3.46);
 for(let i=-5;i<=5;i++)box(lid,0xe4c9ad,i*.5,.004,0,.487,.03,3.46,bark);
 for(let i=-6;i<=6;i++)box(walls,0xecd9ce,i*.47,1.86-.006*i*i,2.09-.009*i*i,.46,3.82-.012*i*i,.23,bark);
 for(const s of [-1,1]){
   for(let i=0;i<9;i++)box(walls,0xecd9ce,s*(2.95+.11*sin(i*.4)),1.7,i*.46-1.8,.26,3.4,.45,bark);
   arch({walls:placeholder,s,add,bark,orb,random});
   // Honey glass lanterns.
   const x=s*1.99;
   twig(walls,bronze,.026,[x,3.48,-2.11],[x,3.41,-2.64],[x,3.1,-2.69]);
   for(const y of [3.06,2.55]){
     add(walls,new T.CylinderGeometry(.208,.208,.048,6),bronze,x,y,-2.69);
     add(walls,new T.CylinderGeometry(y>3?.06:.195,y>3?.195:.06,.12,6),'#90542c',x,y+(y>3?.075:-.075),-2.69);
   }
   for(let j=0;j<3;j++)add(walls,new T.RingGeometry(.072,.084,6,1,PI/6),'#9d5629',x,2.65+.15*j,-2.876);
   for(const y of [2.58,3.02])box(walls,bronze,x,y,-2.85,.32,.025,.033);
   add(walls,new T.CylinderGeometry(.18,.18,.49,6),'#ffbf5b',x,2.8,-2.69,0,0,0,glow);
   for(const dx of [-.13,.13])box(walls,bronze,x+dx,2.8,-2.84,.024,.45,.027);
   orb(walls,gold,x,2.44,-2.69,.05,.09,.05);
   for(let j=0;j<3;j++){
     const y=.8+j*.78;
     box(shelves,0xf1caaa,s>0?2.22:-1.96,y,1.41,s>0?1.04:1.59,.09,.57,bark);
     for(let i=0;i<8;i++){
       if((s>0&&i<3)||(i===3&&j!==1)||(s<0&&i===1&&j===1))continue;
       const h=.28+.33*(.5+.5*sin(i*14+j*3+s*5+2)),bx=s*(1.34+i*.17);
       add(shelves,new T.BoxGeometry(.153,h,.39),['#427371','#903535','#ad6739','#535181'][(i+j)%4],bx,y+.05+h/2,1.39,0,0,i===4&&j!==1?s*.36:0);
       if(i!==4||j===1)box(shelves,bronze,bx,y+.11,1.187,.132,.029,.018);
     }
   }
 }
 // A worn lip, a crooked stack of field journals and papers left mid-study.
 box(bench,0xfed8aa,0,1.15,.45,5,.18,1.4,bark);
 box(bench,'#ab764b',0,1.205,-.254,4.96,.033,.024);
 for(let i=0;i<4;i++){
   const angle=.31*sin(i*9+2),x=-1.82+.07*i,y=1.32+i*.155;
   for(const t of [-1,0,1])add(bench,new T.BoxGeometry(t?.93:.89,t?.023:.108,t?.62:.58),
     t?['#803d34','#387169','#774530','#454567'][i]:'#debd83',x,y+t*.064,.18,0,angle);
 }
 for(let i=0;i<7;i++)add(bench,new T.BoxGeometry(.49,.007,.52),'#e6cd98',-1.14+.043*i,1.251+i*.008,.13,0,sin(i*4)*.54);

 // Papery leaves caught behind the pots. Fixed seed so nothing moves on a return visit.
 for(let i=0;i<51;i++){
   const x=(i%2?1:-1)*(2.53-random()**2*2.3),z=-1.68+random()*1.46;
   add(lid,new T.OctahedronGeometry(1).scale(.065+random()*.1,.021,.062),
     ['#b77d30','#ae5833','#7b7133','#cba854'][i%4],x,.04+random()*.019,z,0,random()*PI);
 }
 // Dried stalks in a pot, still bent towards the light.
 for(let i=0;i<4;i++){
   const x=-2.44+i*.15,y=.91+.17*sin(i*5);
   twig(desk,'#ac8044',.016,[-2.3,.4,-.8],[x,y,-.89],[x+.14,y-.08,-.91]);
   orb(desk,'#97693a',x+.14,y-.17,-.91,.036,.112,.052,.31);
 }
 for(const sign of [-1,1]){
   for(let i=0;i<46;i++){
     const x=sign*(2.75+random()*.72),y=random()**2*.78;
     orb(placeholder,i%3?'#51652d':'#84954d',x,y,-2.55+.18*y,.048+random()*.085,.035+random()*.04,.063,random()*PI);
   }
 }
 const lanterns=abandonedWorkshop(walls,desk);
 // Stained glass comb behind the bench.
 for(let i=-1;i<6;i++){
   const x=.54+(i<0?0:.72*cos(i*PI/3)),y=2.51+(i<0?0:.72*sin(i*PI/3));
   for(const [r,z,c,m] of [[.43,1.845,bronze,matte],[.365,1.78,i<0?'#fffbd5':'#ffcd89',glass]]){
     add(walls,new T.CylinderGeometry(r,r,.08,6),c,x,y,z,PI/2,0,0,m);
   }
 }
 const knot=part('Clover knot');
 carvedKnot(knot,bark,orb);
 // A single living clover, in the seam between two boards.
 twig(lid,'#88a439',.014,[-.25,.018,-1.42],[-.21,.16,-1.4],[-.24,.31,-1.4]);
 for(let i=0;i<3;i++){
   const a=i*tau/3;
   for(const angle of [a-.29,a+.29])orb(lid,'#bcdf58',-.24+.082*sin(angle),.31+.082*cos(angle),-1.4,.052,.084,.036,-angle);
 }
 // Three splayed legs leave an open sight line under the bench.
 add(desk,new T.CylinderGeometry(.41,.37,.11,16),'#ad693b',1.24,.66,-.57);
 for(let i=0;i<3;i++){
   const a=i*tau/3;
   twig(desk,'#85512e',.054,[1.24+.32*cos(a),.02,-.57+.32*sin(a)],[1.24+.29*cos(a),.31,-.57+.29*sin(a)],[1.24+.22*cos(a),.64,-.57+.22*sin(a)]);
 }
 for(const x of [-1.94,1.94]){
   box(bench,0xe8bd92,x,.55,-.09,.22,1.08,.24,bark);
   box(bench,bronze,x,.96,-.09,.24,.048,.26);
 }
 for(let i=0;i<3;i++)orb(bench,gold,.06*sin(i*tau/3),1.14+.044*cos(i*tau/3),-.275,.045,.044,.015);
 
 const breeze=canopy({shed,base,roof,add,twig,orb,glow,random});
 let elapsed=0;
 shed.name='clover-workshop';
 shed.animateGarden=dt=>{
   elapsed+=dt;
   lanterns(elapsed);
   breeze(elapsed);
 };
 // Dark threshold and inset luminous hexes stay completely under the planks.
 box(base,'#100e20',0,-.035,0,5.54,.022,3.48);
 for(const radius of [1.26,1.39]){
   for(let i=0;i<6;i++){
     const a=i*PI/3;
     add(base,new T.BoxGeometry(radius,.015,.027),'#90eae5',radius*.866*sin(a),-.016,radius*.866*cos(a),0,a,0,glow);
   }
 }
 for(const [p,group] of batches)for(const [material,b] of group){
   const g=new T.BufferGeometry();
   for(const [key,data,size] of [['position',b.pos,3],['normal',b.norm,3],['uv',b.uv,2],['color',b.tint,3]])
     g.setAttribute(key,new T.Float32BufferAttribute(data,size));
   g.setIndex(b.index);p.add(new T.Mesh(g,material));
 }
 shed.userData.archReady=loadPart('arch',scene=>fitRootArch(scene,walls,placeholder,knot));
 shed.userData.roofReady=loadPart('roof',scene=>fitRoof(scene,roof));
 shed.userData.furnitureReady=Promise.all([
   loadPart('workbench',scene=>fitFurniture(bench,scene,true)),
   loadPart('bookcase',scene=>fitFurniture(shelves,scene,false))
 ]);
 return {walls,desk,roof,lid,base,knot,bench,shelves};

}

// Optional artwork participates in the garden loading gate without making a missing
// file fatal. Each part keeps its procedural version until its own model is ready.
async function loadPart(name,fit){
 const url=new URL('/spelling-bee/garden-lab/assets/garden/clover-'+name+'.glb',import.meta.url).href;
 T.DefaultLoadingManager.itemStart(url);
 try{
   const {scene}=await new GLTFLoader(new T.LoadingManager()).loadAsync(url);
   return fit(scene);
 }catch(error){
   console.warn('Keeping Clover’s original '+name+'.',error);
   return false;
 }finally{
   T.DefaultLoadingManager.itemEnd(url);
 }
}

function fitRoof(scene,roof){
 if(!roof.children.length)return false;
 scene.name='Clover’s leaf canopy';
 scene.scale.set(10,12.8,16);
 scene.position.set(0,4.38,0);
 scene.traverse(o=>{
   if(!o.isMesh)return;
   o.material.map.anisotropy=2;
   o.material.roughness=.7;
   const pos=o.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
     // Fan out the corners over the square wall tops. Turn the crest so
     // both leaves read from the approach, rather than edge-on.
     const dx=pos.getX(i)-.095,y=pos.getY(i),z=pos.getZ(i);
     const a=-1.17*T.MathUtils.smoothstep(y,.109,.123);
     pos.setX(i,.095+dx*Math.cos(a)+z*Math.sin(a));
     const x=Math.abs(pos.getX(i));
     const spread=T.MathUtils.smoothstep(x,.09,.35);
     pos.setZ(i,(z*Math.cos(a)-dx*Math.sin(a))*(1+.52*spread));
     pos.setY(i,y-.011*spread*(1-T.MathUtils.smoothstep(x,.32,.43)));
   }
   o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
   o.material.color.setRGB(.33,.65,1.47);
   o.material.emissiveMap=o.material.map;
   o.material.emissive.setRGB(.049,.123,.24);
 });
 // The fallback's leaf map also supplies the garden bed's bump texture.
 roof.traverse(o=>o.geometry?.dispose());
 roof.clear();
 // A dark lining closes small sight lines through the overlapping leaves.
 const lining=new T.Mesh(new T.CylinderGeometry(.25,3.52,1.16,32),
   new T.MeshStandardMaterial({color:'#0d1e14',roughness:1}));
 lining.position.y=4.41;lining.scale.z=.62;
 roof.add(lining,scene);
 return true;
}

function fitRootArch(scene,walls,placeholder,knot){
 if(!walls.children.length)return false;
 scene.name='Clover’s root arch';
 scene.rotation.y=Math.PI;
 scene.scale.set(8.74,9.32,5.8);
 scene.position.set(0,2.01,-2.05);
 scene.traverse(o=>{
   if(!o.isMesh)return;
   o.material.map.anisotropy=2;
   o.material.roughness=.84;
   // Bake lantern spill into the imported mesh, without two extra garden lights.
   const pos=o.geometry.attributes.position,colors=new Float32Array(pos.count*3);
   const point=new T.Vector3();
   for(let i=0;i<pos.count;i++){
     point.fromBufferAttribute(pos,i).multiply(scene.scale).add(scene.position);
     const d=(Math.abs(point.x)-1.99)**2+(point.y-2.8)**2+(point.z+2.69)**2;
     const light=5.5*Math.exp(-1.15*d);
     colors[3*i]=1.09+light;
     colors[3*i+1]=1.27+light*.64;
     colors[3*i+2]=1.60+light*.19;
   }
   o.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
   o.material.vertexColors=true;
 });
 walls.add(scene);
 knot.position.set(0,3.57,-2.2);
 placeholder.removeFromParent();
 // Materials and maps are shared with the rest of the hut.
 placeholder.traverse(o=>o.geometry?.dispose());
 return true;
}

// Each piece can replace its own fallback independently. The collector and
// batteries remain in the tutorial layer, so taking them never hides the bench.
function fitFurniture(group,scene,isBench){
 if(!group.children.length)return false;
 scene.rotation.y=Math.PI;
 scene.traverse(o=>{
   if(!o.isMesh)return;
   o.material.map.anisotropy=4;
   o.material.roughness=.82;
   o.material.color.setScalar(isBench?1.86:1.25);
   o.material.emissiveMap=o.material.map;
   o.material.emissive.setRGB(.44,.32,.19);
   if(isBench){
     o.material.emissiveIntensity=.26;
     // Meshy baked the corner cobwebs as solid white gussets. Subdue
     // these areas under the apron so the fine silk overlay stays visible.
     const pos=o.geometry.attributes.position;
     const color=new T.BufferAttribute(new Float32Array(pos.count*3),3);
     for(let i=0;i<pos.count;i++){
       const x=Math.abs(pos.getX(i)),y=pos.getY(i);
       const shade=y<.004&&x<.39?.08:1;
       color.setXYZ(i,shade,shade,shade);
     }
     o.geometry.setAttribute('color',color);
     o.material.vertexColors=true;
   }
 });
 if(isBench){
   // The stack of journals sits above the slab. Align the slab at y=1.24.
   scene.scale.set(5.05,5.38,2.94);
   scene.position.set(0,.833,.37);
 }else{
   scene.scale.set(2.89,3.28,2.53);
   scene.position.set(-1.82,1.65,1.42);
 }
 group.traverse(o=>o.geometry?.dispose());
 group.clear();
 group.add(scene);
 if(!isBench){
   const left=scene.clone();
   left.scale.set(-2.11,3.06,2.5);
   left.position.set(2.24,1.54,1.42);
   group.add(left);
 }
 return true;
}
