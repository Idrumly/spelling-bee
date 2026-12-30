import * as T from 'three';

// Cast each repeated part once. Keep the left and right wings detachable.
const gold='#ffc364',brass='#b86d27',violet='#582773',edge='#ffe397';
function casting(){
 const pos=[],normal=[],colors=[],index=[];
 function add(g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const offset=pos.length/3,tint=new T.Color(color);
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  pos.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array);
  for(let k=0;k<g.attributes.position.count;k++)colors.push(tint.r,tint.g,tint.b);
  if(g.index)for(const i of g.index.array)index.push(offset+i);
  else for(let i=0;i<g.attributes.position.count;i++)index.push(offset+i);
  g.dispose();
 }
 function oval(color,x,y,z,a,b,c,angle=0){
  add(new T.SphereGeometry(1,10,7).scale(a,b,c),color,x,y,z,0,0,angle);
 }
 function tube(points,r,color=gold,n=7){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  add(new T.TubeGeometry(path,n,r,5,false),color);
 }
 function mesh(){
  const geo=new T.BufferGeometry();
  for(const [key,array] of [['position',pos],['normal',normal],['color',colors]])
   geo.setAttribute(key,new T.Float32BufferAttribute(array,3));
  geo.setIndex(index);return geo;
 }
 return {add,oval,tube,mesh};
}

function body(){
 const b=casting(),bloom=casting();
 // Curved shoulders and individually cast enamel bands taper to a point.
 const levels=[[-1.05,.005],[-.91,.088],[-.77,.16],[-.65,.21],[-.51,.252],[-.38,.268],[-.24,.248],[-.1,.18]];
 for(let i=1;i<levels.length;i++){
  const [y,r]=levels[i-1],[top,R]=levels[i];
  b.add(new T.CylinderGeometry(R,r,top-y,20,1,true).scale(1,1,.86),i%2?gold:violet,0,(y+top)/2,0);
  b.add(new T.TorusGeometry(R,.012,4,20).scale(1,.86,1),edge,0,top,0,Math.PI/2);
 }
 // Gilded socket ties the casting into the stone shaft.
 b.add(new T.CylinderGeometry(.3,.34,.42,16),brass,0,0,-.23,Math.PI/2);
 b.add(new T.TorusGeometry(.3,.028,5,20),gold,0,0,-.07);
 b.oval(gold,0,.401,.02,.267,.236,.223);
 for(const s of [-1,1]){
  b.oval(brass,s*.186,.402,.16,.114,.166,.092,s*.23);
  const eye=new T.IcosahedronGeometry(1,1).scale(.103,.15,.094);eye.computeVertexNormals();
  b.add(eye,violet,s*.189,.405,.21,0,0,.22*s);
  b.tube([[s*.087,.586,.05],[s*.165,.751,.059],[s*.336,.78,.08],[s*.407,.728,.105]],.018);
  b.oval(gold,s*.407,.728,.105,.046,.046,.046);
  b.oval(brass,s*.26,.017,.003,.089,.197,.14);
  b.tube([[s*.22,-.115,.05],[s*.341,-.298,.02],[s*.41,-.517,-.09],[s*.49,-.608,-.226]],.027);
 }
 b.oval(brass,0,0,.051,.324,.339,.246);
 b.add(new T.TorusGeometry(.26,.029,6,28),gold,0,0,.237);
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16;
  b.add(new T.OctahedronGeometry(.017),edge,.26*Math.cos(a),.26*Math.sin(a),.266);
 }
 b.oval(violet,0,0,.228,.252,.252,.063);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  bloom.oval(gold,.143*Math.sin(a),.143*Math.cos(a),.3,.051,.085,.055,-a);
 }
 bloom.oval('#ffeda1',0,0,.334,.063,.063,.061);
 return [b.mesh(),bloom.mesh()];
}

