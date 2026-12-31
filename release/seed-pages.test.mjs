import test from 'node:test';
import assert from 'node:assert/strict';
import {seedLeaves} from '../docs/seed-pages.mjs';
import {chapters,foundWords,seals} from '../docs/lore-catalog.mjs';

const progress={collection:{'sd2:ruin':{},treachery:{},secret:{},'sd2:Secret':{}},
 round:['Ruin','evil','treachery'],mastered:['RUIN','evil']};
test('seeds respect discovery and the library reveal',()=>{
 assert.deepEqual(seedLeaves(progress),[
  {number:1,word:'ruin',lit:true},{number:2,word:null,lit:false},{number:3,word:null,lit:false}
 ]);
 assert.equal(seedLeaves({...progress,librarySeen:true})[2].word,'treachery');
});
test('earlier seeds exclude this round and search without case or duplicate keys',()=>{
 assert.deepEqual(seedLeaves(progress,true).map(e=>e.word),['secret']);
 assert.equal(seedLeaves(progress,true,'CRE').length,1);
 assert.equal(seedLeaves(progress,true,'ruin').length,0);
});
test('all sixteen Apprentice words fit eight paired seals',()=>{
 const words=chapters[0].pairs.flat();
 const found=foundWords(Object.fromEntries(words.map(w=>['sd2:'+w,{}])),0,true);
 assert.equal(new Set(found).size,16);
 const slots=seals(0,{found,mastered:found});
 assert.equal(slots.length,8);
 assert.ok(slots.every(pair=>pair.length===2&&pair.every(e=>e.gold)));
});
