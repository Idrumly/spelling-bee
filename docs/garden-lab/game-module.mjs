// Shared prepare → reveal → activate boundary for game destinations.
export function createModuleTransition(id){
 const screen=document.getElementById('module-screen'),status=document.getElementById('module-status'),game=document.getElementById('game');
 document.body.dataset.module=id;game.inert=true;
 const slow=setTimeout(()=>{if(!screen.hidden){status.textContent='The garden is still preparing. Larger flowers can take a little longer on your first visit.';document.getElementById('module-retry').hidden=false;}},25000);
 document.getElementById('module-retry').onclick=()=>location.reload();
 let failed=false;
 return {
  status(text){if(!failed)status.textContent=text;},
  async prepare(task){document.body.dataset.moduleState='preparing';return await task();},
  async reveal(activate=()=>{}){if(failed)return;clearTimeout(slow);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));screen.hidden=true;game.inert=false;document.body.classList.remove('module-loading');document.body.dataset.moduleState='active';activate();},
  fail(message,fallback){failed=true;clearTimeout(slow);document.body.dataset.moduleState='error';status.textContent=message;screen.querySelector('progress').hidden=true;document.getElementById('module-retry').hidden=false;const button=document.getElementById('module-fallback');if(fallback){button.hidden=false;button.onclick=async()=>{failed=false;fallback();await this.reveal();};}}
 };
}
