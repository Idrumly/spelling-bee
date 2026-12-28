// One reusable ritual surface. The learning rules remain in each host's state machine.
export function createPracticeCard(host){
 host.classList.add('practice-card-host');host.innerHTML='<div class="card-well"><div class="word-card"><strong></strong><i aria-hidden="true"></i></div><div class="card-ember" aria-hidden="true"></div></div><div class="card-slot" aria-hidden="true"></div><div class="practice-feedback" role="status" aria-atomic="true"><span class="practice-result"></span><span class="practice-count"></span><span class="practice-cells" aria-hidden="true"><i></i><i></i><i></i></span></div>';
 const feedback=host.querySelector('.practice-feedback');
 function progress(streak,correct,hidden=false,capital=false){
  const state=hidden?'recall':streak===3?'complete':correct===false?'retry':correct===true?'correct':'study';
  feedback.dataset.state=state;
  feedback.querySelector('.practice-result').textContent={
   study:'Study the word',recall:'Spell it!',retry:capital?'Almost! Check capitals.':'✕ Incorrect. Try again.',correct:'✓ Correct!',complete:'✓ Correct!'
  }[state];
  feedback.querySelector('.practice-count').textContent=streak+' of 3 in a row';
  [...feedback.querySelectorAll('i')].forEach((cell,i)=>{cell.textContent=i<streak?'✓':'';});
 }
 const card=host.querySelector('.word-card'),word=card.querySelector('strong'),ember=host.querySelector('.card-ember');let serial=0,frame=0,resolveBurn,ashes=[];
 function cancel(){serial++;cancelAnimationFrame(frame);resolveBurn?.(false);resolveBurn=null;ashes.forEach(a=>a.remove());ashes=[];card.style.clipPath='';ember.style.cssText='';host.classList.remove('burning','spent');}
 function show(text,streak=0,correct,capital=false){cancel();host.hidden=false;progress(streak,correct,false,capital);host.classList.remove('lowered');word.textContent=text;card.style.setProperty('--letters',Math.max(1,text.length));card.removeAttribute('aria-hidden');}
 function hide(streak=0){cancel();host.hidden=false;progress(streak,undefined,true);host.classList.add('lowered');card.setAttribute('aria-hidden','true');}
 function clear(){cancel();host.hidden=true;}
 async function finish(text,target){show(text,3,true);const token=serial,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,start=performance.now();host.classList.add('burning');
  const rect=card.getBoundingClientRect(),dest=target?.getBoundingClientRect();
  return new Promise(resolve=>{resolveBurn=resolve;
   function tick(now){if(token!==serial)return;const elapsed=now-start,p=Math.max(0,Math.min(1,(elapsed-1000)/(reduced?350:2500)));
    card.style.clipPath='inset('+p*50+'% round '+(4+p*24)+'px)';ember.style.inset=(p*50)+'%';ember.style.opacity=p>0&&p<1?'1':'0';
    if(!reduced&&p>0&&p<1&&ashes.length<36&&ashes.length<Math.floor(p*36)){
     const i=ashes.length,a=document.createElement('i');a.className='memory-ash';a.setAttribute('aria-hidden','true');const x=rect.left+rect.width*(.12+(i*.173)% .76),y=rect.top+rect.height*(.15+(i*.237)%.7);a.style.left=x+'px';a.style.top=y+'px';document.body.append(a);ashes.push(a);
     a.animate([{transform:'translate(0,0)',opacity:0},{offset:.15,opacity:.9},{transform:'translate('+((dest?dest.left+dest.width/2:rect.right)-x)+'px,'+((dest?dest.top+dest.height/2:rect.top)-y)+'px) scale(.2)',opacity:0}],{duration:750,fill:'forwards',easing:'ease-in'});
    }
    if(elapsed<(reduced?1500:4300)){frame=requestAnimationFrame(tick);return;}
    host.classList.add('spent');card.setAttribute('aria-hidden','true');ashes.forEach(a=>a.remove());ashes=[];resolveBurn=null;resolve(true);
   }frame=requestAnimationFrame(tick);
  });
 }
 return {show,hide,clear,finish};
}
