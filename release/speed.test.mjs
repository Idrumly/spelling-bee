import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setClueSpeed} from '../docs/flower-audio.mjs';
test('word history speed follows the recording duration and preserves faster settings',()=>{
 for(const [kind,rate,expected] of [['wordHistory',1.15,1.2],['sentence',1,1],['wordHistory',1.25,1.25]]){
  const media={duration:NaN};
  setClueSpeed(media,kind,rate);
  assert.equal(media.playbackRate,rate);
  media.duration=20;media.ondurationchange?.();assert.equal(media.playbackRate,rate);
  media.duration=20.01;media.ondurationchange?.();assert.equal(media.playbackRate,expected);
  assert.ok(media.preservesPitch);
 }
});
