import {flowerColour} from './flower-colours.mjs';
// Small material shader only: no new geometry, texture downloads or render passes.
export function applyFlowerColour(root,id='original'){
 const palette=flowerColour(id);if(!palette.rgb)return;
 root.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.geometry.attributes.position)return;
  mesh.geometry.computeBoundingBox();const box=mesh.geometry.boundingBox;
  const bottom=box.min.y,span=Math.max(.001,box.max.y-bottom);
  mesh.material=(Array.isArray(mesh.material)?mesh.material:[mesh.material]).map(source=>{
   const mat=source.clone(),previous=source.onBeforeCompile,cache=source.customProgramCacheKey();
   mat.onBeforeCompile=shader=>{
    previous.call(mat,shader);
    shader.vertexShader='varying float petalHeight;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\npetalHeight=(position.y-(${bottom.toFixed(8)}))/${span.toFixed(8)};`);
    shader.fragmentShader='varying float petalHeight;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 pc=diffuseColor.rgb;vec3 pt=vec3(${palette.rgb.map(n=>n.toFixed(4)).join(',')});
     float green=smoothstep(0.01,0.12,pc.g-max(pc.r,pc.b));
     float mask=smoothstep(0.48,0.72,petalHeight)*(1.0-green)*smoothstep(0.035,0.18,max(pc.r,max(pc.g,pc.b)))*(1.0-smoothstep(0.82,1.0,min(pc.r,min(pc.g,pc.b))))*0.88;
     float light=dot(pc,vec3(0.2126,0.7152,0.0722))/max(0.1,dot(pt,vec3(0.2126,0.7152,0.0722)));
     diffuseColor.rgb=mix(pc,min(vec3(1.0),pt*light),mask);`);
    if(id==='gold')shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0,0.55,0.07)*mask*0.25;');
   };
   mat.customProgramCacheKey=()=>cache+'-petals-v1-'+id+'-'+bottom+'-'+span;
   source.dispose();return mat;
  });
  if(mesh.material.length===1)mesh.material=mesh.material[0];
 });
}
