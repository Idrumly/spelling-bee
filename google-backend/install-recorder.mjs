import fs from 'node:fs/promises';
import path from 'node:path';
const target=path.join(process.argv[2],'Code.js');
const base=(await fs.readFile(target,'utf8')).split('// BEGIN BETA RECORDER')[0].trimEnd();
const update=base.replace('var text=JSON.stringify(transaction.state);','var text=encodeGameSave_(transaction.state,r.metrics);');
if(!update.includes('var text=encodeGameSave_(transaction.state,r.metrics);'))throw Error('Unexpected game save service');
await fs.writeFile(target,update+'\n'+await fs.readFile('google-backend/record.gs','utf8'));
