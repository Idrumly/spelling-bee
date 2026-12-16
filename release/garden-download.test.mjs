import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {modelUrls,downloadModels} from '../docs/garden-download.mjs';
test('download actual flower models once, round first, resume after pause',async()=>{
 const saved=new Map(),requests=[],job=new AbortController();
 const cache={match:k=>saved.has(k),put:(k,v)=>saved.set(k,v)};
 const fetchFile=async url=>{requests.push(url);return new Response(await fs.readFile(new URL(url)))};
 await assert.rejects(downloadModels(cache,[31,3,4],job.signal,n=>{if(n===2)job.abort()},fetchFile));
 assert.deepEqual(requests,[modelUrls[31],modelUrls[3]]);
 await downloadModels(cache,[31,3,4],new AbortController().signal,()=>{},fetchFile);
 assert.equal(requests.length,32);assert.equal(saved.size,32);
});
