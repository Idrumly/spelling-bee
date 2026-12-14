import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../docs/',import.meta.url);
const pilot=new URL('sheets/',root);
mkdirSync(pilot,{recursive:true});
const files=new Map(readdirSync(root).filter(f=>/\.(html|mjs)$/.test(f)).map(f=>[f,readFileSync(new URL(f,root),'utf8')]));
const path='/spelling-bee/',prefix=path+'sheets/';
const endpoint=readFileSync(new URL('../release/sheets-client.mjs',import.meta.url),'utf8').match(/GAME_ENDPOINT='([^']+)'/)[1];
const modulePath=/(["'])(?:\.\/|\/spelling-bee\/)([\w.-]+\.mjs)(?=[?"'])/g;
const output=new Map();
for(const [file,original] of files){
 let s=original.replaceAll('planetTen.','planetTen.sheets.')
  .replace(/(["'])(?:\/spelling-bee\/)?([\w-]+\.html)(?=[?"'])/g,(m,q,f)=>files.has(f)?q+prefix+f:m);
 if(file.endsWith('.html'))s=s.replace('<head>','<head><base href="/spelling-bee/">');
 if(file==='garden-preload.mjs')s=s.replace('gardenAssets[index],location.href','gardenAssets[index],document.baseURI');
 if(file==='bridge.mjs')s=s.replace("base+'/spelling-bee/sheets/play.html'","'/spelling-bee/sheets/play.html'");
 if(file==='client.mjs')s=s.replace(/export const GAME_ENDPOINT='[^']+'/, "export const GAME_ENDPOINT='"+endpoint+"'");
 if(file==='play.html')s=s.replace('Your bee code','Your bee code · Sheets backup');
 if(file==='client.mjs'||s!==original)output.set(file,s);
}
// Copy only changed entrypoints and the modules which import them.
let size;
do{
 size=output.size;
 for(const [file,s] of files)if(!output.has(file)&&Array.from(s.matchAll(modulePath)).some(m=>output.has(m[2])))output.set(file,s);
}while(size!==output.size);
assert.ok(output.get('client.mjs').includes(endpoint));
for(const [file,s] of output){
 const code=s.replace(modulePath,(_,quote,name)=>quote+(output.has(name)?prefix:path)+name)
  .replaceAll("'./vendor/","'/spelling-bee/vendor/").replaceAll('"./vendor/','"/spelling-bee/vendor/');
 assert.ok(!code.includes('run.app/game')&&!code.includes('planetTen.googleCode'));
 writeFileSync(new URL(file,pilot),code.trimEnd()+String.fromCharCode(10));
}
console.log('Generated',output.size,'Sheets backup files. Original game unchanged.');
