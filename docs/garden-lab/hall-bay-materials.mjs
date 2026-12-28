import * as T from 'three';
export async function bayMaterials(renderer){
 const textures=[];let seed=172;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 function canvas(w,h,draw,color=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());textures.push(t);return t;}
 let marble;try{marble=await new T.TextureLoader().loadAsync('assets/hall/ivory-marble.webp');marble.colorSpace=T.SRGBColorSpace;textures.push(marble);}catch{marble=canvas(256,256,(c,w,h)=>{c.fillStyle='#d0c0ad';c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.strokeStyle='#86718444';c.beginPath();c.moveTo(rand()*w,0);c.bezierCurveTo(rand()*w,h*.3,rand()*w,h*.6,rand()*w,h);c.stroke();}});}
 marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const floor=canvas(1024,1024,(c,w,h)=>{c.fillStyle='#6b5b68';c.fillRect(0,0,w,h);const size=16;for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){const dx=(x-w/2)/w,dy=(y-h/2)/h,r=Math.hypot(dx,dy),petal=Math.cos(Math.atan2(dy,dx)*6),gold=r<.21&&r>.11&&petal>.1;const v=rand()*14;c.fillStyle=gold?'hsl(40 42% '+(54+v)+'%)':'hsl(282 16% '+(31+v)+'%)';c.fillRect(x+1+rand(),y+1+rand(),size-2-rand(),size-2-rand());c.fillStyle='#fff4d00c';c.fillRect(x+2,y+2,size-4,1);}
 c.strokeStyle='#cfb477';c.lineWidth=10;c.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3;c.lineTo(w/2+Math.cos(a)*w*.47,h/2+Math.sin(a)*h*.47);}c.stroke();});
 const normal=canvas(1024,1024,(c,w,h)=>{c.fillStyle='rgb(128,128,255)';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){c.fillStyle='rgb(100,128,245)';c.fillRect(x,y,2,16);c.fillStyle='rgb(150,128,245)';c.fillRect(x+14,y,2,16);c.fillStyle='rgb(128,105,245)';c.fillRect(x,y,16,2);c.fillStyle='rgb(128,150,245)';c.fillRect(x,y+14,16,2);}},false);
 const rough=canvas(256,256,(c,w,h)=>{for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){const v=105+Math.floor(rand()*60);c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(x,y,4,4);}},false);
 const trim=canvas(1024,128,(c,w,h)=>{c.fillStyle='#f5e3b0';c.fillRect(0,0,w,h);for(let i=0;i<7000;i++){c.fillStyle=rand()>.5?'#fff1bd15':'#70542612';c.fillRect(rand()*w,rand()*h,1+rand()*5,1);}for(const y of [8,18,110,120]){c.fillStyle=y%4?'#b28a42':'#fff0bd';c.fillRect(0,y,w,3);}for(let x=32;x<w;x+=64){c.strokeStyle='#a37c36';c.lineWidth=3;c.beginPath();for(let i=0;i<=6;i++){const a=i*Math.PI/3;c.lineTo(x+Math.cos(a)*22,64+Math.sin(a)*22);}c.stroke();}});
 const env=canvas(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#aca5bb');g.addColorStop(.5,'#786a80');g.addColorStop(1,'#302633');c.fillStyle=g;c.fillRect(0,0,w,h);for(const x of [45,160,295,410]){const glow=c.createRadialGradient(x,100,2,x,100,65);glow.addColorStop(0,'#fff0b8');glow.addColorStop(.35,'#b5a17c');glow.addColorStop(1,'#796b8000');c.fillStyle=glow;c.fillRect(x-65,35,130,130);}});env.mapping=T.EquirectangularReflectionMapping;const gen=new T.PMREMGenerator(renderer),environment=gen.fromEquirectangular(env);gen.dispose();
 const material=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.65,...extra});
 const purple=material('#654576',{map:marble,roughness:.26,envMapIntensity:.85}),stone=material('#e7d7b9',{map:marble}),gold=material('#ffe0a0',{map:trim,metalness:.9,roughness:.22,envMapIntensity:1.65}),tile=material('#ffffff',{map:floor,normalMap:normal,normalScale:new T.Vector2(.32,.32),roughnessMap:rough,roughness:.8,envMapIntensity:.85});
 // Reusable restoration control: 0 is tarnished, 1 is the restored finish.
 const setGoldRestoration=(amount=1)=>{
  const t=T.MathUtils.clamp(amount,0,1);
  gold.color.copy(new T.Color('#79633e')).lerp(new T.Color('#ffe0a0'),t);
  gold.roughness=T.MathUtils.lerp(.78,.22,t);
  gold.metalness=T.MathUtils.lerp(.65,.9,t);
  gold.envMapIntensity=T.MathUtils.lerp(.45,1.65,t);
 };
 setGoldRestoration(1);
 // Opaque encaustic-wax panels: baked warmth, without transmission or extra lights.
 const waxMap=canvas(512,512,(c,w,h)=>{
  const g=c.createRadialGradient(w*.48,h*.52,15,w*.5,h*.5,340);
  g.addColorStop(0,'#ffdc79');g.addColorStop(.45,'#d9932e');g.addColorStop(1,'#794013');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<9000;i++){c.fillStyle=rand()>.5?'#fff2b013':'#7539100e';c.fillRect(rand()*w,rand()*h,1+rand()*6,1+rand()*3);}
  for(let i=0;i<28;i++){c.strokeStyle='#ffdc8a10';c.lineWidth=2+rand()*8;c.beginPath();c.moveTo(0,rand()*h);c.bezierCurveTo(w*.3,rand()*h,w*.7,rand()*h,w,rand()*h);c.stroke();}
 });
 const wax=material('#ffffff',{map:waxMap,roughness:.7,emissive:'#ffbe60',emissiveMap:waxMap,emissiveIntensity:.35});
 const ivory=tile.clone();ivory.color.set('#e4cba1');ivory.map=marble;ivory.roughness=.95;
 // Broad, soft sunlight keeps the mosaic's grout as the only floor grid.
 const sunlight=canvas(512,512,(c,w,h)=>{
  c.clearRect(0,0,w,h);
  const g=c.createRadialGradient(w/2,h/2,30,w/2,h/2,270);
  g.addColorStop(0,'#ffd68b60');g.addColorStop(1,'#ffd68b00');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
  const shadow=canvas(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'#20142499');g.addColorStop(1,'#20142400');c.fillStyle=g;c.fillRect(0,0,w,h);});
 const sky=canvas(512,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#756c99');g.addColorStop(.65,'#d5c5cf');g.addColorStop(1,'#9880aa');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ead8cf';c.beginPath();c.arc(340,160,90,0,7);c.fill();for(let i=0;i<5;i++){c.fillStyle=['#b8a3bd','#a38bad','#8f789e','#796c8e','#625773'][i];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=16)c.lineTo(x,350+i*30+Math.sin(x*.012+i)*25);c.lineTo(w,h);c.fill();}});
 return {wax,setGoldRestoration,purple,stone,gold,tile,ivory,environment,sky,sunlight,shadow,material,textures};
}
