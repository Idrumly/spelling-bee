import * as T from 'three';
import {seals} from './lore-catalog.mjs';

// The two inner faces beside the entrance. Only redraw when the inscription changes.
export function installTablets(scene){
 const geometry=new T.PlaneGeometry(4.95,6.6);
 let last='';
 const tablets=[1,-1].map(side=>{
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=1024;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=2;
  const panel=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
  panel.position.set(side*6.15,4.18,23.61);panel.rotation.y=Math.PI;
  scene.add(panel);return panel;
 });
 function set(progress={found:[],mastered:[]}){
  const rows=seals(0,progress),key=JSON.stringify(rows);
  if(last===key)return;last=key;
  tablets.forEach(({material:{map}},side)=>{
   const c=map.image.getContext('2d');
   c.clearRect(0,0,768,1024);c.save();c.translate(384,0);
   const path=(d,fill,stroke,width=4)=>{
    const shape=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape)}
   };
   const gold=c.createLinearGradient(-330,100,330,860);
   ['#976439','#fcd983','#ad743c','#ffe3a3','#79502d'].forEach((v,i)=>gold.addColorStop(i/4,v));
   const stone=c.createLinearGradient(0,0,0,1024);
   stone.addColorStop(0,'#3b2139');stone.addColorStop(.55,'#22162b');stone.addColorStop(1,'#432940');
   const arch='M-342 910V290Q-342 140 0 22Q342 140 342 290V910L0 1002Z';
   path(arch,stone,gold,17);c.save();c.translate(0,34);c.scale(.94,.934);path(arch,null,gold);c.restore();
   c.textAlign='center';c.textBaseline='middle';
   for(let j=0;j<4;j++){
    const index=side*4+j,row=rows[index],lit=row.some(w=>w.gold);
    c.save();c.translate(0,338+160*j);
    for(const dir of [-1,1]){
     c.save();c.scale(dir,1);
     path('M31 -77H246L274 -48V47L246 77H31M247 -77L274 -77V-50',null,lit?gold:'#775646',3);
     c.restore();
    }
    c.save();c.translate(0,-77);
    path('M-28 0L-14 -23H14L28 0L14 23H-14Z',lit?gold:'#281829',gold,3);
    c.font='bold 22px Georgia';c.fillStyle=lit?'#381f16':'#dbb477';
    c.fillText(['I','II','III','IV','V','VI','VII','VIII'][index],0,2);c.restore();
    if(!row.length)path('M0 -23L12 0 0 23 -12 0ZM-16 0H-86M16 0H86',null,'#8f6a54');
    row.forEach(({word,gold},i)=>{
     c.shadowBlur=gold?24:0;c.shadowColor='#ff9300';c.fillStyle=gold?'#fff1a6':'#b8a8b6';
     c.font='bold '+(row.length===1?68:47)+'px Georgia';
     c.fillText(word,0,row.length===1?0:i*52-26,487);
    });
    c.restore();
   }
   path('M0 72L22 106 0 140 -22 106Z',gold);
   for(const dir of [-1,1]){
    c.save();c.scale(dir,1);
    path('M28 114Q97 49 99 116Q64 148 28 114M43 132Q91 125 74 155Z',null,gold,6);
    c.restore();
   }
   c.fillStyle=gold;c.font='bold 42px Georgia';c.fillText(side?'APPRENTICE':'WORDS OF THE',0,200);
   c.restore();map.needsUpdate=true;
  });
 }
 return {set,hide(value){for(const t of tablets)t.visible=!value},dispose(){
  geometry.dispose();for(const t of tablets){t.material.map.dispose();t.material.dispose();scene.remove(t)}
 }};
}