function wings(){
 const frame=casting(),glass=casting(),broken=casting(),shard=casting();
 const contours=[
  [[.24,.074],[.65,.322],[1.18,.683],[1.57,.838],[1.67,.704],[1.51,.337],[1.24,.112],[.83,.044],[.24,.074]],
  [[.25,-.025],[.72,-.018],[1.08,-.114],[1.25,-.341],[1.15,-.46],[.84,-.448],[.54,-.32],[.25,-.025]]
 ];
 for(const contour of contours){
  const path=new T.SplineCurve(contour.map(v=>new T.Vector2(...v)));
  const outline=path.getPoints(38);
  const panel=new T.ShapeGeometry(new T.Shape(outline));
  // Curved panes catch light differently at the tip and the root.
  const p=panel.attributes.position;
  for(let i=0;i<p.count;i++)p.setZ(i,.014*Math.sin(p.getX(i)*6));
  panel.computeVertexNormals();glass.add(panel,'#fff6cd');
  frame.tube(contour.map(([x,y])=>[x,y,0]),.034,gold,26);
 }
 for(const line of [
  [[.24,.08],[.81,.287],[1.34,.6],[1.635,.779]],
  [[.4,.123],[.91,.175],[1.275,.272],[1.531,.348]],
  [[.63,.31],[.84,.307],[.933,.187]],
  [[.97,.544],[1.15,.495],[1.254,.56]],
  [[1.15,.495],[1.279,.274],[1.199,.105]],
  [[1.336,.601],[1.52,.546],[1.594,.487]],
  [[.29,-.042],[.78,-.167],[1.205,-.405]],
  [[.537,-.311],[.648,-.123],[.856,-.038]],
  [[.83,-.445],[.975,-.269],[1.103,-.145]]
 ])frame.tube(line.map(([x,y])=>[x,y,0]),.016,edge,5);
 for(let i=0;i<5;i++){
  const h=.12-i*.068;
  broken.tube([[.23,h,0],[.36,h*1.52,0],[.47+.053*i,h*2.42-.06,.1*Math.sin(i*4)]],.021,brass,4);
 }
 const chip=new T.Shape([new T.Vector2(.31,.06),new T.Vector2(.54,.19),new T.Vector2(.455,.02),new T.Vector2(.49,-.05),new T.Vector2(.33,.01)]);
 shard.add(new T.ShapeGeometry(chip),'#bde0d9');
 return [frame.mesh(),glass.mesh(),broken.mesh(),shard.mesh()];
}

