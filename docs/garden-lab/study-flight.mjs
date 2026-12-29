import * as T from 'three';

// Positions are local to the rotated bookcase. Keep the map bound on its shelf.
const relics=[
 {name:'Photograph',title:'Two students',point:[.55,4.13,.67],eye:[.85,4.2,1.85],radius:.48,
  line:'Two hands wrote on the back. “Tansy and Boldwing.” Beneath it, “One more word before supper.”'},
 {name:'Map',title:'An unbroken seal',point:[1.77,2.77,.87],eye:[1.78,3.04,2.83],radius:.38,
  line:'The ribbon has faded everywhere except beneath the little brass bee. Someone tied this map up for safekeeping.'},
 {name:'Letter',title:'An unfinished letter',point:[.08,2.26,2.36],eye:[.08,3.22,3.05],radius:.34,
  line:'“Dear Tansy, I have finally found a word that will stump you. It is…”  The ink stops there.'},
 {name:'Hexagon',title:'The memory seal',point:[1.05,2.51,2.55],eye:[1.05,3.56,3.74],radius:.47,
  line:'A honeycomb of gold, worn smooth by a thousand touches.'}
];
export function exploreStudy({library,camera,memory,move,leave,replay,returning,canvas,reduced}){
 const ui=document.createElement('section');
 ui.id='study-flight';
 ui.innerHTML=`<style>
 body.flying-hall>:not(#scene):not(#study-flight):not(#library-memory):not(#library-notice){display:none!important}
 #study-flight{position:fixed;inset:0;pointer-events:none;z-index:24;color:#fff2ce;font:16px Georgia,serif}
 #study-flight [hidden]{display:none!important}
 #study-flight button,#study-flight article,#study-flight small{background:linear-gradient(#251c31ed,#120f1af5);border:1px solid #b7975f;border-radius:10px;box-shadow:0 3px 12px #0005;color:inherit;font:inherit;padding:10px 14px;line-height:1.3}
 #study-flight button{pointer-events:auto;min-height:44px;cursor:pointer;touch-action:none}
 #study-flight button:hover,#study-flight button:focus-visible,#study-flight button:active{color:#321e15;background:#ffe29e}
 #study-flight .edge{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;gap:6px;align-items:start}
 #study-flight small{font:14px system-ui}
 #study-flight .choices,#study-flight article{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);text-align:center}
 #study-flight .choices{display:flex;gap:6px;justify-content:center}
 #study-flight article{pointer-events:auto;width:min(88vw,440px);box-sizing:border-box;max-height:42dvh;overflow:auto}
 #study-flight strong{font-size:20px;color:#ffdb8b}
 #study-flight p{margin:7px 0 12px;line-height:1.35}
 #study-flight .pad{position:absolute;bottom:16px;left:14px;display:grid;grid-template-columns:repeat(3,44px);gap:3px}
 #study-flight .pad button{font-size:21px;padding:4px;user-select:none}
 #study-flight .pad button[data-move="r"],#study-flight .pad button[data-move="f"]{font-size:12px;padding:0;color:#ffde99;background:#35243a}
 #study-flight .gold{border-color:#ffe69d;color:#ffdf94}
 @media(min-width:950px) and (pointer:fine){#study-flight .pad{display:none}}
 @media(max-width:949px){#study-flight .choices{left:auto;transform:none;right:12px;max-width:calc(100vw - 174px);flex-wrap:wrap;justify-content:end}
 #study-flight button{padding:7px 10px;font-size:15px}#study-flight small{font-size:12px;padding:8px}}
 @media(max-width:550px){#study-flight .choices{display:grid;grid-template-columns:1fr 1fr;gap:3px}#study-flight button{font-size:13px;padding:6px}#study-flight article{bottom:10px}}
 </style>
 <div class="edge"><button data-home>Study</button><small>WASD to fly · R / F to rise or descend · Drag or use arrows to look</small><button data-leave></button></div>
 <div class="pad" aria-label="Flight controls"></div><div class="choices"></div>
 <article hidden aria-live="polite"><strong></strong><p></p><button data-play class="gold">Play memory</button> <button data-back>Back to flight</button></article>`;
 document.body.append(ui);document.body.classList.add('flying-hall');
 const get=s=>ui.querySelector(s),pad=get('.pad'),choices=get('.choices'),card=get('article'),edge=get('.edge');
 const home=get('[data-home]'),exit=get('[data-leave]'),play=get('[data-play]');
 const hint=get('small');
 if(matchMedia('(pointer:coarse)').matches)hint.textContent='Fly with the arrows · Drag to look';
 const timer=setTimeout(()=>hint.hidden=true,6500);
 const items=relics.map(r=>({...r,target:library.root.localToWorld(new T.Vector3(...r.point)),from:library.root.localToWorld(new T.Vector3(...r.eye))}));
 const desk=items[3].target;
 let selected=null,previous;
 const pose=()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,pitch:camera.rotation.x,yaw:camera.rotation.y,fov:camera.fov});
 function overview(){
  move({x:-6.48,y:12.1,z:5.06,yaw:1.37,pitch:-.26,fov:Math.max(54,2*Math.atan(.43/camera.aspect)*180/Math.PI)});
 }
 function back(){
  if(!selected)return;
  selected=null;card.hidden=true;edge.hidden=pad.hidden=false;
  move(previous);
 }
 function inspect(item){
  if(selected||memory.active)return;
  previous=pose();selected=item;
  const dir=item.target.clone().sub(item.from);
  move({...item.from,yaw:Math.atan2(-dir.x,-dir.z),pitch:Math.atan2(dir.y,Math.hypot(dir.x,dir.z))-(camera.aspect<.9?.12:.16),fov:Math.min(95,Math.max(54,2*Math.atan((item===items[1]?.56:.37)/camera.aspect)*180/Math.PI))});
  edge.hidden=pad.hidden=choices.hidden=true;card.hidden=false;
  get('strong').textContent=item.title;get('p').textContent=item.line;
  play.hidden=item!==items[3]||!memory.locked;
  if(item===items[3]&&!memory.locked)get('p').textContent='The seal is awake. The testing stone is ready.';
  (play.hidden?get('[data-back]'):play).focus({preventScroll:true});
 }
 for(const item of items){
  const b=document.createElement('button');b.textContent=item.name;
  if(item===items[3])b.className='gold';
  b.onclick=()=>inspect(item);choices.append(b);
 }
 for(const [key,icon,label] of [['r','Rise','Rise'],['w','↑','Forward'],['f','Down','Descend'],['a','←','Left'],['s','↓','Back'],['d','→','Right']]){
  const b=document.createElement('button');b.dataset.move=key;b.textContent=icon;b.setAttribute('aria-label',label);pad.append(b);
 }
 get('[data-back]').onclick=back;
 play.onclick=()=>{back();void memory.activate()};
 home.onclick=overview;exit.textContent=replay?'Watch again':returning?'Back to testing':'Return to garden';exit.onclick=leave;
 // Light catches on a fine thread from the aisle, over the stair, onto the seal.
 const curve=new T.CatmullRomCurve3([[0,1,14],[-3,1.4,15.4],[-6,4.8,12],[-7,9.1,8],[-8,9.25,5],[-9,10.2,3.6],desk.toArray()].map(v=>new T.Vector3(...v)));
 const gold=new T.MeshBasicMaterial({color:0xffca6a,transparent:true,opacity:.54,depthWrite:false,toneMapped:false});
 const route=new T.Mesh(new T.TubeGeometry(curve,96,.014,5),gold);
 const spark=new T.Mesh(new T.SphereGeometry(.054,8,6),new T.MeshBasicMaterial({color:0xfff5bc,toneMapped:false}));
 library.root.parent.add(route,spark);
 const hitPoint=new T.Vector3();
 function hit(ray){
  if(selected||memory.active||camera.position.distanceTo(desk)>8)return null;
  let distance=Infinity,found;
  for(const item of items){
   if(ray.ray.intersectSphere(new T.Sphere(item.target,item.radius),hitPoint)){
    const d=hitPoint.distanceTo(camera.position);
    if(d<distance){distance=d;found=item}
   }
  }
  return found?{action:found,distance}:null;
 }
 function update(now){
  const near=camera.position.distanceTo(desk)<8;
  choices.hidden=!!selected||!near;
  route.visible=memory.locked&&!selected;
  spark.visible=route.visible&&!reduced;
  if(spark.visible)curve.getPointAt((now%5600)/5600,spark.position);
 }
 update(0);canvas.focus({preventScroll:true});
 return {hit,inspect,update,back,overview,get focused(){return !!selected},dispose(){
  clearTimeout(timer);ui.remove();document.body.classList.remove('flying-hall');
  for(const obj of [route,spark]){obj.removeFromParent();obj.material.dispose();obj.geometry.dispose()}
 }};
}
