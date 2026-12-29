import * as T from 'three';

// Leadwork is drawn in the plane of the unrolled vault, with the entrance
// at the bottom. The same design supplies the pool of light on the aisle.
const tau=Math.PI*2;
function canvas(n){
 const c=document.createElement('canvas');c.width=c.height=n;return c;
}
function design(c){
 const g=c.getContext('2d');
 g.translate(1024,1024);g.lineJoin='round';g.lineCap='round';
 const lead='#261736',gold='#ffc454';
 const grad=(x,y,r,a,b)=>{
  const paint=g.createRadialGradient(x,y,0,x,y,r);
  paint.addColorStop(0,a);paint.addColorStop(1,b);return paint;
 };
 function draw(path,color,width=5,edge=lead){
  if(typeof path==='string')path=new Path2D(path);
  if(color){g.fillStyle=color;g.fill(path)}
  if(width){g.lineWidth=width;g.strokeStyle=edge;g.stroke(path)}
 }
 function oval(x,y,w,h,col,rot=0,line=5,edge=lead){
  const p=new Path2D();p.ellipse(x,y,w,h,rot,0,tau);draw(p,col,line,edge);
 }
 function wire(p,w=13){
  draw(p,null,w,lead);draw(p,null,w*.43,gold);
 }
 g.fillStyle=grad(0,0,1030,'#cdffff','#12658c');g.fillRect(-1024,-1024,2048,2048);
 for(let i=0;i<20;i++){
  g.save();g.rotate(i*tau/20);
  const ocean=grad(0,-710,320,i%2?'#66f4e4':'#9aefff','#174877');
  draw('M0 -455 Q-116 -545 -159 -1015 L159 -1015 Q115 -550 0 -455Z',ocean);
  for(const s of [-1,1]){
   g.save();g.scale(s,1);
   wire('M0 -468 C184 -600 2 -766 157 -1008',18);
   draw('M67 -686 Q-6 -772 43 -837 Q101 -787 67 -686Z',grad(50,-770,92,'#befca9','#049987'));
   draw('M65 -695 Q38 -757 43 -837 M73 -748 L118 -785 M78 -822 L-1 -907',null,4);
   draw('M11 -906 C12 -971 77 -993 123 -982 Q113 -916 11 -906Z','#74d9bb');
   draw('M11 -906 L123 -982',null,5);
   g.restore();
  }
  wire('M0 -819 Q-35 -906 0 -974',10);
  for(let j=0;j<6;j++){
   const n=6-j,y=-883+j*31;
   for(let k=0;k<n;k++)oval((k-(n-1)*.5)*31,y,18,24,grad((k-(n-1)*.5)*31-4,y-9,30,'#ffd4ff',j%2?'#6734b4':'#b23ed8'),.18*(k-n/2),4);
  }
  for(let j=0;j<6;j++){
   oval(0,-630,21,47,grad(0,-626,43,'#fff4b1','#ed8146'),0,4);
   g.translate(0,-587);g.rotate(tau/6);g.translate(0,587);
  }
  oval(0,-587,21,21,'#fffbc6');
  wire('M-154 -977 Q0 -936 154 -977',14);
  g.restore();
 }
 for(const r of [485,507,990,1016])oval(0,0,r,r,null,0,11,gold);
 oval(0,0,478,478,grad(0,0,490,'#ffefba','#00aebb'),0,10);
 for(let i=0;i<36;i++){
  g.rotate(tau/36);
  draw('M0 -140 L-40 -475 L0 -418 L40 -475Z',i%2?'#70edf57a':'#2386b950',3);
  oval(0,-496,6,6,'#fff9ac',0,2);
 }
 // Four independently leaded wings. A narrow dark outline keeps the
 // bee legible from the doorway even with bright sky behind the glass.
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  const fore='M53 -96 C172 -261 449 -344 425 -159 C408 -49 212 14 73 3Z';
  const hind='M74 -19 C278 -62 425 70 323 148 C251 205 118 122 64 36Z';
  for(const w of [hind,fore]){
   draw(w,grad(237,-60,245,'#fffdea','#ffbb49'),20);draw(w,null,8,gold);
  }
  for(const p of [
   'M76 -76 Q196 -144 412 -208 M116 -97 Q221 -93 358 -104 M190 -125 L227 -177 L311 -240 M260 -155 L302 -103 L290 -46 M343 -185 L373 -133 L356 -97 M166 -96 L187 -38 L230 -18',
   'M94 12 Q201 22 319 138 M160 30 L210 95 L209 133 M223 62 L265 44 L335 71 M263 89 L266 137'
  ])wire(p,7);
  wire('M22 -203 Q45 -299 119 -315',19);
  oval(118,-315,13,13,'#ffe885');
  g.restore();
 }
 oval(0,122,101,191,grad(-37,48,230,'#fff4a3','#e87904'),0,14);
 for(const y of [83,161,231]){
  const w=100*Math.sqrt(1-((y-122)/191)**2);
  draw('M'+(-w)+' '+y+' q'+w+' 43 '+2*w+' 0 l-8 38 q'+(8-w)+' 41 '+(16-2*w)+' 0Z','#492135',5);
 }
 oval(0,-171,78,75,grad(-20,-192,102,'#f69a16','#33152c'),0,12);
 for(const s of [-1,1])oval(s*58,-175,16,33,'#221a32',s*.32,4,gold);
 oval(0,-37,106,114,grad(-29,-70,141,'#fff9ad','#b74a04'),0,14);
 for(let j=0;j<6;j++){g.save();g.translate(0,-37);g.rotate(j*tau/6);oval(0,-54,12,27,'#ffea74',0,3,'#ae540f');g.restore()}
 oval(0,-37,23,23,'#fffceb',0,5,gold);
 // Mottling in the glass, baked once.
 g.resetTransform();
 g.globalCompositeOperation='overlay';
 for(let i=0;i<920;i++){
  const x=1024+Math.sin(i*71)*1075,y=1024+Math.sin(i*47.3)*1075,r=12+(i%79);
  g.fillStyle=grad(x,y,r,['#ffe48b84','#0b034f9c','#ffffff90','#002480aa'][i%4],'#fff0');
  g.fillRect(x-r,y-r,2*r,2*r);
 }
 g.globalCompositeOperation='source-over';
 const pixels=g.getImageData(0,0,2048,2048),data=pixels.data;
 let seed=73;
 for(let i=0;i<data.length;i+=4){
  seed=Math.imul(seed,1664525)+1013904223>>>0;
  const n=.89+.21*seed/4294967296;
  for(let ch=0;ch<3;ch++)data[i+ch]*=n;
 }
 // Emboss the raised lead strips once at full resolution. Use a
 // read-only luminance mask so highlights never smear into the next pixel.
 const leadMask=new Uint8Array(data.length/4);
 for(let i=0;i<leadMask.length;i++){
  const k=i*4;leadMask[i]=data[k]+data[k+1]+data[k+2]<205?1:0;
 }
 for(let i=4098;i<leadMask.length-4098;i++){
  const edge=leadMask[i+4098]-leadMask[i-4098];
  if(!edge)continue;
  const shift=edge*(leadMask[i]?52:28);
  for(let k=0;k<3;k++)data[i*4+k]+=shift;
 }
 g.putImageData(pixels,0,0);
}
// A small repeating field of swirls supplies both thickness and the
// perturbed surface of hand-rolled glass. No reflection render target.
function glaze(map,m){
 const size=128,field=new Uint8Array(size*size*4);
 for(let i=0;i<size*size;i++){
  const x=(i%size)*tau/size,y=Math.floor(i/size)*tau/size;
  const a=3*x+y+1.4*Math.sin(2*y+x),b=4*y-x+Math.sin(3*x);
  const grain=Math.sin(16*y+3*Math.cos(7*x))+Math.sin(27*x+4*y);
  field[i*4]=128+69*Math.cos(a)+28*Math.cos(7*x+2*y)+12*grain;
  field[i*4+1]=128+68*Math.cos(b)+31*Math.sin(x+9*y)+12*grain;
  field[i*4+2]=128+46*Math.sin(a)+39*Math.sin(b)+17*grain;
  field[i*4+3]=255;
 }
 const waves=new T.DataTexture(field,size,size);
 waves.wrapS=waves.wrapT=T.RepeatWrapping;
 waves.magFilter=T.LinearFilter;waves.minFilter=T.LinearMipmapLinearFilter;
 waves.generateMipmaps=true;waves.needsUpdate=true;m.textures.push(waves);
 // The existing sky hemisphere draws first. The pane has only one
 // visible surface, even though the shell has double-sided geometry.
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,
  forceSinglePass:true,depthWrite:false,toneMapped:false,alphaTest:.36});
 mat.onBeforeCompile=shader=>{
  shader.uniforms.glassWaves={value:waves};
  const vars='varying vec3 paneRay, paneNormal;\n';
  shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 panePosition=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    panePosition=instanceMatrix*panePosition;
   #endif
   paneRay=(modelMatrix*panePosition).xyz-cameraPosition;
   // Axisymmetric ellipsoid. Derive normals from the vault's own
   // position so the crown stays smooth where the UV rings converge.
   paneNormal=vec3(position.x,(position.y-8.4)*2.10,position.z);
  `);
  shader.fragmentShader=vars+'uniform sampler2D glassWaves;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',`
   #include <alphatest_fragment>
   vec3 pattern=texture2D(glassWaves,vMapUv*5.6).rgb-.5;
   vec3 glass=diffuseColor.rgb;
   float clearPane=smoothstep(.06,.38,max(glass.r,max(glass.g,glass.b)));
   float thickness=clamp(.5+pattern.b*1.4,0.,1.);
   diffuseColor.a*=1.-clearPane*mix(.25,.15,thickness);
   vec3 n=normalize(normalize(paneNormal)+.17*pattern.xzy);
   vec3 ray=reflect(normalize(paneRay),n);
   float streak=dot(ray,normalize(vec3(.42,-.88,.21)));
   float sheen=pow(max(streak,0.),35.)+.22*pow(max(-ray.y,0.),9.);
   float glint=pow(max(streak,0.),180.);
   vec3 glimmer=vec3(.70,.86,1.)*sheen*.46+vec3(1.,.94,.68)*glint*.84;
   diffuseColor.rgb=pow(glass,vec3(1.17))*mix(.73,1.10,1.-thickness)+glimmer*clearPane;
  `);
 };
 return mat;
}

export function stainedGlass(m){
 const original=canvas(2048),glass=canvas(2048),pool=canvas(512);
 design(original);
 function texture(c){
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.textures.push(map);return map;
 }
 const map=texture(glass),light=texture(pool);
 const surface=glaze(map,m);
 const spill=new T.MeshBasicMaterial({map:light,transparent:true,depthWrite:false,toneMapped:false});
 let last=-1;
 function set(value){
  if(value===last)return;
  last=value;
  const g=glass.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(original,0,0);
  g.globalCompositeOperation='destination-out';
  g.save();g.translate(1024,1024);
  // Persistent irregular silhouettes shrink in a fixed order at each repair.
  for(const [x,y,rx,ry,until] of [[-699,151,298,435,.88],[732,-270,279,382,.69],[409,540,478,250,.73],[-338,-746,368,234,.41],[242,-204,167,124,1],[-230,815,158,132,.54],[80,-536,123,96,.33]]){
   if(value>=until)continue;
   const size=Math.sqrt(1-value/until);
   g.beginPath();
   for(let k=0;k<46;k++){
    const a=k*tau/46,r=size*(1+.13*Math.sin(17*a+x)+.09*Math.cos(k*41));
    g.lineTo(x+rx*Math.cos(a)*r,y+ry*Math.sin(a)*r);
   }
   g.closePath();g.fill();
   g.globalCompositeOperation='source-atop';
   for(let i=0;i<9;i++){
    const a=i*tau/9+x,dx=rx*size*Math.cos(a),dy=ry*size*Math.sin(a);
    g.beginPath();g.moveTo(x+dx*.7,y+dy*.7);
    g.lineTo(x+dx*1.12,y+dy*1.12);g.lineTo(x+dx*1.09+14,y+dy*1.15+8);
    g.lineTo(x+dx*1.27,y+dy*1.31);
    g.strokeStyle='#261630';g.lineWidth=3;g.stroke();
   }
   g.globalCompositeOperation='destination-out';
  }
  g.restore();map.needsUpdate=true;
  surface.color.setScalar(.59+.6*value);
  const p=pool.getContext('2d');p.clearRect(0,0,512,512);
  p.filter='blur(2px) saturate(170%) brightness(120%)';p.drawImage(glass,0,0,512,512);p.filter='none';
  p.globalCompositeOperation='destination-in';
  const fade=p.createRadialGradient(256,256,0,256,256,256);
  fade.addColorStop(0,value===1?'#fff3':'#fff0');fade.addColorStop(.44,value===1?'#fff3':'#fff0');
  fade.addColorStop(.61,'#fffd');fade.addColorStop(.86,'#fffa');fade.addColorStop(1,'#fff0');
  p.fillStyle=fade;p.fillRect(0,0,512,512);p.globalCompositeOperation='source-over';
  p.globalCompositeOperation='destination-out';
  for(let i=0;i<36;i++){
   const x=256+Math.cos(17*i)*224,y=256+Math.sin(39*i)*221;
   const cloud=p.createRadialGradient(x,y,0,x,y,56);
   cloud.addColorStop(0,'#0007');cloud.addColorStop(1,'#0000');p.fillStyle=cloud;p.fillRect(x-56,y-56,112,112);
  }
  p.globalCompositeOperation='source-over';
  light.needsUpdate=true;spill.opacity=.14+.27*value;
 }
 set(0);
 return {set,surface,spill};
}
