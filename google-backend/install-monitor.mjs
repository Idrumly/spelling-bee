// Prepare a private clasp checkout of the existing teacher deployment.
import fs from 'node:fs/promises';
import path from 'node:path';
const target=path.join(process.argv[2],'Teacher.js');
const script=await fs.readFile(target,'utf8');
const hook='function teacherData_(book,route,d){';
if(!script.includes(hook)||!script.includes('function pagesTeacher_('))throw Error('Expected the authenticated teacher dashboard.');
const base=script.split('// BEGIN CLASS PULSE')[0].trimEnd();
const branch="if(route==='roster'&&d&&d.pulse===true)return classPulse_(book);";
const updated=base.includes(branch)?base:base.replace(hook,hook+'\n '+branch);
await fs.writeFile(target,updated+'\n// BEGIN CLASS PULSE\n'+await fs.readFile('google-backend/monitor.gs','utf8'));
