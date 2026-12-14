import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flowerCollection,journalScore,matchesJournalFilter} from '../docs/flower-journal.mjs';
import {flowerColours} from '../docs/flower-colours.mjs';

test('An earned seed counts once across repeated gardens and unearned flowers score nothing',()=>{
 const book=flowerCollection([['hive','tree'],['hive','leaf']],['hive']);
 assert.deepEqual(journalScore(book),{species:1,totalSpecies:30,variants:1,totalVariants:150});
 assert.equal(book.filter(e=>matchesJournalFilter(e,'colours')).length,1);
 assert.equal(book.filter(e=>matchesJournalFilter(e,'missing')).length,29);
});

test('Each new colour and each new species adds one combination',()=>{
 const book=flowerCollection([['hive','tree']],['hive','tree']);
 book[0].colours.push('blue','blue','gold');
 assert.equal(journalScore(book).variants,4);
 assert.equal(journalScore(book).species,2);
 for(const e of book){e.words=['word'];e.colours=flowerColours.map(p=>p.id);}
 assert.deepEqual(journalScore(book),{species:30,totalSpecies:30,variants:150,totalVariants:150});
 assert.equal(book.some(e=>matchesJournalFilter(e,'colours')),false);
});
