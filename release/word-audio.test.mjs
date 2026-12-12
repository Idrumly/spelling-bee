import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {encodeWord,isStudentMp3} from './word-audio.mjs';

const docs=new URL('../docs/',import.meta.url);
test('every published word recording is a mono 64 kbps MP3 and skips recompression',()=>{
  const catalog=JSON.parse(readFileSync(new URL('student-content.json',docs)));
  const urls=new Set(catalog.words.flatMap(w=>Object.values(w.audio).map(a=>a.url)));
  assert(urls.size>0);
  for(const url of urls){
    const audio=readFileSync(new URL(url.slice('/spelling-bee/'.length),docs));
    assert(isStudentMp3(audio),url);
    assert.equal(encodeWord(audio),audio);
  }
});

test('both source sample rates convert to mono 64 kbps', {skip:!process.env.FFMPEG_PATH},()=>{
  for(const word of ['splash','hieroglyphs']){
    const original=readFileSync(new URL('listen/'+word+'-wordHistory-128.mp3',docs));
    assert(!isStudentMp3(original));
    const compressed=encodeWord(original);
    assert(isStudentMp3(compressed));
    assert(compressed.length<original.length*0.55);
  }
});
