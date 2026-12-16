import test from 'node:test';
import assert from 'node:assert/strict';
import {createBloomDeadline,shouldBloom} from '../docs/flower-presence.mjs';
test('slow flower art permits study after five seconds only for a scanner-enabled pod',()=>{
 const bloom=createBloomDeadline();
 for(const t of [0,9])assert.equal(bloom.update(2,t,4,shouldBloom(2,false,4,false),false),false);
 for(const t of [10,14.9])assert.equal(bloom.update(2,t,4,true,false),false);
 assert.equal(bloom.update(2,15,4,true,false),true);
 assert.ok(bloom.available(2));
 assert.ok(!bloom.available(3));
});
test('walking away resets the wait and a normal bloom needs no fallback',()=>{
 const bloom=createBloomDeadline();
 bloom.update(3,1,3,true,false);
 bloom.update(3,4,10,true,false);
 assert.equal(bloom.update(3,8,3,true,false),false);
 assert.equal(bloom.update(3,14,3,true,true),false);
 assert.ok(!bloom.available(3));
});
