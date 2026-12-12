import {createPrologueMusic} from './prologue-music.mjs';
export function createGardenMusic(){
 let shared;try{if(window.parent!==window)shared=window.parent.planetTenGardenMusic;}catch{}
 let ctx,local,enabled=shared?.enabled??true,paused=false,disposed=false,starting;
 function controller(){return shared||local;}
 return {
  get enabled(){return enabled;},
  start(){
   if(shared){shared.setPaused(false);return;}
   if(starting)return starting;
   ctx??=new AudioContext();ctx.resume().catch(()=>{});
   local??=createPrologueMusic(ctx,ctx.destination);local.setEnabled(enabled);
   starting=local.load().then(()=>{if(disposed)return;local.start({beats:[{kind:'title',start:12}]},12);if(paused)ctx.suspend();}).catch(e=>{starting=null;console.warn('Garden music unavailable',e);});
   return starting;
  },
  setEnabled(value){enabled=value;controller()?.setEnabled(value);if(value)this.start();},
  setPaused(value){paused=value;controller()?.setPaused(value)?.catch(()=>{});},
  dispose(){disposed=true;if(shared)shared.stop();else{local?.dispose();ctx?.close();}}
 };
}
