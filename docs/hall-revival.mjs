import * as T from 'three';
import {hallRestoration} from './hall-restoration.mjs';

export function hallRevival({scene,hall,dais,paint,view,applyFinish,reduced}){
 // Branching seams hug the inward faces of the eight capitals.
 const points=[];
 for(const side of [-1,1])for(const z of [-16,-8,0,16]){
  function vein(y,j){
   const a=-side*1.14+j+.05*Math.sin(y*8+z);
   return [side*9.4+.61*Math.sin(a),y,z+.61*Math.cos(a)];
  }
  for(let i=0;i<48;i++){
   const y=.67+i*.125;
   points.push(...vein(y,0),...vein(y+.125,0));
   if(i%6===0)for(const d of [-1,1])for(let k=0;k<5;k++)
    points.push(...vein(y+k*.085,d*k*.15),...vein(y+(k+1)*.085,d*(k+1)*.15));
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{rise:{value:0}},vertexShader:'varying float h;void main(){h=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float rise;varying float h;void main(){float d=rise*10.-h;gl_FragColor=vec4(1.,.63,.16,smoothstep(0.,.35,d)*(1.-smoothstep(.6,3.,d)));}'});
 const seams=new T.LineSegments(geo,mat),light=new T.PointLight(0xffc45a,0,8);
 seams.visible=light.visible=false;scene.add(seams,light);
 let dead=false;
 function animate(ms,draw){
  return new Promise(resolve=>{
   let start;
   function frame(now){
    if(dead)return resolve();
    start??=now;
    const t=reduced||document.hidden?1:Math.min(1,(now-start)/ms);
    draw(t);paint();
    if(t===1)resolve();else requestAnimationFrame(frame);
   }
   requestAnimationFrame(frame);
  });
 }
 function glow(t,x,y,z){
  light.visible=t>0&&t<1;light.position.set(x,y,z);
  light.intensity=27*Math.sin(Math.PI*t);
 }
 async function beat(name,from,to,ms){
  if(dead)return;
  view(name);
  let changed=false,glassStep=0;
  await animate(ms,t=>{
   const u=T.MathUtils.smoothstep(t,.16,.76);
   if(name==='renew'||name==='entrance'){
    seams.visible=t<1;mat.uniforms.rise.value=t;
    glow(t,-7.9,.9+6*u,.5);
    if(!changed&&name==='renew')hall.bees.set(from,u);
   }else if(name==='decree'){
    if(!changed)hall.banner.fall(u);
    glow(t,0,5,-21);
   }else if(name==='mosaic'){
    if(!changed&&from!==to)hall.mosaic.set(from+(to-from)*u);
    else hall.mosaic.animate(performance.now());
    glow(t,0,2,4);
   }else if(name==='machine'){
    dais.awaken(u);glow(t,0,4,-14);
   }else if(name==='scholars')glow(t,8,10,4);
   else if(name==='dome'){
    const step=Math.floor(u*5);
    if(to-from>.1&&step>glassStep&&step<5){
     glassStep=step;
     hall.source.userData.restoreGlass(from+(to-from)*step/5);
    }
    glow(t,0,10,0);
   }
   if(!changed&&u===1){
    changed=true;
    if(to!==from)applyFinish(to);
   }
  });
 }
 async function finale(){
  await beat('decree',.99,1,3300);
  await beat('mosaic',1,1,3900);
  await beat('machine',1,1,3000);
 }
 return {
  async win(wins,confirmed){
   if(!Number.isSafeInteger(wins)||wins>=100)return;
   const from=hallRestoration(wins).restored,to=hallRestoration(confirmed>wins?confirmed:wins+1).restored;
   if(reduced)return applyFinish(to);
   if(to===1)return finale();
   const focus=new Map([[25,'dome'],[50,'mosaic'],[63,'renew'],[75,'scholars'],[90,'mosaic']]);
   const shot=focus.get(wins+1);
   await beat(shot||'entrance',from,to,shot?3200:1750);
  },
  preview(){
   const ui=document.createElement('section');
   ui.id='revival';
   ui.innerHTML=`<style>
    body:has(#revival)>:not(#scene):not(#revival){display:none!important}
    #revival{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:6px;border:1px solid #b79255;border-radius:14px;background:#151122ee;box-shadow:0 4px 24px #0008}
    #revival button,#revival select{font:16px Georgia;border:1px solid #957745;border-radius:9px;background:#292137;color:#ffe7aa;padding:10px;min-height:44px;white-space:nowrap}
    #revival button{background:#ffdc92;color:#341e13;cursor:pointer}
    #revival :disabled{opacity:.65}
   </style><select aria-label="Hall view"><option value="entrance">Grand Hall</option><option value="dome">Dome</option><option value="renew">Guardian</option><option value="scholars">Scholars</option><option value="decree">Decree</option><option value="mosaic">Mosaic</option><option value="machine">Runes</option></select><button>Restore Hall</button>`;
   document.body.append(ui);
   const select=ui.querySelector('select'),button=ui.querySelector('button');
   select.onchange=()=>view(select.value);
   const reset=()=>{select.value='entrance';view('entrance');applyFinish(0)};
   reset();
   button.onclick=async()=>{
    if(button.textContent==='Reset'){reset();button.textContent='Restore Hall';return}
    select.disabled=button.disabled=true;ui.style.visibility='hidden';
    if(!reduced){
     view('entrance');
     await beat('entrance',0,.12,3000);
     await beat('dome',.12,.62,4000);
     await beat('renew',.62,.63,4000);
     await beat('scholars',.63,.75,3000);
     await beat('mosaic',.75,.99,3200);
     await finale();
    }else applyFinish(1);
    if(dead)return;
    select.value='entrance';view('entrance');button.textContent='Reset';
    select.disabled=button.disabled=false;ui.style.visibility='';
   };
  },
  dispose(){dead=true;scene.remove(light,seams);mat.dispose();geo.dispose()}
 };
}
