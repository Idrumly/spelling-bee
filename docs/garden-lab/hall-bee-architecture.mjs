import * as T from 'three';
import {brokenDomeGeometry,inDomeBreach,createHallAge} from './hall-age.mjs';

// Marble portico + living wax chambers. Shared meshes keep the ornament inexpensive.
export function createBeeArchitecture({scene,texture,rand,restored=0,marbleImage}){
 const wear=1-restored;
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.78,...extra});
 // World-space mapping keeps veins the same size on walls, flutes and small carvings.
 const marble=marbleImage;
 function marbleMaterial(color){
  const m=mat(color,{map:marble,roughness:.76-.15*restored});
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vStoneWorld;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    vec4 stonePosition=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
     stonePosition=instanceMatrix*stonePosition;
    #endif
    vStoneWorld=(modelMatrix*stonePosition).xyz;`);
   shader.fragmentShader='varying vec3 vStoneWorld;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec3 stoneP=vStoneWorld*.22;
    vec3 stoneN=abs(normalize(cross(dFdx(vStoneWorld),dFdy(vStoneWorld))));
    vec3 blend=pow(stoneN,vec3(4.0));blend/=max(dot(blend,vec3(1.0)),.001);
    vec4 stoneTex=texture2D(map,stoneP.yz)*blend.x+texture2D(map,stoneP.xz)*blend.y+texture2D(map,stoneP.xy)*blend.z;
    diffuseColor*=stoneTex;
    float footDamp=(1.0-smoothstep(1.3,4.0,vStoneWorld.y))*smoothstep(.35,.75,1.0-stoneTex.g);
    float rainTrack=pow(.5+.5*sin(vStoneWorld.x*8.3+stoneTex.r*3.0),8.0)*(1.0-smoothstep(8.5,12.0,vStoneWorld.y));
    diffuseColor.rgb*=mix(vec3(1.0),vec3(.43,.52,.35),clamp((footDamp*.9+rainTrack*.16)*${wear.toFixed(3)},0.0,.65));`);
   // Small, inferred surface relief, not a claimed measured PBR normal map.
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 stoneDx=dFdx(-vViewPosition),stoneDy=dFdy(-vViewPosition);
    vec3 stoneR1=cross(stoneDy,normal),stoneR2=cross(normal,stoneDx);
    float stoneDet=dot(stoneDx,stoneR1),stoneHeight=dot(stoneTex.rgb,vec3(.3333));
    vec3 stoneGrad=sign(stoneDet)*(dFdx(stoneHeight)*stoneR1+dFdy(stoneHeight)*stoneR2);
    normal=normalize(abs(stoneDet)*normal-.018*stoneGrad);`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+(.7-stoneTex.g)*.22,.3,1.0);`);
  };
  m.customProgramCacheKey=()=> 'hall-marble-world-v3-'+wear.toFixed(3);return m;
 }
 const stone=marbleMaterial(new T.Color('#c5baa3').lerp(new T.Color('#ece5d6'),restored)),pale=marbleMaterial(new T.Color('#e1d4b8').lerp(new T.Color('#fff3de'),restored));
 const gold=mat(new T.Color('#958052').lerp(new T.Color('#d2a04a'),restored),{metalness:.65,roughness:.64-.28*restored}),wax=mat('#f4d18b',{roughness:.56}),amber=mat('#e9a236',{emissive:'#d97c0c',emissiveIntensity:.08+.2*restored,roughness:.23,metalness:.18});
 const deepHoney=mat('#8e4e15',{emissive:'#a95d06',emissiveIntensity:.2+.15*restored}),dark=mat('#57402a'),green=mat('#466d5b'),lit=mat('#ffdb80',{emissive:'#ffc24c',emissiveIntensity:.45+.35*restored});
 const box=new T.BoxGeometry(1,1,1),hex=new T.CylinderGeometry(1,1,1,6),sphere=new T.SphereGeometry(1,16,10);
 function mesh(g,m,x,y,z,sx=1,sy=1,sz=1,parent=scene){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function block(m,x,y,z,w,h,d,parent=scene){return mesh(box,m,x,y,z,w,h,d,parent);}
 function tube(points,radius,material,parent=scene,segments=48){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(curve,segments,radius,6,false),material);parent.add(m);return m;}
 const dummy=new T.Object3D();
 function instances(g,m,items,parent=scene){const batch=new T.InstancedMesh(g,m,items.length);for(let i=0;i<items.length;i++){const p=items[i];dummy.position.set(...p.pos);dummy.scale.set(...(p.scale||[1,1,1]));dummy.rotation.set(...(p.rot||[0,0,0]));dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);if(p.color)batch.setColorAt(i,new T.Color(p.color));}batch.castShadow=true;batch.receiveShadow=true;parent.add(batch);return batch;}
 function hexPath(r){const path=new T.Shape();for(let k=0;k<6;k++){const a=k*Math.PI/3;if(k===0)path.moveTo(Math.cos(a)*r,Math.sin(a)*r);else path.lineTo(Math.cos(a)*r,Math.sin(a)*r);}path.closePath();return path;}
 const cell=hexPath(1);cell.holes.push(new T.Path(hexPath(.79).getPoints()));
 const cellRim=new T.ExtrudeGeometry(cell,{depth:.42,bevelEnabled:true,bevelSegments:3,bevelSize:.065,bevelThickness:.055,steps:1}),cellBack=new T.ShapeGeometry(hexPath(.79));
 function comb({x,y,z,r,cols,rows,inside,parent=scene}){
  const rims=[],centres=[],backs=[];
  for(let col=-cols;col<=cols;col++)for(let row=-rows;row<=rows;row++){
   const px=col*r*1.52,py=(row+(Math.abs(col)%2)*.5)*r*Math.sqrt(3);
   if(!inside(px,py))continue;
   rims.push({pos:[x+px,y+py,z],scale:[r,r,r]});
   backs.push({pos:[x+px,y+py,z+.005],scale:[r,r,r]});
   centres.push({pos:[x+px,y+py,z+.012],scale:[r*.72,r*.72,.06],color:new T.Color().setHSL(.085+rand()*.035,.86,.42+rand()*.17)});
  }
  instances(cellRim,wax,rims,parent);instances(cellBack,deepHoney,backs,parent);instances(cellBack,amber,centres,parent);
 }
 // Wide ceremonial steps, hexagonal paving, and a slightly discoloured plinth.
 for(let i=0;i<5;i++){
  const w=30-i*.78,d=33-i*.85,g=new T.BoxGeometry(w,.26,d,64,1,2),v=g.attributes.position;
  for(let j=0;j<v.count;j++){const x=v.getX(j);if(v.getZ(j)>d/2-.01&&v.getY(j)>0){const chip=(Math.exp(-(((x+7.4)/.65)**2))+Math.exp(-(((x-9.1)/.85)**2)))*.16*(.75+.25*Math.sin(x*19+i));v.setY(j,v.getY(j)-chip*wear);v.setZ(j,v.getZ(j)-chip*wear);}}
  g.computeVertexNormals();mesh(g,i===4?pale:stone,0,.06+i*.23,-9+i*.1);
 }
 const tiles=[];for(let col=-10;col<=10;col++)for(let row=0;row<18;row++){const x=col*1.18,z=5-row*1.36+(Math.abs(col)%2)*.68;if(Math.abs(x)<12&&z>-24)tiles.push({pos:[x,1.04,z],scale:[.77,.05,.77],color:row%4===0?'#e0cda6':'#f0e7d2'});}
 instances(hex,stone,tiles);
 // Flutes are part of the shaft silhouette, rather than lines on a flat cylinder.
 const shaft=new T.CylinderGeometry(.66,.81,8,160,12),p=shaft.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),r=Math.hypot(x,z);if(r<.1)continue;const angle=Math.atan2(z,x),wave=1-.055*(.5+.5*Math.cos(angle*20)),entasis=1+.022*Math.sin((y+4)/8*Math.PI);p.setX(i,x*wave*entasis);p.setZ(i,z*wave*entasis);}shaft.computeVertexNormals();
 const columns=[[-11.5,0],[-4.55,0],[4.55,0],[11.5,0]];for(const x of [-11.5,11.5])for(let z=-5;z>=-23;z-=4.5)columns.push([x,z]);
 instances(shaft,stone,columns.map(([x,z])=>({pos:[x,5.8,z]})));
 const bases=[],rings=[],capitals=[];
 for(const [x,z]of columns){bases.push({pos:[x,1.28,z],scale:[1.12,.38,1.12]},{pos:[x,1.58,z],scale:[.94,.23,.94]});rings.push({pos:[x,1.75,z],scale:[.83,.08,.83]},{pos:[x,9.82,z],scale:[.8,.1,.8]});capitals.push({pos:[x,10.15,z],scale:[1.12,.55,.95]});}
 instances(hex,pale,bases);instances(hex,gold,rings);instances(box,pale,capitals);
 // Ionic scrolls echo a curled proboscis; small leaf wings grow from each capital.
 const scrollPoints=[];for(let i=0;i<60;i++){const t=i/59*Math.PI*3.6,r=.32*(1-i/65);scrollPoints.push([Math.cos(t)*r,Math.sin(t)*r,0]);}
 const scrollGeo=new T.TubeGeometry(new T.CatmullRomCurve3(scrollPoints.map(p=>new T.Vector3(...p))),60,.055,5,false),scrolls=[],capitalWings=[];
 for(const [x,z]of columns)for(const side of [-1,1]){scrolls.push({pos:[x+side*.68,10.08,z+.58],rot:[0,0,side===1?0:Math.PI]});capitalWings.push({pos:[x+side*.35,10,z+.44],scale:[.45,.18,.1],rot:[0,0,side*.4]});}
 instances(scrollGeo,pale,scrolls);instances(sphere,gold,capitalWings);
 for(const x of [-11.5,11.5]){block(stone,x,10.7,-11.5,2,.7,26);block(gold,x,11.08,-11.5,2.2,.09,26.3);}
 block(stone,0,10.75,0,26.5,.7,2.7);block(gold,0,11.13,0,27,.09,2.9);block(pale,0,11.56,0,26.4,.75,2.5);block(pale,0,12.05,0,27.3,.22,3);
 const dentils=[];for(let i=0;i<56;i++)if(!([7,8,44].includes(i)&&wear>.3))dentils.push({pos:[-13+i*.47,11.95,1.44],scale:[.22,.22,.22]});instances(box,pale,dentils);
 // Hairline fractures slowly disappear along the old cornice and door stones.
 const fractureMaterial=new T.LineBasicMaterial({color:'#675c48',transparent:true,opacity:.48*wear});
 for(const [x,y,z]of [[-10,10.85,1.37],[-5.5,11.03,1.37],[6.8,10.9,1.37],[10.7,12.15,1.54],[-3.8,6.7,-2.56],[3.8,3.7,-2.56]]){
  const points=[[x,y,z],[x+.14,y-.14,z],[x+.04,y-.3,z],[x+.18,y-.5,z]];
  scene.add(new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),fractureMaterial));
 }
 // A continuous Greek-key course transitions into the repeating bee cells.
 const meander=[];for(let i=0;i<34;i++){const x=-12.6+i*.76;meander.push({pos:[x,11.54,1.29],scale:[.045,.37,.05]},{pos:[x+.21,11.74,1.29],scale:[.45,.045,.05]},{pos:[x+.42,11.6,1.29],scale:[.045,.29,.05]},{pos:[x+.3,11.45,1.29],scale:[.26,.045,.05]});}instances(box,gold,meander);
 const triangle=new T.Shape();triangle.moveTo(-13.6,0);triangle.lineTo(0,3.1);triangle.lineTo(13.6,0);triangle.closePath();
 mesh(new T.ExtrudeGeometry(triangle,{depth:1.4,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:2}),pale,0,12.2,-.8);
 tube([[-13.4,12.35,.78],[0,15.35,.78],[13.4,12.35,.78]],.08,gold,scene,2);
 comb({x:0,y:13,z:.67,r:.46,cols:17,rows:3,inside:(x,y)=>y>-.45&&y<1.83-Math.abs(x)*.225});
 function beeCrest(x,y,z,size=1,parent=scene){
  mesh(sphere,gold,x,y,z,.27*size,.62*size,.13*size,parent);
  mesh(sphere,gold,x,y+.68*size,z,.22*size,.22*size,.16*size,parent);
  for(const side of [-1,1])for(let i=0;i<2;i++){
   const wing=mesh(sphere,pale,x+side*(.52+i*.12)*size,y+(.3-i*.35)*size,z-.04,.6*size,.23*size,.06*size,parent);wing.rotation.z=side*(.6-i*.85);
  }
  for(let j=-1;j<=1;j++)block(dark,x,y+j*.23*size,z+.13*size,.47*size,.065*size,.03*size,parent);
 }
 beeCrest(0,13.65,1.1,1.25);
 // A domed hive rises above the portico: marble ribs around warm wax tiers.
 const drum=mesh(new T.CylinderGeometry(9.5,10.2,2,48,1,true),stone,0,12,-12);drum.rotation.y=Math.PI/12;
 const innerDome=marbleMaterial('#d7c9af');innerDome.side=T.BackSide;
 mesh(brokenDomeGeometry(true).geometry,innerDome,0,13,-12,9.2625,8.2875,9.2625);
 const ceilingShape=new T.Shape();ceilingShape.moveTo(-11.6,-12);ceilingShape.lineTo(11.6,-12);ceilingShape.lineTo(11.6,12);ceilingShape.lineTo(-11.6,12);ceilingShape.closePath();
 const ceilingHole=new T.Path();ceilingHole.absarc(0,0,9.3,0,Math.PI*2,true);ceilingShape.holes.push(ceilingHole);
 const ceiling=mesh(new T.ShapeGeometry(ceilingShape),stone,0,12.95,-12);ceiling.rotation.x=Math.PI/2;
 const domeCut=brokenDomeGeometry(),domeGeo=domeCut.geometry;
 mesh(domeGeo,pale,0,13,-12,9.5,8.5,9.5);
 function brokenRib(points,radius){let run=[];for(const p of points){if(inDomeBreach(...p)){if(run.length>1)tube(run,radius,gold);run=[];}else run.push(p);}if(run.length>1)tube(run,radius,gold);}
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,points=[];for(let j=0;j<=32;j++){const t=j/32*Math.PI/2;points.push([Math.sin(a)*9.55*Math.sin(t),13+8.55*Math.cos(t),-12+Math.cos(a)*9.55*Math.sin(t)]);}
  brokenRib(points,.085);
 }
 for(let j=0;j<5;j++){const t=.38+j*.25,r=9.57*Math.sin(t),y=13+8.57*Math.cos(t);const points=[];for(let k=0;k<=128;k++){const a=k/128*Math.PI*2;points.push([Math.sin(a)*r,y,-12+Math.cos(a)*r]);}brokenRib(points,.06);}
 mesh(hex,gold,0,21.65,-12,.55,.35,.55);
 const crown=new T.Group();crown.position.set(0,22.4,-12);scene.add(crown);
 for(let i=0;i<3;i++){const ring=mesh(new T.TorusGeometry(.65,.045,6,6),gold,0,0,0,1,1,1,crown);ring.rotation.y=i*Math.PI/3;}
 mesh(sphere,lit,0,0,0,.23,.3,.23,crown);mesh(hex,gold,0,23.2,-12,.14,.3,.14);
 // Front wall panels hold deep amber comb behind an ivory scalloped rim.
 block(stone,-7.5,5.7,-3.8,8.7,9.5,.8);block(stone,7.5,5.7,-3.8,8.7,9.5,.8);
 for(const side of [-1,1]){
  const x=side*8.1;
  comb({x,y:5.9,z:-3.28,r:.64,cols:3,rows:4,inside:(px,py)=>Math.abs(px)<2.45&&py> -3.35&&py<3.3&&px*px/7+py*py/15<1});
  const arch=[];for(let j=0;j<=30;j++){const a=j/30*Math.PI;arch.push([x+Math.cos(a)*2.8,6.2+Math.sin(a)*3.4,-3.18]);}tube(arch,.12,pale);
  block(pale,x-2.8,3.8,-3.18,.24,4.8,.26);block(pale,x+2.8,3.8,-3.18,.24,4.8,.26);block(pale,x,1.4,-3.16,5.8,.23,.32);
 }
 // Rounded doorway: actual arched geometry, with an open passage behind both leaves.
 function archPath(r,base,top){const path=new T.Shape();path.moveTo(-r,0);path.lineTo(r,0);path.lineTo(r,base);path.bezierCurveTo(r,top,r*.55,top,0,top);path.bezierCurveTo(-r*.55,top,-r,top,-r,base);path.closePath();return path;}
 const frameShape=archPath(3.75,5.8,9.8);frameShape.holes.push(new T.Path(archPath(3.2,5.8,9).getPoints(32)));
 mesh(new T.ExtrudeGeometry(frameShape,{depth:.5,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:2}),pale,0,1.1,-3.1);
 const doorShape=new T.Shape();doorShape.moveTo(0,0);doorShape.lineTo(3.2,0);doorShape.lineTo(3.2,9);doorShape.bezierCurveTo(1.2,9,0,9,0,5.8);doorShape.closePath();
 const doorGeometry=new T.ExtrudeGeometry(doorShape,{depth:.22,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2});const doors=[];
 for(const side of [-1,1]){
  const pivot=new T.Group();pivot.position.set(side*3.2,1.1,-2.8);scene.add(pivot);doors.push({pivot,side});
  mesh(doorGeometry,gold,0,0,0,-side,1,1,pivot);
  comb({x:-side*1.6,y:4.3,z:.25,r:.36,cols:2,rows:6,parent:pivot,inside:(x,y)=>Math.abs(x)<1.2&&y> -3.8&&y<3.6});
  for(let i=0;i<5;i++){mesh(new T.TorusGeometry(.23,.035,6,6),pale,-side*1.6,1.3+i*1.5,.43,1,1,1,pivot);mesh(sphere,lit,-side*1.6,1.3+i*1.5,.44,.12,.16,.05,pivot);}
  mesh(sphere,dark,-side*2.96,4.4,.48,.1,.32,.08,pivot);
 }
 // Stonework above the door is recessed under the porch, leaving its arch readable.
 block(stone,0,10.8,-3.8,7,.6,.8);
 for(const side of [-1,1])block(stone,side*11.6,5.8,-14,.7,9.7,20);
 block(stone,0,5.8,-25,24,9.7,1);
 block(stone,0,11.8,-25,24,2.4,1);for(const side of [-1,1])block(stone,side*11.6,11.8,-14,.7,2.4,20);
 // A coffered, honeycomb roof frames the view toward the competition circle.
 block(stone,0,11.9,-1.8,26,.35,5);block(pale,0,11.4,-24,24,.35,2);
 for(const side of [-1,1]){block(stone,side*10.5,11.5,-14,3,.3,20);}
 const dais=mesh(new T.CylinderGeometry(4.2,4.6,.65,64),pale,0,1.4,-19);
 for(const [r,m]of [[3.95,gold],[3.5,lit]])mesh(new T.TorusGeometry(r,.055,6,64),m,0,1.76,-19).rotation.x=-Math.PI/2;
 mesh(new T.TorusGeometry(2.6,.1,8,64),gold,0,6,-24.43);comb({x:0,y:6,z:-24.4,r:.5,cols:3,rows:3,inside:(x,y)=>x*x+y*y<5.3});beeCrest(0,6,-24.05,1.8);
 for(const side of [-1,1]){block(mat('#5d7566'),side*6.5,5.8,-24.4,1.9,6,.08);block(gold,side*6.5,8.9,-24.25,2.2,.1,.15);beeCrest(side*6.5,7.4,-24.2,.6);}
 const glow=new T.PointLight('#ffca6e',28,28,2);glow.position.set(0,6,-17);scene.add(glow);
 for(let z=4;z>=-14;z-=2.3){const ring=mesh(new T.TorusGeometry(.7,.026,5,6),gold,0,1.09,z);ring.rotation.x=-Math.PI/2;}
 const age=createHallAge(scene,{stone,pale,gold,texture,wear,rim:domeCut.rim});
 return {stone,pale,gold,green,lit,doors,columns,age};
}
