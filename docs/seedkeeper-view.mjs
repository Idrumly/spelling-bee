import * as T from 'three';
import {createMemorySeed} from './memory-seed-model.mjs';
import {disposePlant} from './garden-models.mjs';
export function createSeedkeeperView(host,word){
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');let renderer;
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});}catch{return {sync(){},async collect(){},dispose(){}};}
 host.textContent='';host.append(canvas);renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(160,170,false);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,160/170,.01,5),seed=createMemorySeed(word);camera.position.set(0,.05,1.1);camera.lookAt(0,0,0);scene.add(seed,new T.HemisphereLight('#fff1c0','#4a3a69',3));const light=new T.DirectionalLight('#a3ffe1',3);light.position.set(1,2,2);scene.add(light);
 let frame=0,gone=false,target=0,progress=0,earned=false,ready=false,last=0,flight=null,wrapper=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(t){frame=0;if(gone||document.hidden)return;const dt=Math.min(.05,Math.max(0,(t-last)/1000||0));last=t;
  progress=reduced.matches?target:T.MathUtils.lerp(progress,target,1-Math.exp(-dt*6));if(Math.abs(progress-target)<.002)progress=target;
  seed.userData.setProgress(progress);seed.visible=!earned||!!flight;seed.position.y=ready&&!flight?.04+(!reduced.matches?Math.sin(t*.002)*.012:0):0;seed.rotation.y=reduced.matches?0:t*.0005;renderer.render(scene,camera);
  if((!reduced.matches&&!earned)||progress!==target||flight)frame=requestAnimationFrame(draw);
 }
 function wake(){if(!frame&&!gone&&!document.hidden)frame=requestAnimationFrame(draw);}
 function visibility(){cancelAnimationFrame(frame);frame=0;last=0;if(document.hidden)flight?.finish();wake();}
 document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',visibility);wake();
 return {
  sync(p,e,r=false){target=p;earned=e;ready=r;last=0;wake();},
  async collect(destination){
   if(gone||reduced.matches||!destination||document.hidden)return;
   const from=canvas.getBoundingClientRect(),to=destination.getBoundingClientRect();if(!from.width||!to.width)return;
   host.style.minHeight=from.height+'px';wrapper=document.createElement('div');wrapper.className='seed-in-flight';wrapper.setAttribute('aria-hidden','true');Object.assign(wrapper.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});document.body.append(wrapper);wrapper.append(canvas);canvas.style.width='100%';canvas.style.height='100%';
   const dx=to.left+to.width/2-from.left-from.width/2,dy=to.top+to.height*.45-from.top-from.height/2;
   flight=wrapper.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate(0,-65px) scale(1.1)',opacity:1,offset:.3},{transform:'translate('+dx+'px,'+dy+'px) scale(.16)',opacity:.1}],{duration:1200,easing:'cubic-bezier(.35,0,.25,1)',fill:'forwards'});wake();
   try{await flight.finished;}catch{}finally{flight=null;wrapper?.remove();wrapper=null;if(!gone){host.append(canvas);host.style.removeProperty('min-height');canvas.style.removeProperty('width');canvas.style.removeProperty('height');wake();}}
  },
  dispose(){gone=true;host.style.removeProperty('min-height');flight?.cancel();wrapper?.remove();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',visibility);disposePlant(scene);renderer.dispose();canvas.remove();}
 };
}
