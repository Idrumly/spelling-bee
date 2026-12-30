// Small shared surfaces for the Word Warden's study. Keep texture randomness
// independent from the placement of furniture and fallen books.
export function studySurfaces(texture){
 let state=213;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const walnut=texture(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h),pixels=image.data;
  const grain=Array.from({length:1024},()=>random()-.5);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const a=y*.012,b=x*.026;
   const ripple=9*Math.sin(a+b*.23)+6*Math.sin(a*.39-b)+1.3*Math.sin(a*2.2+b*1.4);
   const u=x+ripple+24*Math.exp(-(((x-320)/58)**2+((y-240)/114)**2));
   const g=.84+.11*Math.sin(u*.12)+.09*Math.sin(u*.39)+.06*Math.sin(u*1.62)
    +.28*grain[Math.floor(u*2)&1023]+(random()-.5)*.16;
   const i=4*(x+w*y);
   pixels[i]=132*g;pixels[i+1]=64*g;pixels[i+2]=34*g;pixels[i+3]=255;
  }
  c.putImageData(image,0,0);
 });
 const books=['#693028','#394046','#472236','#2f483d','#764728'].map((color,i)=>texture(128,512,(c,w,h)=>{
  c.fillStyle=color;c.fillRect(0,0,w,h);
  const wash=c.createLinearGradient(0,0,w,0);
  for(const [t,v] of [[0,'#09050acc'],[.15,'#ffcd8a44'],[.42,'#ffba710a'],[.86,'#12050633'],[1,'#030304dd']])wash.addColorStop(t,v);
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  c.strokeStyle='#d19d55';c.lineWidth=2;
  c.strokeRect(12,18,104,476);c.strokeRect(18,25,92,462);
  for(const y of [46,103,208,412,466]){
   c.fillStyle='#140709a0';c.fillRect(0,y-2,w,14);
   c.fillStyle='#b67b3d';c.fillRect(0,y,w,6);c.fillStyle='#ffd088';c.fillRect(0,y,w,2);
  }
  c.fillStyle='#200f10aa';c.fillRect(10,115,108,85);
  c.fillStyle='#efbf71';
  for(let j=0;j<3;j++){const len=21+random()*64;c.fillRect(64-len/2,133+j*14,len,4)}
  c.font='20px Georgia';c.textAlign='center';c.fillText(['I','II','III','IV','V'][i],64,191);
  for(const y of [77,316,444]){
   c.save();c.translate(64,y);
   if(y===316)c.scale(1.6,2.4);
   const petals=4+i;
   for(let j=0;j<petals;j++){c.beginPath();c.ellipse(0,11,5,11,0,0,Math.PI*2);c.stroke();c.rotate(Math.PI*2/petals)}
   c.restore();
  }
  for(let j=0;j<9000;j++){c.fillStyle=random()<.5?'#15071036':'#f9d69520';c.fillRect(random()*w,random()*h,1,2)}
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#090305a8');shade.addColorStop(.27,'#09030500');shade.addColorStop(.8,'#09030500');shade.addColorStop(1,'#090305bb');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
 }));
 const silk=texture(128,128,(c,w,h)=>{
  c.fillStyle='#eeeeee';c.fillRect(0,0,w,h);
  for(let i=0;i<9500;i++){c.fillStyle='rgba(30,15,26,'+random()*.32+')';c.fillRect(random()*w,random()*h,1,2)}
 });
 const jade=texture(512,128,(c,w,h)=>{
  const shade=c.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'#092a24');shade.addColorStop(.48,'#197741');shade.addColorStop(.93,'#b1ee59');shade.addColorStop(1,'#faffb3');
  c.fillStyle=shade;c.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){
   const x=random()*w;c.strokeStyle=random()<.48?'#fff4a918':'#10281724';c.beginPath();c.moveTo(x,0);
   c.bezierCurveTo(x+11,40,x-13,75,x+3,128);c.stroke();
  }
 });
 const feather=texture(128,384,c=>{
  for(let side of [-1,1])for(let i=0;i<340;i++){
   const r=i/340,x=68-12*r*r,y=380-i;
   c.strokeStyle=random()<.55?'#f4ddb5':'#bfa17f';c.lineWidth=2;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+side*19,y-9,x+side*(40+random()*9)*Math.sin(Math.PI*r)**.65,y-55*r-4);c.stroke();
  }
  c.lineWidth=4;c.strokeStyle='#fff1cf';c.beginPath();c.moveTo(68,384);c.quadraticCurveTo(68,230,55,4);c.stroke();
 });
 return {walnut,books,silk,jade,feather};
}

// A fixed pool under the banker’s lamp and broken bands of gallery light.
// Positions in the furniture batch stay local even during the vestibule reveal.
export function studyLighting(materials,age){
 for(const mat of materials){
  if(!mat.isMeshStandardMaterial)continue;
  mat.onBeforeCompile=s=>{
   s.uniforms.studyAge=age;
   s.vertexShader='varying vec3 furniture;\n'+s.vertexShader.replace('#include <project_vertex>',`
    furniture=(instanceMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`);
   s.fragmentShader='varying vec3 furniture; uniform float studyAge;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    {
     vec3 p=furniture;
     float u=p.x+.54*p.y+.44*p.z;
     float v=p.y-.42*p.z;
     float pane=1.-smoothstep(.18,.36,abs(fract(.86*u)-.5));
     float lattice=smoothstep(.025,.115,abs(fract(1.7*v+.34*u)-.5));
     float ray=pane*lattice*(1.-smoothstep(.42,2.,abs(u-3.65)));
     vec3 daylight=mix(vec3(.28,.38,.68),vec3(1.,.65,.29),studyAge);
     vec3 lamp=p-vec3(-1.13,2.85,2.18);
     float spill=max(0.,1.-dot(lamp,lamp)*.49);
     float glow=studyAge*studyAge*spill*spill;
     float shelf=1.-smoothstep(.7,.99,p.z);
     float occlusion=shelf*(1.-smoothstep(.0,.26,abs(mod(p.y-.22+.575,1.15)-.575)));
     outgoingLight*=1.-.68*occlusion;
     float angle=max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(.68,.64,.43))));
     float diffuseGain=(1.-.94*metalnessFactor)*(.1+.9*angle);
     outgoingLight+=diffuseColor.rgb*diffuseGain*(daylight*(.13+.85*ray)+vec3(1.,.53,.14)*glow*.64);
     outgoingLight+=ray*daylight*vec3(.036,.039,.056);
     outgoingLight+=vec3(.14,.16,.21)*(1.-studyAge)*.085;
    }
    #include <opaque_fragment>`);
  };
 }
}
