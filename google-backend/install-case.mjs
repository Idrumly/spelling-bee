import fs from 'node:fs';
import path from 'node:path';
const file=path.join(process.argv[2],'Code.js');
const common=fs.readFileSync('release/spelling-case.mjs','utf8').replaceAll('export ','');
const s=fs.readFileSync(file,'utf8');
if(!s.includes('w.correct = normalize(d.answer) === normalize(w.word);'))throw Error('Check deployed grading source before applying.');
const patched=s.replace('w.correct = normalize(d.answer) === normalize(w.word);','w.correct = correctSpelling(d.answer,bank.get(w.word)?.displayWord||w.word);').replace('function createGameService({ words, now = Date.now, uuid, random = Math.random, latestSettings }) {',v=>v+'\n'+common).replace('word: w2.word, ...audio(s, a, w2)','word: spelling(bank.get(w2.word)?.displayWord||w2.word), ...audio(s, a, w2)');
if(!patched.includes('function correctSpelling('))throw Error('Missing spelling rules');
fs.writeFileSync(file,patched);
