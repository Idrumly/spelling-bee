import * as T from 'three';

// Small reusable painted maps: no added lights, giant image downloads, or live noise.
export function hutchMaterials(base){
 let seed=417;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;},textures=[],owned=[];
 function texture(kind){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');
  c.fillStyle=kind==='earth'?'#766558':kind==='wood'?'#64503b':'#c8c2b2';c.fillRect(0,0,512,512);
  for(let i=0;i<150;i++){
   const x=rand()*512,y=rand()*512,r=10+rand()*65,g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,kind==='plaster'?'#77695422':'#342c2428');g.addColorStop(1,'#342c2400');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for(let i=0;i<22000;i++){c.fillStyle=rand()>.5?'#fff6da18':'#332a2420';c.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2);}
  if(kind!=='wood'){
   for(let i=0;i<135;i++){
    const x=rand()*512,y=rand()*512,r=4+rand()*24;
    for(let j=0;j<92;j++){
     const a=rand()*6.28,d=r*rand(),w=.3+rand()*1.7;
     c.fillStyle=j%4?'#331f1740':'#f8e0b873';c.fillRect(x+d*Math.cos(a),y+d*Math.sin(a),w,w*.83);
    }
   }
  }
  if(kind==='plaster'){
   for(let i=0;i<15;i++){let x=rand()*512,y=rand()*512;c.strokeStyle='#48352960';c.lineWidth=.8;c.beginPath();c.moveTo(x,y);for(let j=0;j<5;j++){x+=(rand()-.5)*16;y+=4+rand()*10;c.lineTo(x,y);}c.stroke();}
  }
  if(kind==='wood')for(let i=0;i<170;i++){const y=rand()*512;c.strokeStyle=rand()>.5?'#aa8a5540':'#261f1940';c.lineWidth=.5+rand()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(160,y-5,350,y+5,512,y);c.stroke();}
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='earth'?5:kind==='wood'?3:2,kind==='earth'?9:2);textures.push(t);return t;
 }
 const plaster=texture('plaster'),earth=texture('earth'),grain=texture('wood');
 const make=(color,map,bumpScale=.025)=>{const m=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale,roughness:1,metalness:0,envMapIntensity:.1});owned.push(m);return m;};
 const stone=make('#eee9da',plaster),purple=make('#827b70',plaster),gold=make('#74654b',plaster),soil=make('#bca9a5',earth,.07),wood=make('#a69983',grain,.035);
 return {...base,stone,purple,gold,soil,wood,dispose(){owned.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}};
}
