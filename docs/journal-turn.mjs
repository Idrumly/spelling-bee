const arrow=`<svg viewBox="0 0 96 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
 <path d="M6 20H80M9 20Q42 1 61 17T46 32Q41 24 51 24M9 20Q42 39 61 23T46 8Q41 16 51 16"/>
 <path d="M90 20Q75 18 66 5L71 17 58 20 71 23 66 35Q75 22 90 20Z" fill="#dfaa38"/>
 <path d="M28 20 38 13 48 20 38 27Z" fill="#224744"/>
 <path d="M38 8 40 18 46 20 40 22 38 32 36 22 30 20 36 18Z" fill="#fff9bd" stroke="#c28d2a" stroke-width=".6"/>
 <path d="M7 14 13 20 7 26 1 20Z" fill="#943749"/>
</svg>`;

export function turnButtons(nav){
 nav.classList.add('quill-turn');
 for(const [i,b] of [...nav.querySelectorAll('button')].entries()){
  b.innerHTML=arrow;
  b.title=i?'Next page':'Previous page';
  b.setAttribute('aria-label',b.title);
 }
}

// Pivot at the binding. Illustration faces are decorative and never take input.
export function flip(book,direction,many=false,oldPage=null){
 book.querySelector('.flipping')?.remove();
 if(!book.open||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('div');
 layer.className='flipping';layer.setAttribute('aria-hidden','true');
 layer.style.top=book.scrollTop+'px';
 layer.style.height=book.clientHeight+'px';
 book.append(layer);
 const count=many?5:1;
 for(let i=0;i<count;i++){
  const leaf=document.createElement('div');
  leaf.className='turning-leaf';
  layer.append(leaf);
  const single=matchMedia('(max-width:760px)').matches;
  const illustrated=oldPage&&matchMedia('(min-width:941px)').matches;
  if(illustrated){
   const arriving=book.querySelectorAll('.manuscript > section')[direction>0?0:1];
   const faces=direction>0?[oldPage,arriving]:[arriving,oldPage];
   for(const source of faces){
    const face=document.createElement('div');
    face.className='manuscript leaf-face';
    face.inert=true;
    for(const panel of source.querySelectorAll('.folio')){
     const art=panel.cloneNode(true);
     art.removeAttribute('data-recall');
     face.append(art);
    }
    face.style.visibility=leaf.childElementCount?'hidden':'visible';
    leaf.append(face);
   }
  }
  const angle=direction>0?0:single?-90:-180;
  const travel=single?90:180;
  const frames=[0,.18,.5,.82,1].map((t,k)=>({
   transform:'rotateY('+(angle-travel*direction*t)+'deg) skewY('+[0,1,3,1,0][k]*direction+'deg)',
   opacity:[illustrated?1:0,1,1,1,0][k],offset:[0,.09,.48,.91,1][k],
   borderRadius:k===2?'0 30% 16% 0':'0 5px 5px 0'
  }));
  const flight=leaf.animate(frames,{duration:many?460:615,delay:i*78,easing:'cubic-bezier(.32,.04,.29,1)'});
  if(illustrated){
   // Switch sides precisely at the edge-on keyframe even if the browser flattens 3D layers.
   const atEdge=flight.effect.getComputedTiming().duration;
   [...leaf.children].forEach((face,k)=>{
    const startsHere=k===(direction>0?0:1);
    const front=startsHere?'visible':'hidden',back=startsHere?'hidden':'visible';
    face.animate([{visibility:front,offset:0},{visibility:front,offset:.479},{visibility:back,offset:.48},{visibility:back,offset:1}],{duration:atEdge,easing:flight.effect.getTiming().easing,fill:'both'});
   });
  }
  if(i===count-1)flight.onfinish=()=>layer.remove();
 }
}
