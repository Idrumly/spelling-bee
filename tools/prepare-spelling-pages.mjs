// Build a local migration candidate; never copy server source, credentials or DB files.
import {readdir,readFile,writeFile,mkdir,copyFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
export function relocate(text, base) {
  // Only quoted site-root URL literals. Leave APIs explicit for the migration audit.
  return text.replace(/(["'`])\/(?!\/|api(?:\/|["'`]))([a-zA-Z0-9][^\s"'`<>]*)/g,(all,quote,url)=>quote+base+url);
}
export async function prepare({source,output,base='/spelling-bee/'}) {
  if(!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base))throw Error('Use a site-root base path ending with /.');
  source=path.resolve(source);output=path.resolve(output);
  if(output===source||output.startsWith(source+path.sep))throw Error('Output must be outside the source tree.');
  // A fresh directory avoids stale files accidentally entering a later deployment.
  try{await stat(output);throw Error('Choose a new empty output path.');}catch(e){if(e.code!=='ENOENT')throw e;}
  await mkdir(output,{recursive:true});
  const files=[],api=new Map(),external=new Set();
  async function walk(dir,relative=''){
    for(const entry of await readdir(dir,{withFileTypes:true})){
      if(entry.isSymbolicLink())throw Error('Symlinks are not allowed in public assets: '+entry.name);
      if(entry.name.startsWith('.'))continue;
      const rel=path.posix.join(relative,entry.name),src=path.join(dir,entry.name),dest=path.join(output,rel);
      if(entry.isDirectory()){await mkdir(dest,{recursive:true});await walk(src,rel);continue;}
      if(!/\.(?:html|css|mjs|js|json|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|glb|gltf|bin|ktx2?|mp3|ogg|wav|mp4|webm|wasm|txt)$/i.test(rel))continue;
      if(/\.(?:html|css|mjs|js|json)$/i.test(rel)){
        const original=await readFile(src,'utf8');
        for(const match of original.matchAll(/\/api\/([a-z0-9-]+)/g)){const key='/api/'+match[1];if(!api.has(key))api.set(key,new Set());api.get(key).add(rel);}
        for(const match of original.matchAll(/https:\/\/[^\s"'`<>]+/g))external.add(match[0]);
        await writeFile(dest,relocate(original,base));
      }else await copyFile(src,dest);
      files.push({path:rel,bytes:(await stat(dest)).size});
    }
  }
  await walk(source);
  await writeFile(path.join(output,'.nojekyll'),'');
  const bytes=files.reduce((sum,f)=>sum+f.bytes,0);
  const report={base,files:files.length,bytes,megabytes:Number((bytes/1e6).toFixed(2)),readyForStudents:false,
    blockers:['Production word bank, published dialogue and uploaded movies must be exported.','Replace server APIs with the production Google backend; pilot schema is insufficient.','Migrate bee assignments, save channels, tests, rewards and teacher controls.','Verify browser saves from GitHub Pages and school devices before switching student links.'],
    apiDependencies:Object.fromEntries([...api].sort().map(([k,v])=>[k,[...v].sort()])),externalResources:[...external].sort(),largestFiles:files.sort((a,b)=>b.bytes-a.bytes).slice(0,20)};
  if(bytes>1e9)report.blockers.push('Candidate exceeds the 1 GB Pages limit.');
  await writeFile(path.join(output,'migration-report.json'),JSON.stringify(report,null,2));
  return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [source,output,base]=process.argv.slice(2);if(!source||!output)throw Error('Usage: node tools/prepare-spelling-pages.mjs <public-directory> <new-output-directory> [base]');
 const report=await prepare({source,output,base});console.log(JSON.stringify({files:report.files,megabytes:report.megabytes,apiRoutes:Object.keys(report.apiDependencies),readyForStudents:report.readyForStudents},null,2));
}
