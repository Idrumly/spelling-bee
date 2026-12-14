import {hallJourney,honeyHexes} from '/spelling-bee/hall-journey.mjs';
const $=id=>document.getElementById(id),bee=new URLSearchParams(location.search).get('bee')||'preview';
for(const a of document.querySelectorAll('.back-link'))a.href='/spelling-bee/sheets/flower-garden.html?source=teacher&bee='+encodeURIComponent(bee);
$('scanner-link').href='/spelling-bee/sheets/hall-shell.html?play=1&bee='+encodeURIComponent(bee);
$('enter-alcove').href=$('scanner-link').href;
let view=null;
$('retry').onclick=()=>location.reload();
$('rules-open').onclick=()=>{$('competition').showModal();view?.setPaused(true);};
$('competition').addEventListener('close',()=>view?.setPaused(false));
$('approach').onclick=async()=>{
 $('approach').disabled=true;$('inspect-path').hidden=true;
 await view?.approach();
 $('clover-line').textContent='These doors have welcomed generations of spellers. Soon, your seeds will help you remember on that very platform.';
 $('approach').hidden=true;$('inspect-dome').hidden=false;$('reset-view').hidden=false;$('reset-view').focus();
};
$('inspect-dome').onclick=()=>{view?.inspectDome();$('inspect-dome').hidden=true;$('clover-line').textContent='Moonlight still finds its way into the old Hall.';};
$('inspect-path').onclick=()=>{view?.inspectPath();$('approach').hidden=true;$('inspect-path').hidden=true;$('reset-view').hidden=false;$('clover-line').textContent='Even these old stones have made room for the garden. See how the roots have lifted them?';$('reset-view').focus();};
$('reset-view').onclick=()=>{view?.reset();$('inspect-dome').hidden=true;$('inspect-path').hidden=false;$('approach').hidden=false;$('approach').disabled=false;$('reset-view').hidden=true;$('clover-line').textContent='A little dust, a few cobwebs… but the Hall remembers what it was built for. And now, so do we.';$('approach').focus();};
async function boot(){
 try{
  const state=await hallJourney(bee,'travel');
  $('wallet').textContent='⬡ '+honeyHexes(state.balanceHalfHexes)+' HoneyHexes';
  $('fee').textContent=honeyHexes(state.entryHalfHexes)+' HoneyHexes';$('prize').textContent=honeyHexes(state.prizeHalfHexes)+' HoneyHexes';
  $('rules-summary').textContent='Your '+state.wordCount+' garden words will be asked in random order. A perfect score wins the whole prize.';
  $('clover-support').textContent=state.cloverCovers?'Clover will cover your entry fee for this first garden.':state.canAfford?'You have enough HoneyHexes for entry.': 'Keep your seeds safe. You will need more HoneyHexes before entering a competition.';
  $('arrival-message').textContent='Lighting the old Hall and opening the path…';
  try{const {createHallEntrance}=await import('/spelling-bee/hall-entrance-world.mjs');view=await createHallEntrance($('hall-world'),()=>{$('graphics-note').hidden=false;$('graphics-note').textContent='3D graphics paused. Reload to restore the Hall view.';$('approach').hidden=true;$('reset-view').hidden=true;$('inspect-path').hidden=true;$('inspect-dome').hidden=true;},{restorationWins:state.restorationWins});}
  catch{ $('hall-world').hidden=true;$('graphics-note').hidden=false;$('graphics-note').textContent='The 3D view could not load on this device. You can still read the competition details or return to the garden.';$('approach').hidden=true;$('inspect-path').hidden=true; }
  $('hall-ui').hidden=false;$('hall-ui').inert=false;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  $('arrival').hidden=true;view?.activate();$('rules-open').focus({preventScroll:true});
 }catch(error){$('arrival-message').textContent=error.message;$('arrival').querySelector('progress').hidden=true;$('retry').hidden=false;}
}
window.addEventListener('pagehide',()=>view?.dispose());void boot();
