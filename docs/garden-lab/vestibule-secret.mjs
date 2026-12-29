import {createLibrary} from './hall-library.mjs';
import * as T from 'three';
import {createHall} from './hall-shell-geometry.mjs';

export function secretWall({scene,materials,m,stage,wake,grit}){
 const group=new T.Group();scene.add(group);
 const box=new T.BoxGeometry(1,1,1),stone=new T.InstancedMesh(box,m.purple,72);
 stone.frustumCulled=false;group.add(stone);
 const pose=new T.Object3D(),tiles=[];
 let seed=7271;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let row=0;row<9;row++)for(let col=0;col<8;col++){
  const x=(col-3.5)*.75,y=.375+row*.75;
  tiles.push({x,y,z:-19.92+.07*rand(),delay:(8-row)*.077+Math.abs(x)*.145+rand()*.27,
   dx:(x<0?-1:1)*(1+rand()*1.5),dz:rand()*1.75,roll:rand()*5-2.5});
  stone.setColorAt(tiles.length-1,new T.Color().setScalar(.83+rand()*.24));
 }
 // Dark mortar keeps the sky out of the seams until the disguise fails.
 const backing=new T.Mesh(new T.PlaneGeometry(6.04,6.78),new T.MeshBasicMaterial({color:'#110c0c'}));
 backing.position.set(0,3.37,-20.27);group.add(backing);
 const fault=new T.Line(new T.BufferGeometry().setFromPoints([[.67,6.74],[.59,6.42],[.65,6.21],[.29,5.94],[.31,5.8],[.1,5.68],[.16,5.53],[0,5.26],[-.22,5.1],[-.17,4.99],[-.33,4.83]].map(([x,y])=>new T.Vector3(x,y,-19.59))),new T.LineBasicMaterial({color:'#160e0b'}));
 group.add(fault);
 const gleam=new T.MeshBasicMaterial({color:'#ffdb83',toneMapped:false});
 const leak=new T.Mesh(new T.PlaneGeometry(.68,.72),gleam);leak.position.set(.375,4.875,-20.21);group.add(leak);
 const lamp=new T.PointLight('#ffac4b',4,5),glow=new T.PointLight('#ffbd5e',0,8),projection=new T.PointLight('#65e6d6',0,3.8);
 lamp.position.set(-3.7,1.96,-4.05);glow.position.set(.4,4.8,-18.95);projection.position.set(0,2.95,-11.65);
 group.add(lamp,glow,projection);
 const points=[],dustGeo=new T.BufferGeometry(),particles=new T.PointsMaterial({color:'#ffdfb2',size:.055,transparent:true,depthWrite:false});
 for(let i=0;i<340;i++)points.push(rand()*6-3,rand(),rand()*2);
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(points),3));
 const dust=new T.Points(dustGeo,particles);dust.frustumCulled=false;group.add(dust);
 let library;
 let elapsed=0,resolve,grand,age=0,reduced=false,clunk=false;
 function layout(t){
  const final=stage===3,crack=stage===2?T.MathUtils.smoothstep(t,.25,1):final?1:0;
  fault.visible=stage>0&&!final;
  fault.geometry.setDrawRange(0,Math.min(11,Math.floor(t*9)));
  backing.visible=!final;
  leak.visible=stage===2&&crack>0;glow.intensity=final?12+36*T.MathUtils.smoothstep(t,.6,2):crack*5;
  tiles.forEach(({x,y,z,delay,dx,dz,roll},i)=>{
   const drop=final?Math.max(0,t-delay):0;
   const f=Math.min(1,drop*drop*6/y);
   const shake=final&&!reduced&&t<delay?.026*Math.sin(t*49+i):0;
   const loose=i===52?crack:0;
   pose.position.set(x+dx*f+shake+.105*loose,y*(1-f)+(.18+Math.abs(dx)*.22)*f,z+.18*loose+dz*f);
   pose.rotation.set(roll*f+.13*loose,roll*f*.6,.14*loose+f*roll);
   pose.scale.set(.738,.738,.46);pose.updateMatrix();stone.setMatrixAt(i,pose.matrix);
  });
  stone.instanceMatrix.needsUpdate=true;
  dust.visible=!!resolve&&!reduced&&t<2.9;
  if(dust.visible){
   particles.opacity=.72*(1-T.MathUtils.smoothstep(t,1.35,2.9));
   for(let i=0;i<points.length;i+=3){
    const k=Math.max(0,t-points[i+1]*(final?1.3:.52));
    dustGeo.attributes.position.setXYZ(i/3,points[i]+.12*Math.sin(k*4+i),Math.max(.05,6.76-k*k*(final?4:1.7)), -19.48+points[i+2]*k*.72);
   }
   dustGeo.attributes.position.needsUpdate=true;
  }
  document.body.dataset.wall=String(stage);
 }
 layout(4);
 return {
  get active(){return !!resolve},
  get stage(){return stage},
  async show(next){
   if(resolve||next<=stage||next>3)return;
   if(next===3){
    grand=createHall(materials);grand.mesh.position.z=-44.54;group.add(grand.mesh);
    library=createLibrary(materials);
    library.root.position.z+=grand.mesh.position.z;
    group.add(library.root);
    const light=new T.PointLight('#ffbb55',35,9);light.position.set(-9.6,12.3,library.root.position.z);group.add(light);
   }
   stage=next;elapsed=0;clunk=false;reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(!reduced)grit.rumble(stage);
   return new Promise(done=>{resolve=done;layout(reduced?5:0);wake()});
  },
  update(dt,dais,camera){
   if(grand&&!reduced)grand.banner.flutter(performance.now()/1000);
   age+=dt;
   lamp.intensity=4.8+.28*Math.sin(age*8)-2.8*Math.max(0,Math.sin(age*2.47))**42;
   projection.intensity=dais.projecting?2.6+.45*Math.sin(age*13)-1.3*Math.max(0,Math.cos(age*4))**24:0;
   if(!resolve)return;
   elapsed+=dt;
   const final=stage===3,run=reduced?1.65:final?5.8:2.8;
   layout(reduced?5:elapsed);
   if(final&&elapsed>1.64&&!clunk&&!reduced){grit.impact();clunk=true}
   const pan=final?(reduced?1:T.MathUtils.smoothstep(elapsed,1.6,5.5)):0;
   camera.position.set(0,4.55-.42*pan,-9-18.54*pan);
   if(final){camera.fov=62+14*pan;camera.updateProjectionMatrix()}
   camera.rotation.set(.005+.4*pan,0,0,'YXZ');
   if(elapsed>=run){const done=resolve;resolve=null;dust.visible=false;done()}
  },
  dispose(){
   for(const o of [fault,backing]){o.geometry.dispose();o.material.dispose()}
   grand?.dispose();library?.dispose();box.dispose();stone.dispose();dustGeo.dispose();particles.dispose();leak.geometry.dispose();gleam.dispose();
   const geometries=new Set();
   grand?.mesh.traverse(o=>{if(o.isInstancedMesh){o.dispose();geometries.add(o.geometry)}});
   geometries.forEach(g=>g.dispose());group.removeFromParent();
  }
 };
}
