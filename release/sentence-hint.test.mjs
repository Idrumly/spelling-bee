import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sentenceHint} from '../docs/sentence-hint.mjs';

test('listening cues focus on the middle vowel or ending only for targeted words',()=>{
 assert.match(sentenceHint('Hum'),/vowel/);
 assert.match(sentenceHint('teachings'),/end of the word/);
 assert.equal(sentenceHint('teaches'),'');
 assert.equal(sentenceHint('larynx'),'');
});
