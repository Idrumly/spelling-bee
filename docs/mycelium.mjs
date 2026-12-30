import {firstLight,doorLight,tendril,flood,breach,pulses} from './sacrifice-timing.mjs?v=grand-1';
import * as T from 'three';

// Draw one colony. Its reflection on the wall follows the same growing tips.
export function colony(root,wall,rand){
 const plane=new T.PlaneGeometry(5.98,5.98);
 function layer(parent,x,y,z){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=768;
  const map=new T.CanvasTexture(canvas);
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const mesh=new T.Mesh(plane,mat);parent.add(mesh);mesh.position.set(x,y,z);
  return mesh;
 }
 const bed=layer(root,0,1.29,0),echo=layer(wall,0,3.28,-19.39);
 bed.rotation.x=-Math.PI/2;echo.scale.x=-1;
 const glow=new T.PointLight(0xffca67,0,7);glow.position.y=2.45;root.add(glow);
 const strokes=[];
 function thread(x,y,a,count,width,start,leader=false){
  const direction=a;
  for(let i=0;i<count;i++){
   a+=(rand()-.5)*.64+(direction-a)*.13;
   const nx=x+Math.cos(a)*7,ny=y+Math.sin(a)*7;
   if(Math.hypot(nx-384,ny-384)>369)break;
   strokes.push({x,y,nx,ny,w:width*(1-.62*i/count),at:leader&&i<26?(i/25-1)*tendril:start+i,node:rand()<.055});
   x=nx;y=ny;
   if(width>1.55&&i%6===3)thread(x,y,a+(rand()<.5?-1:1)*(.52+rand()*.95),Math.floor(count*.48),width*.52,start+i+1);
  }
 }
 for(let i=0;i<12;i++)thread(384,384,i*Math.PI/6+rand()*.19,65,4.2,i*1.4,i===0);
 strokes.sort((a,b)=>a.at-b.at);
 // Each surface accumulates the same strokes on its own clock.
 const last=strokes.at(-1).at;
 function growth(mesh,start){
  const map=mesh.material.map,c=map.image.getContext('2d');
  c.lineCap='round';
  const halo=c.createRadialGradient(384,384,0,384,384,350);
  halo.addColorStop(0,'#ffbc4499');halo.addColorStop(1,'#ef8a1000');
  let index=0;
  return t=>{
   if(t<start||index===strokes.length)return;
   const elapsed=t-start-tendril;
   const u=Math.min(1,elapsed/flood);
   const progress=elapsed<0?elapsed:last*(Math.expm1(2.1*u)/Math.expm1(2.1));
   const before=index;
   while(index<strokes.length&&strokes[index].at<=progress){
    const {x,y,nx,ny,w,node}=strokes[index++];
    c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);
    for(const [scale,color] of [[8,'#ffa02012'],[3,'#ffbd4159'],[1,'#fff9de']]){
     c.lineWidth=w*scale;c.strokeStyle=color;c.stroke();
    }
    if(node){c.fillStyle='#fff6c6';c.beginPath();c.arc(nx,ny,w*1.45,0,Math.PI*2);c.fill()}
   }
   if(index!==before){
    if(index===strokes.length){c.fillStyle=halo;c.fillRect(0,0,768,768)}
    map.needsUpdate=true;
   }
  };
 }
 const growBed=growth(bed,firstLight),growDoor=growth(echo,doorLight);
 function frame(t){
  bed.visible=t>=firstLight&&t<breach+4.5;echo.visible=t>=doorLight&&t<breach+.23;
  glow.intensity=0;
  if(!bed.visible)return;
  growBed(t);
  if(echo.visible)growDoor(t);
  const smooth=T.MathUtils.smoothstep;
  const beat=at=>smooth(t,at-.39,at)*(1-smooth(t,at,at+.58));
  const pulse=.44*beat(pulses[0])+.72*beat(pulses[1])+beat(pulses[2]);
  bed.material.opacity=(.66+pulse)*smooth(t,firstLight,firstLight+.38);
  echo.material.opacity=(.57+pulse)*smooth(t,doorLight,doorLight+.38)*(1-smooth(t,breach,breach+.23));
  glow.intensity=(5+32*pulse)*smooth(t,firstLight,firstLight+tendril+flood);
  return pulse;
 }
 return {frame,dispose(){
  for(const mesh of [bed,echo,glow])mesh.removeFromParent();
  glow.dispose();plane.dispose();bed.material.map.dispose();echo.material.map.dispose();bed.material.dispose();echo.material.dispose();
 }};
}
