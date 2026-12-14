import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {snapshot} from '../docs/teacher/playtest.mjs';
const minute=60000;
test('check-ins require continuing saves and observation, then clear on progress or interruption',()=>{
 let history=new Map();
 const tick=(m,stage='Weeding',last=m)=>{
  const now=(m+100)*minute;
  const data=snapshot({now,bees:[{started:true,id:'a',stage,saved:(last+100)*minute,seeds:4,mastered:2}]},history);
  history=data.history;return data;
 };
 for(let m=0;m<8;m++)assert.equal(tick(m).totals.check,0);
 assert.equal(tick(8).totals.check,1);
 assert.equal(tick(9,'Water').totals.check,0);
 assert.equal(tick(20,'Water').totals.check,0);
 assert.equal(tick(21,'Water',16).bees[0].kind,'quiet');
});
test('class snapshot reads enabled 5F saves only and excludes secrets and unsubmitted answers',()=>{
 const s={beeId:'5f-1',garden:{collection:{hive:{}},round:['hive']},gardens:[{id:1}],aux:{},attempts:[{gardenId:1,number:1,status:'reserved',words:[{submitted:'secret'},{submitted:null}]}]};
 const tables={Bees:[[],['5f-1','',true],['5f-2','',true],['5f-3','',false],['other','',true]],GameSaves:[[],['5f-1',3,new Date(1000),JSON.stringify(s)]]};
 const ctx={BeeTeacher:{untouched:s=>!s}};
 vm.runInNewContext(readFileSync('google-backend/monitor.gs','utf8'),ctx);
 const pulse=ctx.classPulse_({getSheetByName:name=>({getDataRange:()=>({getValues:()=>tables[name]})})});
 assert.equal(pulse.bees.length,2);assert.equal(pulse.bees[0].stage,'Test · 1/2');
 assert.equal(pulse.bees[1].started,false);assert.equal(pulse.bees[0].saved,1000);
 assert.ok(!JSON.stringify(pulse).includes('secret'));
});
