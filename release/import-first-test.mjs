// Run from spelling-bee with the private First Test audio export.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {encodeWord} from './word-audio.mjs';
import {spelling} from './spelling-case.mjs';
const file='docs/student-content.json';
const game=JSON.parse(fs.readFileSync(file));
const packet=JSON.parse(fs.readFileSync(process.argv[2]));
const media=new Map();
function audio(data){
 assert.match(data,/^data:[^,]*;base64,/);
 const bytes=encodeWord(Buffer.from(data.split(',')[1],'base64'));
 assert.ok(bytes.length>1000);
 const name=createHash('sha256').update(bytes).digest('hex')+'.mp3';
 media.set(name,bytes);
 return '/spelling-bee/media/'+name;
}
assert.deepEqual(packet.scene.map(r=>r.id),['twins-0','twins-1','twins-2','twins-3']);
assert.match(packet.scene[2].text,/proper noun/i);
game.scenes.twins={sceneId:'twins',hasPublished:true,rows:packet.scene.map(({id,text,speaker,volumePct,pauseMs,data,duration})=>({
 id,text,speaker,volumePct,pauseMs,clip:{url:audio(data),duration}
}))};
let nouns=0;
for(const w of game.words){
 if(spelling(w.word)===w.word||w.word==='arctic')continue;
 const c=packet.clips[w.word];
 assert.ok(c,'Missing proper noun '+w.word);
 assert.equal(c.voice,w.audio.partOfSpeech.voice,w.word+' voice changed');
 w.audio.partOfSpeech.url=audio(c.data);
 w.partOfSpeech='Proper Noun';
 nouns++;
}
assert.equal(nouns,20);
for(const [name,bytes] of media)fs.writeFileSync('docs/media/'+name,bytes);
fs.writeFileSync(file,JSON.stringify(game));
console.log({nouns,lines:packet.scene.length,files:media.size});