export function columnBees(){
 const root=new T.Group(),batches=[];
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.32,envMapIntensity:1.35});
 // Patina gathers in islands, disappearing as the bronze is polished.
 metal.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 castPoint; varying float polish;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n castPoint=position;polish=instanceColor.r;');
  shader.fragmentShader='varying vec3 castPoint; varying float polish;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 q=castPoint*31.;
   float tarnish=sin(q.x+sin(q.y))*cos(q.y+q.z)+.43*sin(4.*q.y-q.x)+.27*cos(q.x*9.+q.z);
   // A narrow branching fracture through the most heavily charred abdomens.
   float fissure=abs(q.x+.22*q.y-1.25*sin(.81*q.y)-.7*sin(2.4*q.y));
   if(polish<.52 && q.y< -9. && q.y> -26. && q.z>0.)
    diffuseColor.rgb*=.09+.91*smoothstep(.08,.55,fissure);
   float wear=(1.-polish)*smoothstep(-.45,1.1,tarnish);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.023,.056,.045),wear);
  `).replace('#include <emissivemap_fragment>',`
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   float bevel=pow(max(0.,dot(normal,normalize(vec3(-.5,.64,.58)))),6.);
   totalEmissiveRadiance=diffuseColor.rgb*(.105+.17*rim+.43*bevel);
   float line=pow(max(0.,dot(normal,normalize(vec3(-.36,.23,.9)))),46.);
   totalEmissiveRadiance+=line*vec3(1.,.81,.49)*polish*polish*.77;
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor+=.46*(1.-polish);');
 };
 const pearl=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.79,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,shininess:55,specular:'#fff6bf'});
 pearl.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 vein;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vein=position.xy;');
  shader.fragmentShader='varying vec2 vein;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float ripple=sin(18.*vein.x+3.*sin(vein.y*19.))+cos(37.*vein.y+2.*cos(vein.x*41.));
   float gleam=dot(normal,normalize(vViewPosition));
   vec3 opal=mix(vec3(.17,.8,.91),vec3(1.,.58,.24),.5+.5*sin(gleam*11.+ripple));
   outgoingLight=outgoingLight*.54+diffuseColor.rgb*opal*(.32+.48*abs(gleam)+ripple*.11);
   #include <opaque_fragment>
  `);
 };
 const glow=new T.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.3});
 glow.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   float rim=max(0.,dot(normal,normalize(vViewPosition)));
   totalEmissiveRadiance=diffuseColor.rgb*(.11+pow(rim,3.)*.78);
  `);
 };
 function batch(geo,mat){
  const mesh=new T.InstancedMesh(geo,mat,16);root.add(mesh);batches.push(mesh);return mesh;
 }
 const [thorax,flower]=body(),[frame,glass,broken,shard]=wings();
 const cast=batch(thorax,metal),stars=batch(flower,glow),veins=batch(frame,metal),panes=batch(glass,pearl),stubs=batch(broken,metal),chips=batch(shard,pearl);
 const pose=new T.Object3D(),tone=new T.Color();
 function put(batch,matrix,strength){
  batch.setMatrixAt(batch.count,matrix);
  batch.setColorAt(batch.count++,tone.setScalar(strength));
 }
 function set(progress,lift=0){
  for(const mesh of batches)mesh.count=0;
  let i=0;
  for(const z of [0,-8,16,-16])for(const side of [-1,1]){
   const order=[5,1,6,3,2,4,7,8][i],damage=[1,0,2,1,1,0,1,2][i++];
   const restored=progress>=order/8;
   const kindle=T.MathUtils.smoothstep(progress,(order-1)/8,order/8);
   const polish=restored?1:.68-.13*damage+.07*progress;
   const yaw=-side*1.14;
   pose.position.set(side*9.4+.848*Math.sin(yaw),6.83,z+.848*Math.cos(yaw));
   pose.rotation.set(-.09,yaw,0,'YXZ');pose.scale.setScalar(1);
   pose.updateMatrix();
   put(cast,pose.matrix,polish);put(stars,pose.matrix,.4+1.35*kindle);
   for(const hand of [-1,1]){
    const wing=pose.matrix.clone().multiply(new T.Matrix4().makeRotationY(hand<0?Math.PI:0));
    if(!restored&&(damage===2||damage===1&&hand===side)){
     put(stubs,wing,polish);put(chips,wing,polish);
     // A detached wing lies alongside its own pedestal, clear of the aisle.
     const fallen=new T.Matrix4().makeRotationFromEuler(new T.Euler(-Math.PI/2,0,-side*hand*.51));
     fallen.setPosition(side*8.29,.122,z+hand*1.83);
     if(lift>0&&progress<order/8&&progress>=order/8-.01){
      const start=new T.Vector3(),end=new T.Vector3(),a=new T.Quaternion(),b=new T.Quaternion(),scale=new T.Vector3();
      fallen.decompose(start,a,scale);wing.decompose(end,b,scale);
      start.lerp(end,lift);start.x-=side*Math.sin(Math.PI*lift)*.85;
      fallen.compose(start,a.slerp(b,lift),scale);
     }
     put(veins,fallen,polish);put(panes,fallen,polish);
    }else{
     put(veins,wing,polish);put(panes,wing,polish);
    }
   }
  }
  for(const mesh of batches){
   mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   mesh.computeBoundingSphere();
  }
 }
 set(0);
 return {root,set,dispose(){
  root.removeFromParent();
  for(const mesh of batches){mesh.dispose();mesh.geometry.dispose()}
  metal.dispose();pearl.dispose();glow.dispose();
 }};
}
