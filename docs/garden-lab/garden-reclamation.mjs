import * as T from 'three';
import {heightAt} from './garden-exploration.mjs';
import {onGardenPath,routeSegments} from './garden-routes.mjs';
import {canPlantLandscape} from './landscape-placement.mjs';

const {sin,cos,PI}=Math,turn=2*PI;

// Dense grain on moss, stretched lengthwise on bark. No external textures.
function grain(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(256,256);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const i=x+256*y,a=x*turn/256,b=y*turn/256;
   const hash=sin(i*71.31)*38477;
   const ribs=sin(a*17+sin(b*3)+2*sin(5*a+b)+sin(31*a-b));
   const v=167+88*(hash-Math.floor(hash))+22*ribs-72*Math.max(0,ribs)**5+14*cos(53*a+3*sin(b*2));
   pixels.data.set([v,v,v,255],i*4);
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;
 return map;
}

export function reclaimPaths(root,stones,radius,restored){
 const pos=[],uv=[],tints=[],faces=[],colour=new T.Color();
 let seed=7219;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choose=list=>list[Math.floor(rand()*list.length)];
 const greens=['#648353','#476950','#94a04b','#738743','#407a67'];
 const litter=['#9d5730','#c58c44','#8b5933','#925336','#9a8037'];
 function point(x,y,z,tint,light=1,u=x*1.7,v=z*1.7){
   pos.push(x,y,z);uv.push(u,v);colour.set(tint);
   tints.push(colour.r*light,colour.g*light,colour.b*light);
   return pos.length/3-1;
 }
 function quad(a,b,c,d){faces.push(a,b,c,c,b,d);}
 // Low hummocks with dark skirts that disappear into the soil.
 function cushion(x,z,a,length,width,top,tint){
   const l=sin(a),m=cos(a),start=pos.length/3;
   point(x,heightAt(x,z)+top,z,tint,.88);
   for(let k=0;k<8;k++){
     const t=k*turn/8,d=cos(t)*length*(1+.13*sin(x*32+k)),w=sin(t)*width*(1+.14*cos(z*43+k));
     const u=x+l*d+m*w,v=z+m*d-l*w;
     point(u,heightAt(u,v)-.006,v,tint,.12);
     faces.push(start,start+1+k,start+1+(k+1)%8);
   }
 }
 function leaf(x,y,z,a,length,width,rise,tint){
   const u=sin(a),v=cos(a),m=x+length*.48*u,n=z+length*.48*v,h=y+rise*.7;
   const start=point(x,y,z,tint,.46);
   point(m+v*width,h+width*.31,n-u*width,tint,.88);
   point(m,h,n,tint,1.3);
   point(m-v*width,h+width*.55,n+u*width,tint,.65);
   point(x+length*u,y+rise,z+length*v,tint,1.23);
   for(const i of [1,2])faces.push(start,start+i,start+i+1,start+i+1,start+i,start+4);
 }
 function sprig(x,z,y,size,count){
   for(let j=0;j<count;j++){
     const r=size*(.44+.64*rand());
     leaf(x,y,z,j*2.4+x+z*.9,r,r*(.10+rand()*.16),r*(.2+rand()),choose(greens));
   }
 }
 // Small runners spread laterally, occasionally swallowing a corner of the old inlay.
 function runner(x,z,a){
   let last;
   for(let i=0;i<9;i++){
     a+=.36*cos(i*1.34+x);
     x+=.068*sin(a);z+=.068*cos(a);
     const y=heightAt(x,z)+.089+.009*sin(i*.78);
     const left=point(x+.009*cos(a),y,z-.009*sin(a),'#525022');
     point(x-.009*cos(a),y,z+.009*sin(a),'#665528');
     if(i)quad(last,last+1,left,left+1);
     last=left;
     const size=.105-i*.006;
     leaf(x,y,z,a+(i%2?1:-1)*1.32,size,size*.42,.012+rand()*.028,choose(greens));
   }
 }
 // New growth starts as a folded shoot, then opens over several more wins.
 function bloom(x,z,growth,tint){
   const y=heightAt(x,z)+.025,h=.08+.27*growth;
   const open=T.MathUtils.smoothstep(growth,.33,1);
   for(let i=0;i<5;i++){
     const a=i*turn/5+x;
     leaf(x,y,z,a,.16*growth,.054*growth,h*.53,'#659856');
     leaf(x,y+h,z,a,.022+open*.123,.018+open*.044,.09-open*.055,tint);
   }
   for(let j=0;j<3;j++){
     const a=j*PI/3;
     const base=point(x-.012*cos(a),y,z+.012*sin(a),'#456839');
     point(x+.012*cos(a),y,z-.012*sin(a),'#456839');
     point(x-.013*cos(a),y+h,z+.013*sin(a),'#9ab648');
     point(x+.013*cos(a),y+h,z-.013*sin(a),'#9ab648');
     quad(base,base+1,base+2,base+3);
     leaf(x,y+h,z,2*a,.045,.029,.054,'#ffcc43');
   }
 }
 // Use only actual paving seams. Shared edges are planted just once.
 for(const {x,z,key,repaired,order} of stones.values()){
   // Isolate each stone's random sequence from changes elsewhere.
   seed=Math.imul(key+127,2246822507)>>>0;
   let planted=false;
   const wet=.5+.25*sin(x*1.7+z*.8)+.25*cos(z*2.1-x*.5);
   for(let i=0;i<6;i++){
     const a=(i+.5)*turn/6,dx=radius*.8660254*sin(a),dz=radius*.8660254*cos(a);
     const row=Math.round((z+2*dz)/(radius*1.5));
     const other=row*256+Math.round((x+2*dx)/(radius*Math.sqrt(3))-(row&1)*.5);
     const verge=!stones.has(other);
     if(!verge&&(other<key||rand()>.25+.68*wet))continue;
     const X=x+dx,Z=z+dz;
     if(repaired){
       if(verge){
         cushion(X,Z,a+PI/2,.32,.28,.059,'#486437');
         if(!planted&&rand()<.45){
           const growth=Math.min(1,.13+(restored-order)*5+.87*restored**8);
           bloom(X+dx*.23,Z+dz*.23,growth,choose(['#bda0eb','#f7d492','#f09897','#87cbef']));
           planted=true;
         }
       }
       continue;
     }
     const tone=choose(wet>.42?['#627038','#77843a','#495d36','#546739']:['#5e4734','#524530','#625536']);
     const h=verge?.071+wet*.062:.055+wet*.043;
     cushion(X,Z,a+PI/2,.34,verge?.35+rand()*.23:.094+wet*.092,h,tone);
     if(verge&&rand()<.65){
       const u=X+dx*.62,v=Z+dz*.62;
       sprig(u,v,heightAt(u,v)+.025,.13+rand()*.28,6);
     }else if(wet>.43&&rand()<.32){
       sprig(X,Z,heightAt(X,Z)+h*.89,.085+rand()*.077,4);
     }
     if(verge&&wet>.38&&rand()<.24)runner(X,Z,a+PI+(rand()-.5)*1.7);
     if(rand()<.15){
       const u=x+dx*.55,v=z+dz*.55;
       leaf(u,heightAt(u,v)+.088,v,rand()*turn,.11+.12*rand(),.043,.009,choose(litter));
     }
   }
 }
 // Log locations and shapes stay fixed as the weeds recede.
 seed=749;
 // Sweep a bark tube along terrain-relative control points. Broken trunks
 // have a splintered rim and a dark hollow behind the exposed sapwood.
 function timber(path,r,log=false){
   const spine=new T.CatmullRomCurve3(path.map(([x,z,h])=>new T.Vector3(x,heightAt(x,z)+h,z)));
   const count=log?10:7,sides=log?17:7,up=new T.Vector3(0,1,0);
   const breakage=Array.from({length:sides},()=>rand()**3*r*.96);
   const ribs=breakage.map(()=>.84+.25*rand());
   const start=pos.length/3;
   for(let i=0;i<=count;i++){
     const t=i/count,p=spine.getPoint(t),dir=spine.getTangent(t);
     const side=up.clone().cross(dir).normalize(),vertical=dir.clone().cross(side);
     for(let k=0;k<=sides;k++){
       const j=k%sides,a=turn*j/sides+.17*sin(t*6);
       const size=r*ribs[j]*(log?1-.24*t:(1-t)**1.12+.025);
       const v=p.clone().addScaledVector(side,size*sin(a)).addScaledVector(vertical,size*cos(a));
       if(log&&i===0)v.addScaledVector(dir,-breakage[j]);
       const moss=cos(a)>.42&&sin(i*1.69+j*.79)>.18;
       const tint=moss?'#627439':j%4===0?'#463126':'#865437';
       const index=point(v.x,v.y,v.z,tint,(.64+.4*cos(a))*ribs[j],k/sides*(log?2:.59),t*(log?2.3:1));
       if(k&&i)quad(index-sides-2,index-sides-1,index-1,index);
     }
   }
   if(!log)return;
   const p=spine.getPoint(0),dir=spine.getTangent(0);
   const middle=point(p.x+dir.x*r,p.y+dir.y*r,p.z+dir.z*r,'#0d080a');
   for(let k=0;k<=sides;k++){
     const n=(start+k)*3;
     const x=p.x+(pos[n]-p.x)*.66,y=p.y+(pos[n+1]-p.y)*.66,z=p.z+(pos[n+2]-p.z)*.66;
     const rim=point(x,y,z,'#af804e',.6,x*4,y*4);
     const inside=point(x,y,z,'#231513',.35,x*4,y*4);
     if(k){quad(start+k-1,start+k,rim-2,rim);faces.push(middle,inside-2,inside);}
   }
 }
 function ruin(x,z,a,side,size){
   // Local +u follows the verge and +v reaches inward across the stones.
   const at=(u,v,h)=>[x+size*(sin(a)*u+side*cos(a)*v),z+size*(cos(a)*u-side*sin(a)*v),h*size];
   for(let j=0;j<8;j++){
     const [u,v]=at(j*.45,-.06,0);
     cushion(u,v,a,.76,.61,.124,'#392d24');
   }
   timber([at(0,0,.27),at(1,-.13,.24),at(2.2,.05,.18),at(3.7,-.28,-.08)],size*.39,true);
   timber([at(1.3,0,.23),at(1.64,-.34,.61),at(1.76,-.68,.82)],size*.16);
   for(const s of [-1,1]){
     timber([at(.6,0,.12),at(.38,.54,.06),at(.28+s*.47,.94,.12),at(.32+s*.78,1.32,.04),at(.17+s*1.27,1.6,-.02)],.18*size);
     timber([at(.3+s*.49,.94,.1),at(.38+s*.69,1.19,.096),at(.45+s*.53,1.54,.003)],.073*size);
   }
   // Dull, overlapping bracket fungi on the rotting side of the log.
   for(let j=0;j<7;j++){
     const [X,Z,h]=at(.31+j*.153,.268-.083*sin(j*.52),.33+.084*sin(j*2));
     const y=heightAt(X,Z)+h,w=size*(.095+.058*cos(j*4));
     const c=point(X,y,Z,'#653924');
     for(let k=0;k<=8;k++){
       const t=PI*k/8,u=cos(t)*w,v=sin(t)*w;
       const x=X+sin(a)*u+side*cos(a)*v,z=Z+cos(a)*u-side*sin(a)*v;
       const e=point(x,y+.018*sin(t),z,'#daa873');
       point(x,y-.012,z,'#945638');
       if(k){faces.push(c,e-2,e);quad(e-2,e-1,e,e+1);}
     }
   }
   for(let j=0;j<19;j++){
     const [u,v]=at(rand()*3.6,.17+rand()*.48,0);
     cushion(u,v,a,.32,.25,.15,choose(greens));
     if(j%2)sprig(u,v,heightAt(u,v)+.095,.24,7);
   }
 }
 ruin(8.48,34.72,-.08,-1,1);
 ruin(-2.67,29.1,-2.82,-1,.86);
 for(const {a,b,route} of routeSegments){
   if(!route.main||Math.hypot(b.x-a.x,b.z-a.z)<8||a.z>28)continue;
   const angle=Math.atan2(b.x-a.x,b.z-a.z),side=rand()<.5?-1:1;
   const x=a.x+(b.x-a.x)*.39-side*cos(angle)*1.73,z=a.z+(b.z-a.z)*.39+side*sin(angle)*1.73;
   if([0,1,2,3].every(d=>canPlantLandscape(x+sin(angle)*d,z+cos(angle)*d)&&!onGardenPath(x+sin(angle)*d,z+cos(angle)*d,.5)))
     ruin(x,z,angle,side,.73+rand()*.27);
 }

 const geo=new T.BufferGeometry();
 for(const [name,data,n] of [['position',pos,3],['uv',uv,2],['color',tints,3]])
   geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
 geo.setIndex(faces);geo.computeVertexNormals();
 const map=grain();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,roughness:1}));
 mesh.name='Moonbloom roots and undergrowth';mesh.raycast=()=>{};root.add(mesh);
}
