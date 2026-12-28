import {hutGarden} from './clover-garden.mjs';
import * as T from 'three';
const {sin,cos,PI}=Math, tau=2*PI;

// One painted leaf reused by every shingle. UVs run from stem to frayed edge.
function leafSkin(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
 const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,0,384);
 for(const [t,col] of [[0,'#0d1c24'],[.39,'#19413e'],[.76,'#588150'],[.98,'#a7ae65'],[1,'#faca72']])g.addColorStop(t,col);
 c.fillStyle=g;c.fillRect(0,0,384,384);
 function stroke(color,width,x,y,a,b,u,v){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);c.stroke();
 }
 for(const s of [-1,1]){
   for(let j=0;j<190;j++){
     const y=j*2;
     stroke(j%3?'#17281f36':'#ffde912b',1+sin(j)*.6,192,y,192+s*104,y+33,192+s*200,y+141);
     if(j%18===0)stroke('#efd78a99',1.5,192,y,192+s*111,y+52,192+s*192,y+140);
   }
   stroke('#f4ce80',5,192+s*192,0,192+s*192,200,192+s*192,384);
 }
 stroke('#ffe099',3,192,0,192,180,192,384);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.63,bumpMap:map,bumpScale:.005});
}

function patch(cols,rows,sample){
 const pos=[],uv=[],shading=[],idx=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,k=j*(cols+1)+i;
   const [x,y,z,value]=sample(u,v);
   pos.push(x,y,z);uv.push(u,v);shading.push(value);
   if(i*j)idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geom.setAttribute('color',new T.Float32BufferAttribute(shading,1));
 geom.setIndex(idx);geom.computeVertexNormals();return geom;
}

export function canopy({shed,base,roof,add,twig,orb,glow,random}){
 const skin=leafSkin();
 add(roof,new T.CylinderGeometry(2.65,4.08,.48,32).scale(1,1,.79),'#37202a',0,4.09,0);
 for(let layer=0;layer<5;layer++){
   const count=[20,17,14,11,8][layer];
   for(let i=0;i<count;i++){
     const a=tau*(i+.43*layer)/count,tilt=random()-.5,drop=random()*.29;
     const shape=(u,t)=>{
       const f=u*2-1,h=(layer+1.85*t)/5.65;
       const b=a+f*(5.1-.55*t)/count+.06*t*tilt;
       const r=4.56*Math.max(0,1-h)**1.27+.078*layer-.54*f*f*(1-t)**3+.08*cos(f*PI*3)*(1-t);
       const y=3.87+2.14*h+.37*h**3+.28*layer*(1-t)/5+
         (.19*f*f+.086*cos(PI*f)+.12*f*tilt-drop+.055*sin(12*f+i))*(1-t)**2+.065*sin(PI*t);
       return [r*sin(b)-.35*h*h,y,r*.78*cos(b),(.98-.55*t)*(.8+.17*cos(f*PI*2))];
     };
     add(roof,patch(10,7,shape),i%3?'#a1ced6':'#94c5bb',0,0,0,0,0,0,skin);
     if(cos(a)<0&&i%2===0){
       const [x,y,z]=shape(random(),.03);
       orb(roof,'#b0ebfa',x,y+.023,z,.028,.025,.028,0,glow);
     }
   }
 }
 twig(roof,'#617d41',.105,[-.31,6.28,0],[-.47,6.68,0],[-.34,6.99,0]);
 for(const s of [-1,1]){
   add(roof,patch(8,9,(u,t)=>{
     const f=u*2-1;
     return [-.37+s*t*1.05,6.88+.26*sin(t*PI)+s*t*.13+(.31*f+.09*f*f)*sin(t*PI),-.03+f*.37*sin(PI*t)**.7,.97];
   }),'#ffffb4',0,0,0,0,0,0,skin);
   // Hanging racemes, each with a scalloped skirt and a warm throat.
   for(let i=0;i<6;i++){
     const x=s*(2.52+.285*i),z=-3.5*Math.sqrt(1-(x/4.57)**2);
     const count=[4,7,5,8,6,4][i];
     twig(roof,'#52613b',.027,[x*.82,3.99,z*.82],[x,3.85,z],[x-.06,3.89-.16*count,z]);
     for(let k=0;k<count;k++){
       const tilt=cos(k*3.1+i),w=.147-.011*k;
       const bell=patch(10,4,(u,t)=>{
         const a=tau*u,r=w*(.13+.87*t**.68);
         return [r*cos(a),-w*t*(1.61+.17*cos(a*5)),r*sin(a),.31+.76*t+.14*cos(a*5)];
       });
       const bx=x+.087*tilt,by=3.82-.16*k+.06*cos(i*4);
       add(roof,bell,k%2?'#9973d6':'#c5a1f4',bx,by,z,.34,0,.58*tilt);
       orb(roof,'#ffcb76',bx+.10*tilt,by-w*1.53,z-.08,.022,.048,.022,0,glow);
     }
   }
 }
 return hutGarden(shed,{base,add,random,glow,patch});
}

