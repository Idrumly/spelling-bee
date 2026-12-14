export function instrument(file,text){
 const add=(anchor,extra)=>{
  if(!text.includes(anchor))throw Error('Missing measurement hook in '+file);
  text=text.replace(anchor,anchor+extra);
 };
 if(['exploration-world.mjs','hall-shell.mjs','hall-entrance-world.mjs'].includes(file))
  add('renderer.render(scene,camera);',file==='exploration-world.mjs'?'if(!paused&&!preparing&&!studying)window.beeMetrics?.frame();':'window.beeMetrics?.frame();');
 if(file==='tutorial-opening.mjs'){
  add("$('loading').append(begin);",'window.beeMetrics?.ready();');
  add('onFailure:()=>{','window.beeMetrics?.graphicsError();');
 }
 if(file==='flower-garden.mjs'){
  add('await moduleTransition.prepare(()=>world.ready);','window.beeMetrics?.ready();');
  text=text.replace('onFailure:()=>{flatView(', 'onFailure:()=>{window.beeMetrics?.graphicsError();flatView(');
 }
 return text;
}
