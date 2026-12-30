import * as T from 'three';
export const CLOVER='The Word Warden’s Library! It has indeed been a long time since it was used.';
export function createLibraryMemory({library,materials,activated=false,demo=false,bee,onChange,onBegin,onComplete}){
 const group=new T.Group();group.position.set(1.05,2.36,2.55);library.root.add(group);
 const rim=new T.Mesh(new T.CylinderGeometry(.38,.41,.12,6),materials.gold);group.add(rim);
 const glow=new T.MeshStandardMaterial({color:'#a77a37',emissive:'#edb94d',emissiveIntensity:activated?.85:.12,roughness:.45,metalness:.5});
 const button=new T.Mesh(new T.CylinderGeometry(.3,.32,.12,6),glow);button.position.y=.09;group.add(button);library.stamp(button);
 const path=new T.Mesh(new T.BoxGeometry(.025,.015,1.1),glow);path.position.set(0,-.02,-.7);group.add(path);
 const notice=document.createElement('p');notice.id='library-notice';notice.hidden=true;notice.setAttribute('role','status');document.body.append(notice);
 const panel=document.createElement('section');panel.id='library-memory';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','A memory of the Word Warden’s library');
 panel.innerHTML='<video width="1280" height="720" controls playsinline preload="none" aria-label="The Word Warden’s memory"></video><div><p role="status"></p><button type="button" data-resume>Play memory</button><button type="button" data-save hidden>Try saving again</button><button type="button" data-close>Return to library</button></div>';
 document.body.append(panel);const video=panel.querySelector('video'),status=panel.querySelector('p'),resume=panel.querySelector('[data-resume]'),save=panel.querySelector('[data-save]'),close=panel.querySelector('[data-close]');
 let active=false,busy=false,heard=activated,ended=false,furthest=0,previousFocus=null,disposed=false;
 async function request(action){if(demo)return {libraryActivated:action==='complete'};const r=await fetch('/api/library-memory',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({bee,action}),signal:AbortSignal.timeout(20000)});const d=await r.json();if(!r.ok)throw Error(d.error||'The memory could not be saved.');return d;}
 function finishPanel(){active=false;video.pause();video.removeAttribute('src');video.load();panel.hidden=true;previousFocus?.focus?.({preventScroll:true});onChange();}
 async function finish(){if(busy)return;busy=true;save.hidden=true;status.textContent='The ancient mechanism is awakening…';try{const state=await request('complete');if(disposed)return;activated=!!state.libraryActivated;glow.emissiveIntensity=.85;finishPanel();notice.hidden=false;notice.textContent='A warm light answers from the testing stone.';setTimeout(()=>{notice.hidden=true},4800);await onComplete();}catch(e){status.textContent=e.message;save.hidden=false;}finally{busy=false;onChange();}}
 resume.onclick=()=>video.play().catch(()=>{status.textContent='Press Play to continue the memory.';});save.onclick=finish;
 close.onclick=()=>{if(busy)return;finishPanel();ended=false;};
 video.onended=()=>{ended=true;void finish();};
 video.onplay=()=>{resume.hidden=true;status.textContent='';};video.onpause=()=>{if(!ended)resume.hidden=false;};
 video.onerror=()=>{status.textContent='The memory could not load. Return to the library and touch the mechanism to try again.';resume.hidden=true;};
 video.ontimeupdate=()=>{if(!video.seeking)furthest=Math.max(furthest,video.currentTime);};
 video.onseeking=()=>{if(video.currentTime>furthest+1)video.currentTime=furthest;};
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close.click();}if(e.key==='Tab'){const items=[video,...panel.querySelectorAll('button:not([hidden])')];const i=items.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();items.at(-1).focus();}else if(!e.shiftKey&&i===items.length-1){e.preventDefault();video.focus();}}});
 return {get locked(){return !activated;},get active(){return active||busy;},
  near(camera){return camera.position.distanceTo(group.getWorldPosition(new T.Vector3()))<7;},
  inspect(camera){if(active||busy)return;if(!this.near(camera)){notice.hidden=true;return}if(!heard){heard=true;notice.hidden=false;notice.textContent='Elder Clover: “'+CLOVER+'”';}},
  hit(ray){const h=ray.intersectObject(button,false)[0];return h?{action:'library-memory',distance:h.distance}:null;},
  async activate(){if(active||busy||activated)return;busy=true;onBegin();notice.hidden=false;notice.textContent='The hexagon warms beneath your touch…';onChange();try{const state=await request('start');if(disposed)return;if(state.libraryActivated){notice.hidden=true;activated=true;glow.emissiveIntensity=.85;await onComplete();return;}previousFocus=document.activeElement;active=true;ended=false;furthest=0;panel.hidden=false;notice.hidden=true;save.hidden=true;resume.hidden=false;status.textContent='The library remembers…';video.src='movies/chapter-one-challenge.mp4';video.tabIndex=0;video.focus();void video.play().catch(()=>{if(active)status.textContent='Press Play to hear the memory.';});}catch(e){notice.textContent=e.message;}finally{busy=false;onChange();}},
  dispose(){disposed=true;video.pause();video.removeAttribute('src');video.load();panel.remove();notice.remove();for(const mesh of [rim,button,path])mesh.geometry.dispose();glow.dispose();group.removeFromParent();}
 };
}
