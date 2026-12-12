import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';import os from 'node:os';import path from 'node:path';
import {prepare,relocate} from './prepare-spelling-pages.mjs';
test('subdirectory paths preserve APIs and external URLs',()=>{
 assert.equal(relocate('src="/assets/a.glb"; fetch(\'/api/garden\'); location.href="/play.html?bee=x"; "https://example.org/a"; "//example.org/a"','/spelling-bee/'),'src="/spelling-bee/assets/a.glb"; fetch(\'/api/garden\'); location.href="/spelling-bee/play.html?bee=x"; "https://example.org/a"; "//example.org/a"');
});
test('candidate excludes secrets, reports unresolved services and refuses overwrite',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'pages-test-'));
 try {const source=path.join(root,'public'),output=path.join(root,'out');await mkdir(source);await writeFile(path.join(source,'.env'),'secret');await writeFile(path.join(source,'play.mjs'),"fetch('/api/landing');");await writeFile(path.join(source,'archive.zip'),'private');
 const report=await prepare({source,output});assert.equal(report.files,1);assert.equal(report.readyForStudents,false);assert.deepEqual(report.apiDependencies['/api/landing'],['play.mjs']);await assert.rejects(readFile(path.join(output,'.env')));await assert.rejects(prepare({source,output}));
 }finally{await rm(root,{recursive:true,force:true});}
});
