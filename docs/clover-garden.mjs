import * as T from 'three';
import {heightAt} from './garden-exploration.mjs';

const {sin,cos,PI}=Math, tau=2*PI;

// A feathered fern and a broad, striped leaf share a single cutout atlas.
// Each curved frond takes just twenty triangles, even in the distant canopy.
function frondAtlas(){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const ctx=c.getContext('2d');
 for(const side of [-1,1]){
   for(let i=0;i<31;i++){
     const y=489-i*15.6,w=side*(7+110*sin(PI*(i+4)/35)**.73);
     ctx.beginPath();ctx.moveTo(128,y);
     ctx.bezierCurveTo(128+w*.32,y-23,128+w*.72,y-12,128+w,y-37);
     ctx.quadraticCurveTo(128+w*.94,y-5,128,y+2);
     ctx.fillStyle=i%2?'#9cbba1':'#b8d9bb';ctx.fill();
     ctx.strokeStyle='#e0efce';ctx.lineWidth=1;
     ctx.beginPath();ctx.moveTo(128,y);ctx.quadraticCurveTo(128+w*.68,y-11,128+w,y-37);ctx.stroke();
   }
   ctx.beginPath();ctx.moveTo(384,512);ctx.bezierCurveTo(384+side*85,408,384+side*171,260,384,0);ctx.closePath();
   const tone=ctx.createLinearGradient(384,0,384+side*114,0);
   tone.addColorStop(0,'#87a996');tone.addColorStop(.69,side>0?'#d4e9d0':'#b2d4bc');tone.addColorStop(1,'#fbffe0');
   ctx.fillStyle=tone;ctx.fill();ctx.save();ctx.clip();
   for(let y=60;y<560;y+=16){
     ctx.beginPath();ctx.moveTo(384,y);ctx.quadraticCurveTo(384+side*69,y-52,384+side*109,y-180);
     ctx.strokeStyle='rgba(236,249,215,.45)';ctx.lineWidth=1.6;ctx.stroke();
   }
   ctx.restore();
 }
 for(const x of [128,384]){
   ctx.beginPath();ctx.moveTo(x-4,512);ctx.lineTo(x,0);ctx.lineTo(x+4,512);
   ctx.fillStyle='#dbe6b6';ctx.fill();
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,vertexColors:true,alphaTest:.36});
}

