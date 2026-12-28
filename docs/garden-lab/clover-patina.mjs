import {lightFalloff} from './clover-garden.mjs';
import * as T from 'three';

function randomStream(){
 let n=1756;
 return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
function paint(size,draw){
 const c=document.createElement('canvas');
 c.width=c.height=size;
 draw(c.getContext('2d'),randomStream());
 const map=new T.CanvasTexture(c);
 map.colorSpace=T.SRGBColorSpace;
 return map;
}

// Irregular furrows in a single repeatable tile, shared by the bark and sawn lumber.
export function oldTimber(){
 const map=paint(512,(ctx,rand)=>{
   ctx.fillStyle='#986343';ctx.fillRect(0,0,512,512);
   const grain=(x,y)=>x+8*Math.sin(.022*x+.012*y)+3*Math.cos(.072*x-.025*y)+2*Math.sin(.072*y+x*.06);
   for(let layer=0;layer<3;layer++){
     const step=[24,6,1.3][layer];
     for(let i=-25;i<540;i+=step){
       const x=i+rand()*step,y0=layer?rand()*780-300:-10;
       const end=layer?y0+45+rand()*385:524;
       const w=step*(.26+rand()*.8);
       ctx.beginPath();
       for(let y=y0;y<end;y+=5)ctx.lineTo(grain(x,y)+rand()*1.6,y);
       ctx.strokeStyle=rand()<.53?'#2d1820':'#ffd89a';
       ctx.globalAlpha=.12+rand()*.34;ctx.lineWidth=w;ctx.stroke();
       if(layer===0){
         ctx.strokeStyle='#25141b';ctx.lineWidth=3;ctx.globalAlpha=.7;ctx.stroke();
         ctx.translate(3,0);ctx.strokeStyle='#e29959';ctx.lineWidth=1.6;ctx.stroke();ctx.translate(-3,0);
       }
     }
   }
   for(let i=0;i<14;i++){
     const x=rand()*512,y=rand()*512;
     for(let k=4;k>0;k--){
       ctx.beginPath();ctx.ellipse(x,y,2*k,6*k,.12,0,Math.PI*2);
       ctx.strokeStyle=k%2?'#301720':'#efbd85';ctx.lineWidth=1.6;ctx.stroke();
     }
   }
   for(let i=0;i<25000;i++){
     ctx.fillStyle=i%2?'#ffd293':'#140f17';ctx.globalAlpha=rand()*.36;
     ctx.fillRect(rand()*512,rand()*512,1,1+rand()*4);
   }
 });
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
 return map;
}

export function abandonedWorkshop(walls,desk){
 const rand=randomStream();
 const silk=paint(512,(c,r)=>{
   c.strokeStyle='#dedfe2';c.lineWidth=1.75;
   const spokes=Array.from({length:11},(_,i)=>i*Math.PI/20+(i%10?r()*.088:0));
   const point=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
   for(const a of spokes){
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(...point(a+.04,235),...point(a,500));c.stroke();
   }
   for(let d=30;d<465;d+=21+r()*40){
     for(let j=1;j<spokes.length;j++){
       if(r()<.12)continue;
       const a=spokes[j-1],b=spokes[j];
       c.beginPath();c.moveTo(...point(a,d));c.quadraticCurveTo(...point((a+b)/2,d*(.78+r()*.15)),...point(b,d));c.stroke();
     }
   }
 });
 const web=new T.MeshBasicMaterial({map:silk,transparent:true,opacity:.59,side:T.DoubleSide,depthWrite:false});
 function cobweb(p,x,y,z,w,h){
   const mesh=new T.Mesh(new T.PlaneGeometry(1,1),web);
   mesh.scale.set(w,h,1);mesh.position.set(x+w/2,y-h/2,z);
   mesh.raycast=()=>{};p.add(mesh);
 }
 cobweb(walls,2.72,3.12,-2.06,-1.15,1.1);
 cobweb(walls,-2.65,3.78,-1.96,1.63,1.31);
 cobweb(desk,-2.79,2.39,1.15,1.22,.77);
 cobweb(desk,2.82,1.57,1.12,-.76,.56);
 cobweb(desk,2.27,1.06,-.27,-1.25,.88);
 const halo=lightFalloff(),lamps=[];
 // Soft spill without adding lights to every shader in the garden.
 for(const x of [-1.99,0,1.99]){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color:x?'#ff9836':'#ffb248',blending:T.AdditiveBlending,opacity:x?.74:.45,depthWrite:false}));
   sprite.position.set(x||.54,x?2.8:2.5,x?-2.91:1.52);sprite.scale.setScalar(x?2.6:3.2);
   sprite.raycast=()=>{};walls.add(sprite);if(x)lamps.push(sprite);
 }
 const shadow=new T.MeshBasicMaterial({map:halo,color:0x100819,transparent:true,opacity:.96,depthWrite:false});
 for(const [x,y,z,w,d] of [[0,.027,.47,8,3.7],[1.24,.028,-.57,1.42,1.1],[-1.78,1.244,.12,2.5,1.16]]){
   const shade=new T.Mesh(new T.PlaneGeometry(w,d),shadow);
   shade.rotation.x=-Math.PI/2;shade.position.set(x,y,z);shade.raycast=()=>{};desk.add(shade);
 }
 const motes=[];
 for(let i=0;i<130;i++)motes.push(rand()*4.9-2.45,.45+rand()*3,rand()*2.9-1.7);
 const dust=new T.BufferGeometry();
 dust.setAttribute('position',new T.Float32BufferAttribute(motes,3));
 const points=new T.Points(dust,new T.PointsMaterial({map:halo,color:'#ffdfaa',size:.054,transparent:true,opacity:.64,depthWrite:false}));
 points.raycast=()=>{};walls.add(points);
 return t=>{
   points.position.set(.065*Math.sin(.52*t),.078*Math.sin(.39*t),.04*Math.cos(.51*t));
   for(let i=0;i<lamps.length;i++){
     const a=t*(1+i*.13)+i*4;
     const strength=.09*Math.sin(3*a)+.046*Math.sin(7.7*a)+.025*Math.sin(13*a);
     lamps[i].material.opacity=.74+strength;
     lamps[i].scale.setScalar(2.6+strength);
   }
 };
}
