import * as T from 'three';
const tau=Math.PI*2;
export function texture(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'));
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 return map;
}

export function branchBuilder(random,barkTint){
 const pos=[],uv=[],index=[],color=[];
 // Parallel frames follow the curves so the grooves turn with the wood.
 function limb(path,radii,steps,sides){
  const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
  const frames=curve.computeFrenetFrames(steps,false),offset=pos.length/3;
  const phase=random()*tau;
  for(let i=0;i<=steps;i++){
   const t=i/steps,u=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(u));
   const center=curve.getPointAt(t),radius=T.MathUtils.lerp(radii[j],radii[j+1],u-j);
   for(let k=0;k<=sides;k++){
    const a=k/sides*tau+t*.94+phase;
    const ridge=Math.cos(5*a-3*t)+.4*Math.sin(8*a);
    const r=radius*(1+.092*ridge);
    const v=center.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r);
    pos.push(...v.toArray());uv.push(k/sides+phase/tau,t*Math.max(1,steps/14));
    const tint=barkTint(ridge);
    tint.multiplyScalar(.56+.44*Math.min(1,Math.max(0,v.y/3)));color.push(...tint.toArray());
    const b=offset+i*(sides+1)+k;
    if(i<steps&&k<sides)index.push(b,b+1,b+sides+1,b+1,b+sides+2,b+sides+1);
   }
  }
 }
 return {limb,geometry(){
   const wood=new T.BufferGeometry();
   for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',color,3]])wood.setAttribute(key,new T.Float32BufferAttribute(data,n));
   wood.setIndex(index);wood.computeVertexNormals();
   return wood;
 }};
}
