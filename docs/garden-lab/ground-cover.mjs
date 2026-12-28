import * as T from 'three';
import {hallRestoration} from './hall-restoration.mjs';
import {gardenRadius} from './garden-layout.mjs';

// The existing floor carries the whole mat, including the gaps between stones.
// Keep the original soil shader if the optional detail texture can't load.
export function applyGroundCover(soil,wins,wake){
 const growth={value:hallRestoration(wins).restored};
 const tile=new T.TextureLoader().load(new URL('/spelling-bee/garden-lab/assets/garden/thyme.webp',import.meta.url).href,()=>{
  soil.customProgramCacheKey=()=> 'garden-thyme-1';
  soil.onBeforeCompile=shader=>{
   shader.uniforms.thymeMap={value:tile};
   shader.uniforms.growth=growth;
   shader.uniforms.gardenEdge={value:gardenRadius};
   shader.vertexShader='varying vec2 bedXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n bedXZ=position.xz;');
   shader.fragmentShader='varying vec2 bedXZ; uniform sampler2D thymeMap; uniform float growth, gardenEdge;\n'+
    shader.fragmentShader.replace('#include <color_fragment>',matFragment);
  };
  soil.needsUpdate=true;
  wake?.();
 });
 tile.colorSpace=T.SRGBColorSpace;
 tile.wrapS=tile.wrapT=T.RepeatWrapping;
 tile.anisotropy=2;
 return {tile,growth};
}

const matFragment=`
#include <color_fragment>
{
 vec2 q=bedXZ;
 vec2 bend=sin(q.yx*0.83+sin(q*1.45));
 vec2 st=(q+0.26*bend)/4.6;
 vec3 sprig=texture2D(thymeMap,st).rgb;
 // Use green leaf detail from a different part of the tile under unopened blooms.
 vec3 under=texture2D(thymeMap,st.yx*1.27+0.36).rgb;
 float petal=smoothstep(0.015,0.19,sprig.r-sprig.g);
 float vein=mix(sprig.g,under.g,petal);
 float bank=0.45*sin(q.x*0.95+bend.x)+0.35*sin(q.y*1.6+bend.y)+0.2*sin(dot(q,vec2(3.4,2.4)));
 float fringe=bank+0.7*(vein+under.g-0.19);
 float matWeight=smoothstep(-0.61,-0.02,fringe+growth*0.75);
 matWeight*=1.0-smoothstep(gardenEdge-5.0,gardenEdge+1.0,length(q)+2.0*bank);
 vec3 sage=vec3(0.57,0.65,0.58);
 vec3 fresh=vec3(0.32,0.98,0.24);
 vec3 leaves=(0.017+vein*0.84)*mix(sage,fresh,smoothstep(0.0,0.67,growth));
 leaves*=0.87+0.26*bank+under.g;
 float drift=sin(q.x*0.59+q.y*0.78+bend.x);
 float openBloom=smoothstep(0.59,0.83,growth)*smoothstep(-0.19,0.19,bank+growth-1.0);
 vec3 petals=mix(sprig,vec3(sprig.r*0.5,sprig.r*0.31,sprig.r),smoothstep(-0.35,0.5,drift));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(leaves,petals,petal*openBloom),matWeight);
}
`;