// Sweep fluted, tapering wood around a meandering spine. Preserve UVs along the grain.
export function arch({walls,s,add,bark,orb,random}){
 const V=T.Vector3;
 function root(points,size,phase){
   const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new V(s*x,y,z)));
   const rows=points.length*3,frames=path.computeFrenetFrames(rows,false);
   const g=patch(12,rows,(u,t)=>{
     const j=Math.round(t*rows),a=tau*u+t*3+phase;
     const r=size*(1-.57*t+.25*Math.exp(-t*12))*(1+.15*cos(tau*u*5)+.085*sin(3*a+phase));
     const v=path.getPointAt(t).addScaledVector(frames.normals[j],r*cos(a)).addScaledVector(frames.binormals[j],r*sin(a));
     return [...v.toArray(),.71+.26*cos(tau*u*5)+.09*sin(a*3)];
   });
   g.userData.root=true;
   add(walls,g,'#efdbc8',0,0,0,0,0,0,bark);
 }
 root([[3.28,-.22,-1.94],[2.9,.91,-2.04],[3.01,1.83,-2],[2.48,2.92,-2],[1.44,3.59,-2.1],[.65,3.65,-2.15],[0,3.62,-2.19+s*.13],[-.83,3.87,-2.09],[-1.47,3.76,-1.97]],.52,s);
 root([[3.91,-.2,-2.22],[3.17,.74,-2.23],[2.76,1.56,-2.2],[2.79,2.45,-2.15],[1.85,3.29,-2.16],[1.06,3.62,-2.27],[.42,3.44,-2.31],[0,3.39,-2.27-s*.13],[-.65,3.68,-2.05],[-1.26,3.64,-1.94]],.27,1);
 root([[2.47,-.12,-2.37],[2.82,.51,-2.39],[3.21,1.27,-2.16],[3.05,2.21,-2.06],[2.69,3.13,-1.97]],.21,3);
 for(let j=0;j<3;j++){
   const x=s*(2.89+.14*sin(j*3+.6)),y=1.36+j*.257;
   add(walls,new T.RingGeometry(.135,.16,6,1,PI/6),'#f1b75f',x,y,-2.56,.03,0,0);
 }
 for(let i=0;i<6;i++){
   const y=.21+i*.16,x=s*(3.25+.15*cos(i*4)),w=.15+random()*.18;
   orb(walls,'#975235',x,y,-2.35,w,.085,w,.1*sin(i));
   orb(walls,'#e8ba84',x,y-.033,-2.35,w+.009,.043,w+.003,.1*sin(i));
 }
}

// This burl has its own pivot so it can fall separately from the arch.
export function carvedKnot(knot,bark,orb){
 knot.position.set(0,3.51,-2.37);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');
 c.save();c.translate(256,0);c.rotate(PI/2);c.drawImage(bark.map.image,0,0,256,256);c.restore();
 const glyph=new Path2D();
 for(const a of [0,2,-2]){
   const leaf=new Path2D('M0 -3 C-10 -12 -45 -40 -23 -57 Q-11 -65 0 -53 Q15 -69 27 -54 C43 -34 13 -15 0 -3 Z');
   glyph.addPath(leaf,new DOMMatrix().translate(128,123).rotate(a*180/PI-9));
 }
 glyph.moveTo(127,123);glyph.quadraticCurveTo(139,158,115,180);
 c.translate(128,139);c.scale(.81,.9);c.translate(-128,-123);c.globalAlpha=.74;c.lineJoin='round';c.lineCap='round';
 c.save();c.translate(0,3);c.strokeStyle='#ce995f';c.lineWidth=6;c.stroke(glyph);c.restore();
 c.strokeStyle='#281618';c.lineWidth=5;c.stroke(glyph);
 c.fillStyle='rgba(43,24,17,.48)';c.fill(glyph);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const wood=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.055,roughness:.95});
 const face=patch(20,18,(u,v)=>{
   const x=2*u-1,y=2*v-1;
   return [-.48*x*(1-.22*y*y),.316*y*(1-.23*x*x),-.27+.17*x*x+.15*y*y+.009*sin(x*11+y*2),1];
 });
 // The patch faces the path along -Z.
 knot.add(new T.Mesh(face,wood));
 for(let i=0;i<26;i++){
   const a=i*2.4;
   orb(knot,i%3?'#647038':'#8a9049',.29+.116*cos(a),.13+.095*sin(i*4),-.25+.18*((.29+.116*cos(a))/.48)**2+.15*((.13+.095*sin(i*4))/.316)**2,.035+.019*sin(i),.035,.043,a);
 }
}
