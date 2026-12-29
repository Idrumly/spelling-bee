import {speciesNames} from './plant-catalog.mjs';

export function machineLab({dais,view,wake,paint}){
 const ui=document.createElement('section');
 ui.id='machine-lab';
 ui.innerHTML=`<style>
 body:has(#machine-lab)>:not(#scene):not(#machine-lab):not(#loading){display:none!important}
 #machine-lab{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:6px;align-items:center;padding:6px;border:1px solid #c19a5d;border-radius:16px;background:#141328ed;box-shadow:0 6px 30px #0009;white-space:nowrap}
 #machine-lab button{background:#352d44;color:#ffe8b0;border:1px solid #856747;border-radius:10px;font:16px Georgia;padding:11px 15px;min-height:44px;cursor:pointer}
 #machine-lab button[aria-pressed=true]{background:#186262;color:white}
 #machine-lab button:last-child{background:#ffdc92;color:#341e13;font-weight:bold}
 #machine-lab button:disabled{opacity:.65}
 @media(max-width:530px){#machine-lab{gap:3px;padding:4px}#machine-lab button{font-size:14px;padding:9px 7px}}
 </style><button>Hall</button><button>Flower</button><button>Keyboard</button><button>Next flower</button>`;
 document.body.append(ui);
 const buttons=[...ui.querySelectorAll('button')],next=buttons.at(-1);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let index=0;
 const cycle=[0,19,7,30,1,31];
 function display(i){
  view(['machine','machine-flower','machine-keys'][i]);
  buttons.slice(0,3).forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 }
 buttons.slice(0,3).forEach((b,i)=>b.onclick=()=>display(i));
 function idle(){
  return new Promise(resolve=>{
   function check(){if(dais.busy)requestAnimationFrame(check);else resolve()}
   check();
  });
 }
 next.disabled=true;
 dais.load.finally(()=>{next.disabled=false;paint()});
 next.onclick=async()=>{
  if(dais.busy)return;
  next.disabled=true;
  try{
   display(0);
   next.textContent='Turning…';
   dais.lower(reduced);wake();await idle();
   dais.turnTo((dais.state.index+1)%dais.state.count,reduced);wake();
   index=(index+1)%cycle.length;
   const [loaded]=await Promise.all([dais.setFlower(cycle[index]),idle()]);
   if(!loaded)index=(index+cycle.length-1)%cycle.length;
   dais.rise(reduced);wake();paint();await idle();
   next.title=speciesNames[cycle[index]];
  }finally{next.textContent='Next flower';next.disabled=false;paint()}
 };
 window.addEventListener('resize',()=>{
  const i=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  if(i>=0)display(i);
 });
 display(0);
}
