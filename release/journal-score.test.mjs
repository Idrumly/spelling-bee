import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flowerCollection,journalScore,matchesJournalFilter} from '../docs/flower-journal.mjs';
import {flowerColours} from '../docs/flower-colours.mjs';

test('An earned seed counts once across repeated gardens and unearned flowers score nothing',()=>{
 const book=flowerCollection([['hive','tree'],['hive','leaf']],['hive']);
 assert.deepEqual(journalScore(book),{species:1,totalSpecies:32,variants:1,totalVariants:160});
 assert.equal(book.filter(e=>matchesJournalFilter(e,'colours')).length,1);
 assert.equal(book.filter(e=>matchesJournalFilter(e,'missing')).length,31);
});

test('Each new colour and each new species adds one combination',()=>{
 const book=flowerCollection([['hive','tree']],['hive','tree']);
 book[0].colours.push('blue','blue','gold');
 assert.equal(journalScore(book).variants,4);
 assert.equal(journalScore(book).species,2);
 for(const e of book){e.words=['word'];e.colours=flowerColours.map(p=>p.id);}
 assert.deepEqual(journalScore(book),{species:32,totalSpecies:32,variants:160,totalVariants:160});
 assert.equal(book.some(e=>matchesJournalFilter(e,'colours')),false);
});

import {speciesForRound, speciesSlugs} from '../docs/plant-catalog.mjs';
import {createGameService} from '../google-backend/game-service.mjs';

test('Pre-expansion rounds keep their flowers alongside a new 32-species garden',()=>{
 const old='hive bee tap can boy help look just the where'.split(' ');
 const fresh='one two three four five six seven eight nine ten'.split(' ');
 assert.deepEqual(speciesForRound(old,30),[0,2,10,18,8,27,21,24,19,4]);
 assert.equal(speciesSlugs.length,32);
 for(let i=0;i<1000;i++){
  fresh[9]='word'+i;
  const roll=speciesForRound(fresh);
  if(roll.includes(30)&&roll.includes(31))break;
 }
 const service=createGameService({words:[],uuid:()=>''});
 const state={gardens:[{words:old},{words:fresh,catalogSize:32}],garden:{collection:Object.fromEntries([...old,...fresh].map(w=>[w,true]))}};
 const {entries}=service.handle(state,'player-progress',{action:'flower-journal'});
 assert.deepEqual(entries,flowerCollection([old,fresh],[...old,...fresh],[30,32]));
 assert.deepEqual(entries.slice(30).map(e=>[e.slug,e.colours]),[['hareheart',['original']],['pearltide',['original']]]);
});
