import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

export function encodeWord(bytes) {
  if (isStudentMp3(bytes)) return bytes;
  // A seekable output lets libmp3lame write gapless timing metadata.
  const temp=mkdtempSync(join(tmpdir(),'bee-word-'));
  const output=join(temp,'clip.mp3');
  try {
    execFileSync(process.env.FFMPEG_PATH || 'ffmpeg',[
      '-hide_banner','-loglevel','error','-xerror','-i','pipe:0',
      '-map','0:a:0','-map_metadata','-1','-ac','1','-c:a','libmp3lame','-b:a','64k',output
    ],{input:bytes,windowsHide:true,timeout:30000});
    const result=readFileSync(output);
    if (!isStudentMp3(result)) throw Error('Unexpected word audio format');
    return result;
  } finally {
    rmSync(temp,{recursive:true,force:true});
  }
}

// Read the first Layer III frame after the optional ID3v2 tag.
export function isStudentMp3(b) {
  let i=0;
  if (b.toString('ascii',0,3)==='ID3') {
    i=10+b[6]*2097152+b[7]*16384+b[8]*128+b[9];
  }
  const version=(b[i+1]>>3)&3;
  const rateIndex=b[i+2]>>4;
  return b[i]===255 && (b[i+1]&0xe6)===0xe2 && version!==1 &&
    rateIndex===(version===3?5:8) && (b[i+3]>>6)===3;
}
