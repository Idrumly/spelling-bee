import {DefaultLoadingManager} from 'three';

// Hold a loading-manager item open while synchronous scene builders enqueue assets.
// The gate includes texture decoding and nested GLB resources, not just network fetches.
export function sceneAssetGate(){
 const manager=DefaultLoadingManager,previous={load:manager.onLoad,error:manager.onError};
 const errors=[];let finish;
 const ready=new Promise(resolve=>{finish=resolve;});
 manager.onError=url=>{errors.push(url);previous.error?.(url);};
 manager.onLoad=()=>{manager.onLoad=previous.load;manager.onError=previous.error;previous.load?.();finish(errors);};
 const token='module-preparation-'+crypto.randomUUID();manager.itemStart(token);
 let released=false;
 return async()=>{if(!released){released=true;manager.itemEnd(token);}const failures=await ready;if(failures.length)throw Error('Some garden artwork could not load. Please retry, or continue in illustrated mode.');};
}

export async function warmScene(renderer,scene,camera){
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 if(renderer.compileAsync)await renderer.compileAsync(scene,camera);else renderer.compile(scene,camera);
 renderer.render(scene,camera);
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
}
