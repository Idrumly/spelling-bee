import * as T from 'three';

// Shared opening mask keeps the inner shell, outer shell and gilt ribs aligned.
export const breachCentre=new T.Vector3(-3,20.22,-8);
export const daisCentre=new T.Vector3(0,1.78,-19);
export function inDomeBreach(x,y,z){
 const dx=(x+3)/2.5,dz=(z+8)/2.3,a=Math.atan2(dz,dx);
 return y>17&&dx*dx+dz*dz<1+.13*Math.sin(a*7)+.07*Math.cos(a*13);
}
export function brokenDomeGeometry(inner=false){
 const g=new T.SphereGeometry(1,96,48,0,Math.PI*2,0,Math.PI/2),p=g.attributes.position,indices=[],edges=new Map();
 const world=i=>new T.Vector3(p.getX(i)*9.5,p.getY(i)*8.5+13,p.getZ(i)*9.5-12);
 for(let i=0;i<g.index.count;i+=3){const tri=[g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2)],c=tri.map(world).reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/3);if(inDomeBreach(c.x,c.y,c.z))continue;indices.push(...tri);
  for(let j=0;j<3;j++){const a=tri[j],b=tri[(j+1)%3],key=[a,b].sort((a,b)=>a-b).join(':');if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);}
 }
 g.setIndex(indices);
 const rim=[];if(!inner)for(const [a,b]of edges.values()){const pa=world(a),pb=world(b);if(pa.y>17&&pb.y>17&&Math.abs(pa.x+3)<3.5&&Math.abs(pa.z+8)<3.5)rim.push([pa,pb]);}
 return {geometry:g,rim};
}
export function createHallAge(scene,{stone,pale,gold,texture,wear,rim}){
 const root=new T.Group();root.name='Centuries of quiet weathering';scene.add(root);
 let seed=917;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const rough=new T.MeshStandardMaterial({map:stone.map,color:'#b5aa92',roughness:1}),moss=new T.MeshStandardMaterial({color:'#486747',roughness:1}),crackMat=new T.MeshBasicMaterial({color:'#302d29',transparent:true,opacity:.74*wear,depthWrite:false});
 // Broken shell edges expose the thickness of the masonry, rather than a paper cutout.
 const edgePositions=[];
 for(const [a,b]of rim){const inward=p=>new T.Vector3(p.x*.975,13+(p.y-13)*.975,-12+(p.z+12)*.975),ai=inward(a),bi=inward(b);for(const v of [a,b,ai,b,bi,ai])edgePositions.push(v.x,v.y,v.z);}
 const edgeGeo=new T.BufferGeometry();edgeGeo.setAttribute('position',new T.Float32BufferAttribute(edgePositions,3));edgeGeo.computeVertexNormals();const edgeMat=rough.clone();edgeMat.side=T.DoubleSide;const edge=new T.Mesh(edgeGeo,edgeMat);edge.castShadow=edge.receiveShadow=true;root.add(edge);
 const debris=[],flakes=[],mossBits=[],d=new T.Object3D();
 // Each pile sits below a damaged architectural feature; the central route stays open.
 for(const [x,z,y]of [[-9,1.8,1.12],[8.8,2.4,1.12],[-7.2,5.7,.4],[-4.8,-10,1.12],[5.8,-16,1.12],[-7.7,-21,1.12]]){
  for(let i=0;i<19;i++){const a=rand()*6.28,r=rand()*1.6,size=i<3?.23+rand()*.3:.045+rand()*.15;debris.push({p:[x+Math.sin(a)*r,y+size*.35,z+Math.cos(a)*r],s:[size,size*.65,size*.8],r:[rand()*3,rand()*6,rand()*2]});}
  for(let i=0;i<18;i++)flakes.push({p:[x+(rand()-.5)*3.5,y+.015,z+(rand()-.5)*3],s:[.07+rand()*.16,.012,.1+rand()*.14],r:[0,rand()*6,0]});
 }
 function batch(geo,mat,items,fade=true){const b=new T.InstancedMesh(geo,mat,items.length);items.forEach((v,i)=>{d.position.set(...v.p);d.rotation.set(...v.r);d.scale.set(...v.s).multiplyScalar(fade?.2+.8*wear:1);d.updateMatrix();b.setMatrixAt(i,d.matrix);});b.receiveShadow=true;b.computeBoundingSphere();root.add(b);return b;}
 batch(new T.DodecahedronGeometry(1,0),rough,debris);batch(new T.CylinderGeometry(1,1,1,5),pale,flakes);
 // Branching cracks and damp green growth on the front-facing stone surfaces.
 function fissure(x,y,z,len,lean){
  const points=[];for(let i=0;i<10;i++){const t=i/9;points.push(new T.Vector3(x+lean*t+Math.sin(i*2.1)*.08,y-len*t,z));}
  for(let i=0;i<points.length-1;i++){
   const a=points[i],b=points[i+1],dx=b.x-a.x,dy=b.y-a.y,n=new T.Vector3(-dy,dx,0).normalize().multiplyScalar((.012+rand()*.025)*wear),g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([a.x+n.x,a.y+n.y,z,a.x-n.x,a.y-n.y,z,b.x+n.x,b.y+n.y,z,b.x+n.x,b.y+n.y,z,a.x-n.x,a.y-n.y,z,b.x-n.x,b.y-n.y,z],3));g.computeVertexNormals();root.add(new T.Mesh(g,crackMat));
   for(let k=0;k<3;k++)if(rand()>.28)mossBits.push({p:[a.x+(rand()-.5)*.16,a.y-rand()*.13,z+.012],s:[.035+rand()*.04,.045+rand()*.06,.018],r:[0,0,rand()*6]});
  }
  const b=points[4],branch=new T.Line(new T.BufferGeometry().setFromPoints([b,new T.Vector3(b.x+.35,b.y-.22,z),new T.Vector3(b.x+.53,b.y-.55,z)]),new T.LineBasicMaterial({color:'#454634',transparent:true,opacity:.6*wear}));root.add(branch);
 }
 for(const [x,y,z,l,lean]of [[-9.1,11.85,1.365,1.4,.35],[8.7,11.9,1.365,1.55,-.3],[-6,12.9,.625,.6,.15],[6.3,8.7,-3.39,2.9,.45],[-6.1,5.5,-3.39,3.5,-.4],[-3.55,6.4,-2.515,2,-.1]])fissure(x,y,z,l,lean);
 batch(new T.IcosahedronGeometry(1,0),moss,mossBits);
 // Warm relics of gilding remain around the royal dais.
 const wreath=[];for(let i=0;i<36;i++){const a=i/36*Math.PI*2,x=Math.sin(a)*4.05,z=-19+Math.cos(a)*4.05;wreath.push({p:[x,1.79,z],s:[.09,.025,.22],r:[0,a+.6,0]});}batch(new T.SphereGeometry(1,8,5),gold,wreath,false);
 // A soft, static light shaft: no extra shadow map or full-screen effects.
 const length=breachCentre.distanceTo(daisCentre),beamGeo=new T.CylinderGeometry(1.55,2.65,length,40,1,true);
 const beamMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{},vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv; void main(){float fade=sin(vUv.y*3.14159);gl_FragColor=vec4(.49,.69,1.,.045*fade);}' });
 const beam=new T.Mesh(beamGeo,beamMat);beam.position.copy(breachCentre).add(daisCentre).multiplyScalar(.5);beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),breachCentre.clone().sub(daisCentre).normalize());root.add(beam);
 const poolMap=texture(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'#b4d9ff35');g.addColorStop(.5,'#8dc3ff18');g.addColorStop(1,'#8dc3ff00');c.fillStyle=g;c.fillRect(0,0,w,h);});
 const pool=new T.Mesh(new T.PlaneGeometry(7,7),new T.MeshBasicMaterial({map:poolMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pool.rotation.x=-Math.PI/2;pool.position.copy(daisCentre).y=1.79;root.add(pool);
 const moonlight=new T.SpotLight('#a9ceff',180,32,.16,.72,1.4);moonlight.position.copy(breachCentre).add(new T.Vector3(0,-.4,0));moonlight.target.position.copy(daisCentre);root.add(moonlight,moonlight.target);
 const motes=[],positions=[];for(let i=0;i<70;i++){const t=rand(),p=daisCentre.clone().lerp(breachCentre,t);p.x+=(rand()-.5)*2.6;p.z+=(rand()-.5)*2.6;motes.push(p);positions.push(p.x,p.y,p.z);}
 const moteGeo=new T.BufferGeometry();moteGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));const dust=new T.Points(moteGeo,new T.PointsMaterial({color:'#cce3ff',size:.035,transparent:true,opacity:.65,depthWrite:false}));root.add(dust);
 return {update(time,motion){dust.position.x=motion?Math.sin(time*.13)*.1:0;dust.position.y=motion?Math.sin(time*.18)*.12:0;}};
}
