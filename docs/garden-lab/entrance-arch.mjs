import * as T from 'three';
import {createGoodBee} from './good-bee-actor.mjs';
import {GLTFLoader} from '/spelling-bee/vendor/three-addons-0.187.0.mjs';
import {disposePlant} from './garden-models.mjs';

// One authored prop shared by the tutorial and the explorable garden.
export function createEntranceArch({height=7.5}={}){
 const root=new T.Group();root.name='Moonbloom entrance arch';let disposed=false;
 const ready=new GLTFLoader().loadAsync('/spelling-bee/assets/entrance-arch/entrance-arch.glb?v=1').then(g=>{
  if(disposed){disposePlant(g.scene);return;}
  const box=new T.Box3().setFromObject(g.scene),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),scale=height/size.y;
  g.scene.scale.setScalar(scale);g.scene.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
  g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;for(const m of Array.isArray(o.material)?o.material:[o.material]){m.roughness=Math.max(.72,m.roughness||0);if(m.map)m.map.anisotropy=2;if(m.normalScale)m.normalScale.set(.45,.45);}}});root.add(g.scene);root.updateMatrixWorld(true);ornament(root,g.scene,height);root.userData.loaded=true;
 });
 return {root,ready,dispose(){disposed=true;disposePlant(root);}};
}

function ornament(root,model,height){
 const scale=height/7.5,c=document.createElement('canvas');c.width=256;c.height=1024;const ctx=c.getContext('2d');ctx.lineCap='round';
 for(const [width,color]of [[14,'#3de9bf30'],[6,'#70e6d2aa'],[2,'#c1fff0']]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(128,970);ctx.bezierCurveTo(50,700,190,300,128,55);ctx.stroke();for(let n=0;n<7;n++){const y=110+n*112,sign=n%2?1:-1;ctx.beginPath();ctx.moveTo(128,y+60);ctx.bezierCurveTo(128+sign*100,y+15,128+sign*70,y-25,128+sign*22,y+2);ctx.quadraticCurveTo(128,y+22,128,y+60);ctx.stroke();ctx.beginPath();ctx.arc(128+sign*48,y-15,5,0,7);ctx.stroke();}}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide,toneMapped:false});const ray=new T.Raycaster();
 for(const x of [-3.85,3.85]){const geo=new T.PlaneGeometry(1.1*scale,4.8*scale,12,48),p=geo.attributes.position;for(let i=0;i<p.count;i++){const px=p.getX(i)+x*scale,py=p.getY(i)+3.65*scale;ray.set(root.localToWorld(new T.Vector3(px,py,10*scale)),new T.Vector3(0,0,-1).transformDirection(root.matrixWorld));const hit=ray.intersectObject(model,true)[0];p.setXYZ(i,px,py,hit?root.worldToLocal(hit.point).z+.015:0);}geo.computeVertexNormals();root.add(new T.Mesh(geo,mat));}
 const petalGeo=new T.SphereGeometry(1,8,5),material=new T.MeshStandardMaterial({color:'#ffffff',roughness:.7}),batch=new T.InstancedMesh(petalGeo,material,1800),d=new T.Object3D();let index=0;root.add(batch);
 function put(x,y,z,sx,sy,sz,color,angle=0){d.position.set(x*scale,y*scale,z*scale);d.scale.set(sx*scale,sy*scale,sz*scale);d.rotation.z=angle;d.updateMatrix();batch.setMatrixAt(index,d.matrix);batch.setColorAt(index++,new T.Color(color));}
 for(let strand=0;strand<12;strand++){const side=strand<6?-1:1,x=side*(3.4+(strand%6)*.29),length=1.2+(strand%4)*.5;for(let k=0;k<15;k++){const t=k/14,xx=x+Math.sin(t*5+strand)*.12,y=7.1-t*length,z=.4+Math.cos(strand)*.25;put(xx,y,z,.08,.15,.035,'#628852',t*4);if(k%2===0){for(let j=0;j<5;j++){const a=j/5*6.28;put(xx+Math.sin(a)*.095,y+Math.cos(a)*.095,z+.07,.05,.10,.025,['#f2b7c5','#f5edd3','#a8cde9'][strand%3],-a);}put(xx,y,z+.1,.035,.035,.03,'#e7c781');}}}batch.count=index;
}

export function createArrivalBee(){
 const bee=createGoodBee('splling');bee.root.rotation.y=Math.PI;return bee;
}
