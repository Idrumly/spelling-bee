import * as T from 'three';
// A reusable opening bud: animate transforms, never regenerate assets per visit.
export function createFlowerAwakening({height=2.35,color='#526d3b',edge='#97565a',count=7,sepals=true,shrink=.55}={}){
 const root=new T.Group(),petals=[],materials=[],vertices=[],indices=[],colors=[],uvs=[];
 // A small shared botanical texture adds fine branching veins without more geometry.
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#a5ad92';ctx.fillRect(0,0,256,512);
 let seed=713;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<9000;i++){ctx.fillStyle=random()>.5?'#d4c9a022':'#274b3522';ctx.fillRect(random()*256,random()*512,1+random()*3,1+random()*3);}
 ctx.lineCap='round';
 function vein(x,y,endX,endY,width){ctx.lineWidth=width;ctx.strokeStyle='#dfc786';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x,endY+25,endX,endY);ctx.stroke();}
 vein(128,512,128,0,2.5);
 for(let y=45;y<510;y+=35)for(const direction of [-1,1]){const endY=y-55;vein(128,y,128+direction*124,endY,1);for(let j=1;j<5;j++)vein(128+direction*j*23,y-j*9,128+direction*(j*23+20),y-j*9-30,.5);}
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const a=new T.Color(color),b=new T.Color(edge),rows=40,cols=20;
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
  const t=y/rows,u=x/cols,angle=(u-.5)*Math.PI*2/count*1.28;
  // Broad low shoulders, a rounded crown and sealed tips: a bulb, not a tall capsule.
  const belly=Math.pow(Math.max(0,Math.sin(Math.PI*t)),.56);
  const rib=1+.035*Math.cos((u-.5)*Math.PI*8)*Math.sin(Math.PI*t);
  const radius=belly*height*.48*(1-.2*t)*rib;
  vertices.push(Math.sin(angle)*radius,t*height,Math.cos(angle)*radius);
  uvs.push(u,t);
  const vein=Math.exp(-Math.pow((u-.5)*32,2))*.2+Math.pow(Math.abs(Math.sin(u*Math.PI*8+t*11)),28)*.08;
  const mottling=(Math.sin(u*77+t*39)*Math.sin(t*93-u*17)+1)*.06;
  const c=a.clone().lerp(b,Math.min(1,Math.pow(Math.abs(u-.5)*2,4)*.55+t*.2+mottling)).lerp(new T.Color('#a5aa60'),vein);colors.push(c.r,c.g,c.b);
  if(y<rows&&x<cols){const i=y*(cols+1)+x;indices.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);}
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 for(let i=0;i<count;i++){
  const pivot=new T.Group();pivot.rotation.y=i*Math.PI*2/count;root.add(pivot);
  const hinge=new T.Group();pivot.add(hinge);
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:texture,bumpMap:texture,bumpScale:.008,roughness:.76,side:T.DoubleSide,emissive:'#c08430',emissiveIntensity:.015});materials.push(mat);
  const petal=new T.Mesh(geometry,mat);petal.castShadow=true;petal.receiveShadow=true;hinge.add(petal);petals.push(hinge);
 }
 // Permanent low sepals make the closed silhouette read as a rooted living plant.
 const leafMaterial=new T.MeshStandardMaterial({color:'#405a38',vertexColors:true,roughness:.87,side:T.DoubleSide});
 materials.push(leafMaterial);
 for(let i=0;i<(sepals?count:0);i++){
  const pivot=new T.Group();pivot.rotation.y=(i+.5)*Math.PI*2/count;root.add(pivot);
  const leaf=new T.Mesh(geometry,leafMaterial);leaf.scale.set(.85,.45,.65);leaf.rotation.x=1.12;leaf.position.y=.16;leaf.castShadow=true;leaf.receiveShadow=true;pivot.add(leaf);
 }
 let progress=0,target=0,last=null;
 const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
 return {root,get progress(){return progress;},get moving(){return Math.abs(progress-target)>.0001;},
  setAwake(value){target=value?1:0;},
  update(time,{motion=true,near=false}={}){
   const dt=last===null?0:Math.max(0,Math.min(.05,time-last));last=time;
   progress=motion?T.MathUtils.clamp(progress+Math.sign(target-progress)*Math.min(Math.abs(target-progress),dt/2.8),0,1):target;
   petals.forEach((p,i)=>{p.rotation.x=smooth((progress-i*.025)/.8)*1.16;p.scale.setScalar(1-progress*shrink);materials[i].emissiveIntensity=near?.16:.015;});
   return smooth((progress-.4)/.6);
  },dispose(){geometry.dispose();texture.dispose();materials.forEach(m=>m.dispose());root.clear();}
 };
}

