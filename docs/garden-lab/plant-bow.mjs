import * as T from 'three';
// Apply once, before generating speaking/awakening morphs. Roots remain unchanged.
export function inclineFlowerHead(root,degrees=20){
 root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(root),height=box.max.y-box.min.y;
 if(!Number.isFinite(height)||height<=0)return;
 const pivotY=box.min.y+height*.66,pivotZ=(box.min.z+box.max.z)/2,point=new T.Vector3();
 root.traverse(mesh=>{if(!mesh.isMesh||mesh.isSkinnedMesh)return;
  const g=mesh.geometry.clone(),p=g.attributes.position,values=new Float32Array(p.count*3),inverse=mesh.matrixWorld.clone().invert();
  for(let i=0;i<p.count;i++){
   point.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(mesh.matrixWorld);
   const weight=T.MathUtils.smoothstep((point.y-box.min.y)/height,.48,.8),a=T.MathUtils.degToRad(degrees)*weight,y=point.y-pivotY,z=point.z-pivotZ;
   point.y=pivotY+y*Math.cos(a)-z*Math.sin(a);point.z=pivotZ+y*Math.sin(a)+z*Math.cos(a);
   point.applyMatrix4(inverse);values.set([point.x,point.y,point.z],i*3);
  }
  g.setAttribute('position',new T.BufferAttribute(values,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();mesh.geometry.dispose();mesh.geometry=g;
 });
}
