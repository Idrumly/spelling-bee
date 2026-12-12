import * as T from 'three';
import {gardenRoutes,trailLandmarks} from './garden-routes.mjs';
import {heightAt} from './garden-exploration.mjs';

export function createGardenTrails(scene){
 const root=new T.Group();root.name='Moonbloom walking trails';scene.add(root);
 const positions=[],uvs=[],indices=[],edges=[];
 for(const route of gardenRoutes)for(let j=1;j<route.points.length;j++){
  const a=route.points[j-1],b=route.points[j],length=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/length,nz=(b.x-a.x)/length,n=Math.ceil(length/.45),start=positions.length/3;
  for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,half=route.width*.5;
   for(const side of [-1,1]){const px=x+nx*half*side,pz=z+nz*half*side;positions.push(px,heightAt(px,pz)+.035,pz);uvs.push(side<0?0:1,i*.3);if(i%3===0)edges.push([px,pz,i+j]);}
   if(i<n){const k=start+i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
 }
 const map=new T.TextureLoader().load('./assets/sanctuary/weathered-stone.webp');map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
 const mask=document.createElement('canvas');mask.width=128;mask.height=32;const ctx=mask.getContext('2d'),fade=ctx.createLinearGradient(0,0,128,0);fade.addColorStop(0,'black');fade.addColorStop(.15,'white');fade.addColorStop(.85,'white');fade.addColorStop(1,'black');ctx.fillStyle=fade;ctx.fillRect(0,0,128,32);const alphaMap=new T.CanvasTexture(mask);
 root.add(new T.Mesh(geo,new T.MeshStandardMaterial({map,alphaMap,transparent:true,depthWrite:false,color:'#a898b4',roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})));
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({map,color:'#897394',roughness:1}),edges.length),d=new T.Object3D();
 edges.forEach(([x,z,i],n)=>{d.position.set(x,heightAt(x,z)+.045,z);d.scale.set(.16+(i%3)*.02,.09,.2);d.rotation.set(0,i*.8,.1);d.updateMatrix();stones.setMatrixAt(n,d.matrix);});root.add(stones);
 // Each junction has a distinct stationary silhouette and a softly luminous stone.
 for(const [i,p]of trailLandmarks.entries()){
  const group=new T.Group();group.position.set(p.x+1.8,heightAt(p.x+1.8,p.z),p.z);root.add(group);
  const base=new T.Mesh(new T.CylinderGeometry(.2,.4,1.4,7),new T.MeshStandardMaterial({map,color:'#85788f',roughness:1}));base.position.y=.7;group.add(base);
  const m=new T.MeshBasicMaterial({color:p.color});const crown=new T.Mesh(i===0?new T.TorusGeometry(.34,.045,6,24):i===1?new T.OctahedronGeometry(.3):i===2?new T.IcosahedronGeometry(.3,0):new T.TorusKnotGeometry(.22,.035,32,5),m);crown.position.y=1.65;group.add(crown);
 }
 return root;
}
