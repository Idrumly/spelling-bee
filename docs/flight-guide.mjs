// One keyboard guide for both garden scenes. Only the preference lives on this device.
export function flightGuide(canvas) {
 const menu=document.getElementById('menu');
 const toggle=document.getElementById('flight-toggle');
 if(!toggle)return null;
 const key='moonbloom.flightGuide';
 const guide=document.createElement('aside');
 guide.id='flight-guide';
 guide.setAttribute('aria-label','Garden controls');
 guide.innerHTML=`<div><span><kbd>WASD</kbd> Fly</span><span><kbd aria-label="Arrow keys">← ↑ ↓ →</kbd> Look</span><span><kbd>E</kbd> Use</span></div>
 <span role="status"></span><button type="button" title="Hide controls (H)" aria-label="Hide controls (H)">×</button>`;
 document.body.append(guide);
 const status=guide.querySelector('[role=status]');
 let visible=matchMedia('(any-pointer:fine)').matches;
 try{const prior=localStorage.getItem(key);if(prior!==null)visible=prior==='show';}catch{}
 function update(){
  guide.hidden=!visible;
  toggle.textContent=visible?'Hide keyboard guide':'Show keyboard guide';
  toggle.setAttribute('aria-expanded',String(visible));
 }
 toggle.setAttribute('aria-controls',guide.id);
 function flip(){
  visible=!visible;
  try{localStorage.setItem(key,visible?'show':'hide');}catch{}
  update();
  if(menu.open)menu.close();
  canvas.focus({preventScroll:true});
 }
 toggle.onclick=guide.querySelector('button').onclick=flip;
 function message(locked,failed=false){
  status.textContent=failed?'Mouse look unavailable. Drag or use arrows.':locked?'Press Esc to release the mouse and level your view.':'Click the garden for mouse look · Esc levels your view';
 }
 update();message(false);
 return {flip,message,dispose(){guide.remove();toggle.onclick=null;}};
}
