import {flowerColour,recolourPixel} from './flower-colours.mjs';
const cache=new Map();
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055));
export function colouredFlowerImage(src,id='original'){
 if(!flowerColour(id).rgb)return Promise.resolve(src);
 const key=src+'|'+id;if(cache.has(key))return cache.get(key);
 const result=new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>{try{
   const c=document.createElement('canvas'),scale=Math.min(1,420/image.naturalWidth);c.width=Math.round(image.naturalWidth*scale);c.height=Math.round(image.naturalHeight*scale);
   const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,c.width,c.height);const pixels=ctx.getImageData(0,0,c.width,c.height),d=pixels.data;
   for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(!d[i+3])continue;const colour=recolourPixel(linear(d[i]/255),linear(d[i+1]/255),linear(d[i+2]/255),1-y/c.height,id);for(let j=0;j<3;j++)d[i+j]=srgb(colour[j]);}
   ctx.putImageData(pixels,0,0);resolve(c.toDataURL('image/png'));
  }catch(error){reject(error);}};image.onerror=()=>reject(Error('Flower illustration unavailable'));image.src=src;
 });cache.set(key,result);result.catch(()=>cache.delete(key));return result;
}
export function colourIllustration(host,id){
 if(id==='original')return;
 for(const img of host.querySelectorAll('svg > image')){const src=img.getAttribute('href');colouredFlowerImage(src,id).then(url=>{img.setAttribute('href',url);}).catch(()=>{});}
}
