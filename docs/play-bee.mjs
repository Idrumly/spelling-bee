import * as T from 'three';
import {GLTFLoader} from './vendor/three-addons-0.187.0.mjs';
const canvas=document.getElementById('bee'),button=document.getElementById('motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,30);camera.position.set(0,1.2,6);camera.lookAt(0,1.1,0);
scene.add(new T.HemisphereLight(0xfff5dd,0x584867,3));const light=new T.DirectionalLight(0xffdca5,4);light.position.set(3,5,4);scene.add(light);
const rim=new T.DirectionalLight(0xb8cfff,3);rim.position.set(-3,2,-2);scene.add(rim);
let model,paused=reduced.matches,last=0;function label(){button.textContent=paused?'Animate Sp’lling':'Pause bee animation';button.setAttribute('aria-pressed',String(!paused));}label();button.onclick=()=>{paused=!paused;label();};reduced.addEventListener('change',e=>{paused=e.matches;label();});
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
try{const gltf=await new GLTFLoader().loadAsync('/spelling-bee/assets/good-bees/splling-v1.glb');model=gltf.scene;const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),scale=2.3/bounds.getSize(new T.Vector3()).y;model.scale.setScalar(scale);model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);const group=new T.Group();group.add(model);model=group;scene.add(model);}catch{document.getElementById('bee-caption').textContent='Your adventure is ready, even if Sp’lling is camera-shy.';button.hidden=true;}
renderer.setAnimationLoop(ms=>{if(document.hidden||ms-last<33)return;last=ms;const t=ms/1000;if(model){model.position.y=paused?0:Math.sin(t*1.7)*.08;model.rotation.y=paused?0:Math.sin(t*.45)*.16;model.traverse(o=>{const w=o.morphTargetInfluences;if(w){w[0]=paused?0:Math.sin(t*26)*.8;w[1]=paused?0:Math.sin(t*26+.18)*.8;w[2]=paused?0:Math.sin(t*1.3)*.18;}});}renderer.render(scene,camera);});
window.addEventListener('pagehide',()=>{observer.disconnect();renderer.setAnimationLoop(null);renderer.dispose();});
