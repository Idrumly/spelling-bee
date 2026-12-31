import * as T from 'three';
import {glyphs} from './flower-art.mjs';
export function createEntryStand(m,grand=false){
 const root=new T.Group();root.name='testing-station';root.position.set(0,0,-7.7);
 const geometries=[],owned=[],textures=[],targets=[];
 const stone=m.stone.clone();stone.color.set('#d4c9df');stone.roughness=.72;owned.push(stone);
 const dark=m.purple.clone();dark.color.set('#443b51');dark.roughness=.8;owned.push(dark);
 const add=(g,mat,x,y,z,parent=root,action)=>{geometries.push(g);const o=new T.Mesh(g,mat);o.position.set(x,y,z);parent.add(o);if(action){o.userData.action=action;targets.push(o);}return o;};
 add(new T.CylinderGeometry(1,1.18,.24,6),stone,0,.12,0);
 // Keep the support below the low edge of the tilted tabletop; otherwise it cuts through R/S and their hit targets.
 add(new T.CylinderGeometry(.62,.84,1.4,6),stone,0,.915,0);
 const top=new T.Group();top.position.y=2.05;top.rotation.x=.42;root.add(top);
 let rims;
 const lacquer=grand?new T.MeshStandardMaterial({color:'#10354a',metalness:.39,roughness:.32}):stone;
 if(grand)owned.push(lacquer);
 add(new T.BoxGeometry(3.7,.23,2.85),lacquer,0,0,0,top);
 // The display and labels are actual mesh textures, never a DOM panel.
 function textureCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;textures.push(texture);return {canvas:c,ctx:c.getContext('2d'),texture};}
 const display=textureCanvas(1024,256),screenMat=new T.MeshBasicMaterial({map:display.texture});owned.push(screenMat);
 // Thin bronze profile and a polished ivory keyboard keep the controls legible in low light.
 const bronze=new T.MeshStandardMaterial({color:'#d49343',roughness:.34,metalness:.61,emissive:'#372010'});
 const ivory=new T.MeshStandardMaterial({color:'#ffefcb',roughness:.56});
 owned.push(bronze,ivory);
 add(new T.CylinderGeometry(1.07,1.09,.065,6),bronze,0,.196,0);
 add(new T.CylinderGeometry(.72,.76,.095,6),bronze,0,1.38,0);
 if(grand){
  for(const side of [-1,1]){
   add(new T.BoxGeometry(.032,.023,2.82),bronze,side*1.81,.12,0,top);
   add(new T.BoxGeometry(3.62,.023,.032),bronze,0,.12,side*1.39,top);
  }
  add(new T.BoxGeometry(.028,.017,2.67),bronze,1.15,.12,0,top);
  rims=new T.InstancedMesh(new T.CylinderGeometry(.258,.26,.015,6),bronze,5);
  geometries.push(rims.geometry);top.add(rims);
  for(let i=0;i<5;i++)rims.setMatrixAt(i,new T.Matrix4().makeTranslation(1.48,.126,-1.03+i*.46));
 }
 add(new T.BoxGeometry(3.75,.061,2.9),bronze,0,.035,0,top);
 add(new T.BoxGeometry(2.83,.028,.76),bronze,-.25,.105,-.94,top);
 const screen=add(new T.PlaneGeometry(2.75,.68),screenMat,-.25,.122,-.94,top,'type');screen.rotation.x=-Math.PI/2;
 let showSubmit=false;
 const buttons=[];
 for(const [i,label] of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',' ',"'"].entries())buttons.push({action:'key:'+label,label:label===' '?'␣':label,x:-1.4+(i%7)*.39,z:-.33+Math.floor(i/7)*.35,r:.195});
 for(const [i,kind] of ['hear','sentence','definition','partOfSpeech','wordHistory'].entries())buttons.push({action:'rune:'+kind,glyph:kind,x:1.48,z:-1.03+i*.46,r:.22});
 for(const [i,[action,label]] of [['shift','⇧'],['delete','⌫'],['clear','×'],['submit','✓'],['stop','Ⅱ'],['leave','↗']].entries())buttons.push({action,label,x:-1.35+i*.47,z:1.12,r:.205});
 const keyGeometry=new T.CylinderGeometry(1,1.04,1,6);geometries.push(keyGeometry);
 const keys=new T.InstancedMesh(keyGeometry,ivory,buttons.length);keys.userData.buttons=buttons;top.add(keys);targets.push(keys);
 const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),q=new T.Quaternion();
 const atlas=textureCanvas(1024,640),c=atlas.ctx,positions=[],uvs=[];
 buttons.forEach((b,i)=>{
  matrix.compose(pos.set(b.x,.168,b.z),q,scale.set(b.r,.09,b.r));keys.setMatrixAt(i,matrix);keys.setColorAt(i,new T.Color('#ffffff'));
  const col=i%8,row=Math.floor(i/8),cx=col*128+64,cy=row*128+64;c.fillStyle=b.glyph?'#d5ffde':'#211b29';c.strokeStyle='#d5ffde';
  if(b.glyph){c.save();c.translate(cx-40,cy-40);c.scale(2.5,2.5);c.lineWidth=2;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(glyphs[b.glyph].match(/d="([^"]+)"/)[1]));c.restore();}
  else{c.font='bold 64px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(b.label,cx,cy);}
  const r=b.r*.79,x=b.x,z=b.z,y=.216;positions.push(x-r,y,z-r,x-r,y,z+r,x+r,y,z-r,x-r,y,z+r,x+r,y,z+r,x+r,y,z-r);
  const u=col/8,v=1-row/5,du=1/8,dv=1/5;uvs.push(u,v,u,v-dv,u+du,v,u,v-dv,u+du,v-dv,u+du,v);
 });
 atlas.texture.needsUpdate=true;
 const labelGeo=new T.BufferGeometry();labelGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));labelGeo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));labelGeo.computeVertexNormals();geometries.push(labelGeo);
 const ink=new T.MeshBasicMaterial({map:atlas.texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});owned.push(ink);const labels=new T.Mesh(labelGeo,ink);labels.raycast=()=>{};top.add(labels);
 // One connected side shelf holds the pouch; the fee slot is in the same pedestal.
 add(new T.BoxGeometry(1.25,.2,1.15),stone,-2.27,2.04,-.12);
 add(new T.BoxGeometry(.65,.4,.5),stone,-1.77,1.87,-.12);
 const tray=add(new T.BoxGeometry(1.05,.04,.94),dark,-2.27,2.16,-.12,root,'scan');
 for(const x of [-2.8,-1.74])add(new T.BoxGeometry(.07,.62,.07),m.gold,x,2.48,-.52);
 add(new T.TorusGeometry(.53,.045,6,24,Math.PI),m.gold,-2.27,2.79,-.52);
 const pouchMat=new T.MeshStandardMaterial({color:'#644127',roughness:.95});owned.push(pouchMat);
 const pouch=add(new T.SphereGeometry(.29,12,8),pouchMat,-2.27,2.43,-.12,root,'scan');pouch.scale.set(1,.9,.75);pouch.visible=false;
 add(new T.BoxGeometry(.82,.07,.2),m.gold,-2.27,2.2,.29);
 add(new T.BoxGeometry(.65,.03,.065),dark,-2.27,2.245,.29,root,'scan');
 const plaque=textureCanvas(512,128),plaqueMat=new T.MeshBasicMaterial({map:plaque.texture});owned.push(plaqueMat);
 add(new T.PlaneGeometry(1.1,.3),plaqueMat,-2.27,1.85,.47,root,'scan');
 const glow=new T.MeshBasicMaterial({color:'#84edcf',transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide});owned.push(glow);
 const sweep=add(new T.PlaneGeometry(1.02,.9),glow,-2.27,2.2,-.12);sweep.raycast=()=>{};sweep.rotation.x=-Math.PI/2;sweep.visible=false;
 const coin=add(new T.CylinderGeometry(.12,.12,.045,6),m.gold,-2.27,2.8,.29);coin.raycast=()=>{};coin.rotation.x=Math.PI/2;coin.visible=false;
 let phase='idle',elapsed=0,last='',pressed=null,pressTime=0;
 function drawLines(ctx,text,x,y,width,lineHeight,max){const words=text.split(/\s+/);let line='',row=0;for(const word of words){if(ctx.measureText(line+word).width>width&&line){ctx.fillText(line,x,y+row++*lineHeight);line='';if(row>=max)return;}line+=word+' ';}if(row<max)ctx.fillText(line,x,y+row*lineHeight);}
 return {root,targets,screen,buttons,keys,get phase(){return phase;},get busy(){return ['payment','scanning'].includes(phase)||pressTime>0;},
  start(reduced=false){if(['payment','scanning'].includes(phase))return false;phase=reduced?'ready':'payment';elapsed=0;coin.visible=!reduced;pouch.visible=true;sweep.visible=false;return true;},
  press(action){if(pressTime>0){const b=buttons[pressed];matrix.compose(pos.set(b.x,.168,b.z),q,scale.set(b.r,.09,b.r));keys.setMatrixAt(pressed,matrix);keys.instanceMatrix.needsUpdate=true;}const i=buttons.findIndex(b=>b.action===action);if(i<0)return;pressed=i;pressTime=.16;},
  update(dt){if(pressTime>0){pressTime=Math.max(0,pressTime-dt);const b=buttons[pressed];matrix.compose(pos.set(b.x,pressTime>0?.14:.168,b.z),q,scale.set(b.r,.09,b.r));keys.setMatrixAt(pressed,matrix);keys.instanceMatrix.needsUpdate=true;}
   if(!['payment','scanning'].includes(phase))return;elapsed+=dt;
   if(phase==='payment'){coin.position.y=2.8-Math.min(1,elapsed/.65)*.55;if(elapsed>=.65){coin.visible=false;phase='scanning';elapsed=0;sweep.visible=true;}}
   else{sweep.position.y=2.2+Math.sin(Math.min(1,elapsed/2.2)*Math.PI)*.65;if(elapsed>=2.2){phase='ready';sweep.visible=false;}}
  },
  sync(state){const signature=JSON.stringify(state);if(signature===last)return;last=signature;
   const c=display.ctx;c.fillStyle='#192e2a';c.fillRect(0,0,1024,256);c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#efd8a1';c.font='42px Georgia';c.fillText(state.title||'The memory stone',25,37);
   showSubmit=!!state.canSubmit;
   c.font='40px system-ui';c.fillStyle='#d8e8d6';drawLines(c,showSubmit?'Press Enter or tap Submit':state.status||'',25,88,970,43,3);
   c.fillStyle='#fff5ca';c.font='50px Georgia';const answer=state.answer|| (state.typing?'│':'');c.fillText(answer.length>30?'…'+answer.slice(-30):answer,25,232,showSubmit?605:970);
   if(showSubmit){
    c.fillStyle='#ffda73';c.fillRect(650,134,364,114);
    c.fillStyle='#252011';c.font='bold 62px system-ui';c.fillText('✓ Submit',670,213,326);
   }
   display.texture.needsUpdate=true;
   plaque.ctx.fillStyle='#302d38';plaque.ctx.fillRect(0,0,512,128);plaque.ctx.fillStyle='#ffe5a0';plaque.ctx.font='32px Georgia';plaque.ctx.textAlign='center';plaque.ctx.fillText(state.fee||'5 HoneyHexes',256,53,480);plaque.ctx.font='25px system-ui';plaque.ctx.fillText(state.prepared?'Seeds remembered':'Seed scanner · coin slot',256,99,480);plaque.texture.needsUpdate=true;
   buttons.forEach((b,i)=>{const enabled=state.enabled?.includes(b.action),lit=state.lit===b.action;keys.setColorAt(i,new T.Color(showSubmit&&b.action==='submit'?'#ffcd50':state.guide&&['sentence','definition'].includes(b.glyph)?'#149871':lit?'#487d5a':b.glyph?(enabled?'#474052':'#302b39'):(enabled?'#ffffff':grand?'#dbcead':'#aca3ad')));});keys.instanceColor.needsUpdate=true;
  },
  hit(ray){const h=ray.intersectObject(root,true)[0];if(!h)return null;const action=h.object===screen&&showSubmit&&h.uv.x>=650/1024&&h.uv.y<=.5?'submit':h.object===keys?buttons[h.instanceId]?.action:h.object.userData.action;return {action,distance:h.distance};},
  constrain(position){const dx=position.x-root.position.x,dz=position.z-root.position.z;if(Math.abs(dx)<1.9&&Math.abs(dz)<1.35){if(Math.abs(dx)/1.9>Math.abs(dz)/1.35)position.x=root.position.x+Math.sign(dx||1)*1.9;else position.z=root.position.z+Math.sign(dz||1)*1.35;}},
  dispose(){rims?.dispose();keys.dispose();geometries.forEach(g=>g.dispose());owned.forEach(mat=>mat.dispose());textures.forEach(t=>t.dispose());}
 };
}