export function hutGarden(shed,{base,add,random,glow,patch}){
 const ground=(x,z)=>heightAt(shed.position.x+x,shed.position.z+z)-shed.position.y;
 const fern=frondAtlas(),clock={value:0};
 // Bend the single frond batch at its tips, leaving roots planted.
 fern.onBeforeCompile=shader=>{
   shader.uniforms.uBreeze=clock;
   shader.vertexShader='uniform float uBreeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',[
     '#include <begin_vertex>',
     'float phase = 1.23*uBreeze + position.x*.81 + position.z*.47;',
     'float tip = uv.y*uv.y*(.035+.022*max(0.,position.y));',
     'transformed.x += tip*(sin(phase)+.28*sin(2.17*phase));',
     'transformed.z += .54*tip*cos(phase*.83);'
   ].join('\n'));
 };
 function frond(x,y,z,angle,height,span,width,color,feather){
   const geo=patch(2,5,(u,t)=>{
     const w=(u-.5)*width,reach=span*(.3*t+.7*t*t);
     const lift=height*(sin(t*1.74)+.1*t);
     let X=x+reach*sin(angle)+w*cos(angle),Z=z+reach*cos(angle)-w*sin(angle);
     if(z>=4)Z=Math.max(2.72,Z);
     else if(z>-2.2)X=Math.sign(x)*Math.max(3.15,Math.sign(x)*X);
     else X=Math.sign(x)*Math.max(1.7,Math.sign(x)*X);
     const clearing=z>=4?1-.38*Math.exp(-x*x/9):1;
     return [X,y+(lift+.32*Math.abs(w)+.18*w*sin(angle*3))*clearing,Z,(.24+.89*t*t)*(u===.5?.76:1)];
   });
   const uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setX(i,(feather?0:.5)+.003+.494*uv.getX(i));
   add(base,geo,color,0,0,0,0,0,0,fern);
 }
 // High plants are beyond the walkable rim. Leave the portal and centre approach open.
 for(let i=0;i<30;i++){
   const x=random()*21-10.5,z=4+random()*4,y=ground(x,z)-.2;
   for(let k=0;k<6;k++){
     const h=2.6+random()*5.4;
     frond(x,y,z,k*2.4+i,h,h*(.26+.28*random()),h*.24,['#40658b','#225470','#486893','#226773'][k%4],k%3!==0);
   }
 }

 // Blue haze between the distant leaves. No additional scene lights or shadow maps.
 const mist=lightFalloff();
 const haze=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,opacity:.39,blending:T.AdditiveBlending,color:'#7499ea',depthWrite:false}));
 haze.position.set(-2.65,5.8,2.59);haze.scale.set(13,12,1);haze.raycast=()=>{};base.add(haze);
 const insects=38, dust=new T.BufferGeometry();
 const path=new T.BufferAttribute(new Float32Array(insects*3),3);
 const light=new T.BufferAttribute(new Float32Array(insects*3),3);
 dust.setAttribute('position',path);
 dust.setAttribute('color',light);
 const pollen=new T.Points(dust,new T.PointsMaterial({map:mist,size:.255,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 pollen.raycast=()=>{};base.add(pollen);
 const blade=patch(2,9,(u,v)=>[
   (u-.5)*.194*sin(PI*v),.038*sin(PI*v)+.045*Math.abs(u-.5),.36*(v-.5),1
 ]);
 const leaf=new T.Mesh(blade,new T.MeshStandardMaterial({color:'#d79638',side:T.DoubleSide}));
 leaf.raycast=()=>{};base.add(leaf);
 const sparks=[];
 const moss=document.createElement('canvas');moss.width=moss.height=128;
 const ctx=moss.getContext('2d'),pixels=ctx.createImageData(128,128);
 for(let i=0;i<16384;i++){
   const x=i%128,y=i>>7,n=sin(x*37+y*81)*13451;
   const tone=155+68*(n-Math.floor(n))+20*sin(x*.28+sin(y*.76))+20*sin(y*.21);
   pixels.data.set([tone,tone,tone,255],4*i);
 }
 ctx.putImageData(pixels,0,0);
 const stone=new T.MeshStandardMaterial({map:new T.CanvasTexture(moss),vertexColors:true,roughness:1});

 for(const s of [-1,1]){
   for(let j=0;j<26;j++){
     const z=-4.8+j*.31,edge=j<10;
     const x=s*(edge?2.15+random()*1.82:3.75+random()*1.48);
     const y=ground(x,z)-.075,scale=edge?.33+random()*.54:.75+random()*2.1;
     for(let k=0;k<8;k++){
       const h=scale*(.41+.64*random());
       frond(x,y,z,k*2.4+j,h,h*(.43+random()*.91),h*(.32+.26*random()),['#51999a','#3c8a93','#759e79','#78bda6','#537fa9'][k%5],k%3===0);
     }
   }
   // Moss banks join the roots to the path. Use one batch for the banks.
   for(let i=0;i<48;i++){
     const x=s*(1.57+random()*3.74),z=-2.35-random()*2.64;
     const scale=.19+.51*random();
     add(base,new T.SphereGeometry(1,7,4).scale(scale,scale*.33,scale*.77),
       i%3?'#435b44':'#364449',x,ground(x,z)-.04,z,0,i,0,stone);
   }
   // Small luminous blossoms sit below the interactive flowers' eye line.
   for(let j=0;j<13;j++){
     const x=s*(2.35+random()*2.1),z=-4.6+random()*2.28;
     const h=.35+random()*.86,y=ground(x,z)+h,r=.112+random()*.119;
     for(let k=0;k<5;k++){
       const size=.16+random()*.32;
       frond(x,y-h-.04,z,k*2.4+j,size,size*.99,size*.5,k%2?'#629c70':'#429098',false);
     }
     const stem=new T.CylinderGeometry(.006,.012,h,4);
     add(base,stem,'#327377',x,y-h/2,z);
     for(let k=0;k<6;k++){
       const a=k*tau/6+j;
       const petal=patch(2,3,(u,t)=>{
         const w=(u-.5)*r*.79*sin(t*2.91),reach=t*r;
         return [x+reach*sin(a)+w*cos(a),y+r*(.48*t+.14*sin(PI*t)+.27*t*cos(a)),z+reach*cos(a)-w*sin(a),1];
       });
       add(base,petal,k%2?'#2756dc':'#579bf7',0,0,0,0,0,0,glow);
     }
     sparks.push(x,y+.03,z);
   }
 }
 const cloud=new T.BufferGeometry();
 cloud.setAttribute('position',new T.Float32BufferAttribute(sparks,3));
 const halos=new T.Points(cloud,new T.PointsMaterial({map:mist,size:.91,transparent:true,opacity:.65,blending:T.AdditiveBlending,color:'#469aff',depthWrite:false}));
 halos.raycast=()=>{};base.add(halos);
 // The colour darkens around the hut, feathering into the existing terrain.
 const shade=patch(18,16,(u,v)=>{
   const x=(u-.5)*15,z=v*13-7;
   return [x,ground(x,z)+.024,z,1];
 });
 const mat=new T.MeshBasicMaterial({map:mist,color:'#050d20',transparent:true,opacity:.98,side:T.DoubleSide,depthWrite:false});
 const shadow=new T.Mesh(shade,mat);shadow.raycast=()=>{};base.add(shadow);
 function animate(t){
   clock.value=t;
   for(let i=0;i<insects;i++){
     const a=i*7.13+t*(.51+.18*sin(i)),side=i%2?1:-1;
     const x=side*(4.29+1.82*sin(i*5.42))+.31*sin(a);
     const y=2.42+1.76*cos(i*8.29)+.19*sin(a*1.7);
     const z=(i%3?-3.46:2.4)+1.12*cos(i*3.84)+.28*cos(a);
     path.setXYZ(i,x,y,z);
     const power=.08+1.54*(.5+.5*sin(a*2.4))**3;
     light.setXYZ(i,power*(i%3?.84:.42),power,power*(i%3?.32:1));
   }
   path.needsUpdate=light.needsUpdate=true;
   // One loose leaf catches a cross-draft, settles and disappears in the undergrowth.
   const age=t%11-.6;
   leaf.visible=age>0&&age<5.6;
   if(!leaf.visible)return;
   const side=Math.floor(t/11)%2?1:-1,f=Math.min(age/4.7,1),sway=age*3.67;
   const x=side*(2.68+.42*sin(sway)+.45*f),z=-3.08-1.28*f+.18*sin(age*2);
   leaf.position.set(x,.045+ground(x,z)*f+4.08*(1-f)+.105*sin(2*sway)*(1-f),z);
   leaf.rotation.set(.47*cos(sway),side*age*1.54,.79*sin(sway));
   leaf.scale.setScalar(Math.min(1,age*4,(5.6-age)*1.7));
 }
 animate(0);
 dust.computeBoundingSphere();
 dust.boundingSphere.radius+=1;
 return animate;
}


export function honeyGlass(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),img=c.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const n=sin(x*93.51+y*4.2)*4148;
   const radius=Math.hypot(x-64,y-64)/64;
   const light=1-radius**3+.12*sin(x*.19+sin(y*.22))+.35*(n-Math.floor(n));
   img.data.set([192+84*light,89+146*light,42+130*light,255],(y*128+x)*4);
 }
 c.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide});
}

export function lightFalloff(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [d,v] of [[0,1],[.09,.86],[.36,.32],[.67,.078],[1,0]])g.addColorStop(d,'rgba(255,255,255,'+v+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);
 return new T.CanvasTexture(canvas);
}
