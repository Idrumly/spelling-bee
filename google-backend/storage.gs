// Google deployment wrapper. Credentials remain in Script Properties.
// GameSaves is separate from the original pilot Saves table.
function doPost(e){
 var raw=e&&e.postData&&e.postData.contents;
 try{
  if(typeof raw!=='string'||raw.length>250000)throw Error('invalid_request');
  var r=JSON.parse(raw);if(!r.route)return pilotDoPost(e);
  return json_(gameRequest_(r));
 }catch(err){return json_({ok:false,status:err.status||400,error:err.status?err.message:'The save service could not complete this request. Please retry.'});}
}
function gameRequest_(r){
 var p=PropertiesService.getScriptProperties(),id=p.getProperty('SPREADSHEET_ID');
 if(!id||typeof r.token!=='string'||r.token.length>200)throw new GameBackend.GameError('Enter your bee access code.',401);
 var book=SpreadsheetApp.openById(id),bees=book.getSheetByName('Bees').getDataRange().getValues();
 var hash=hash_(r.token),registered=bees.slice(1).find(function(row){return row[3]===hash;}),bee=hash===p.getProperty('PILOT_TOKEN_HASH')?'pilot-bee':registered?registered[0]:p.getProperty('BEE_TOKEN_'+hash);
 if(!bee)throw new GameBackend.GameError('That bee access code was not found.',401);
 var entry=bees.slice(1).find(function(row){return row[0]===bee;});
 if(!entry||entry[2]!==true)throw new GameBackend.GameError('This bee is not enabled.',403);
 var sheet=book.getSheetByName('GameSaves'),wordSheet=book.getSheetByName('WordBank');
 if(!sheet||!wordSheet)throw new GameBackend.GameError('The game connection is not set up yet.',503);
 var words=gameWords_(wordSheet);
 var service=GameBackend.createGameService({words:words,latestSettings:entry[4]?JSON.parse(entry[4]):undefined,uuid:function(){return Utilities.getUuid();}});
 var readOnly=['garden','session','landing'].indexOf(r.route)>=0||r.route==='aux'&&r.data&&r.data.action==='open';
 if(readOnly){var ids=sheet.getRange(1,1,Math.max(1,sheet.getLastRow()),1).getValues(),at=ids.findIndex(function(row){return row[0]===bee;});if(at>0){var saved=JSON.parse(sheet.getRange(at+1,4,1,16).getValues()[0].join(''));var result=service.handle(saved,r.route,r.data||{});if(r.route==='landing')result.classSeeds=gameClassSeeds_(sheet);return {ok:true,data:result};}}
 // Short contention wait: queued clients retry with jitter instead of tying up all 30 executions.
 var lock=LockService.getScriptLock();if(!lock.tryLock(200))throw new GameBackend.GameError('The class save is busy. Please retry in a moment.',503);
 try{
  var rows=sheet.getDataRange().getValues(),index=rows.findIndex(function(row,i){return i>0&&row[0]===bee;});
  var settings=entry[4]?JSON.parse(entry[4]):{name:'Sp’lling · connection preview'};
  var state=index<0?service.fresh(bee,settings):JSON.parse(rows[index].slice(3).join(''));
  var transaction=GameBackend.transact(service,state,{route:r.route,data:r.data||{},requestId:r.requestId,payloadHash:hash_(JSON.stringify({route:r.route,data:r.data||{}}))});
  if(index<0||transaction.changed){
   var text=encodeGameSave_(transaction.state,r.metrics);if(text.length>240000)throw new GameBackend.GameError('This save needs more storage. Your previous progress is safe.',507);
   var cells=[bee,transaction.state.revision,new Date().toISOString()];
   for(var i=0;i<16;i++)cells.push(text.slice(i*15000,(i+1)*15000));
   sheet.getRange(index<0?sheet.getLastRow()+1:index+1,1,1,19).setValues([cells]);SpreadsheetApp.flush();
  }
  if(r.route==='landing')transaction.result.classSeeds=rows.slice(1).filter(function(row){return row[0]!==bee&&row[3];}).reduce(function(total,row){try{return total+Object.keys(JSON.parse(row.slice(3).join('')).garden.collection).length;}catch(_){return total;}},Object.keys(transaction.state.garden.collection).length);
  return {ok:true,data:transaction.result};
 }finally{lock.releaseLock();}
}
function setupGameBackend(){
 var book=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID'));
 if(!book.getSheetByName('GameSaves')){
  var sheet=book.insertSheet('GameSaves');sheet.getRange(1,1,1,19).setValues([['Bee ID','Revision','Updated UTC'].concat(Array.from({length:16},function(_,i){return 'State '+(i+1);}))]);sheet.setFrozenRows(1);
 }
 if(!book.getSheetByName('WordBank')){var bank=book.insertSheet('WordBank');bank.getRange(1,1,1,2).setValues([['Word','Approved game content']]);bank.setFrozenRows(1);}
 console.log('Game storage is ready. The original pilot save is unchanged.');
}
function gameWords_(sheet){
 var cache=CacheService.getScriptCache(),count=Number(cache.get('game.words.count')),parts=[];
 if(count>0&&count<30){for(var i=0;i<count;i++){var part=cache.get('game.words.'+i);if(part===null){parts=[];break;}parts.push(part);}if(parts.length===count){try{return JSON.parse(parts.join(''));}catch(_){}}}
 var words=sheet.getDataRange().getValues().slice(1).filter(function(row){return !!row[0];}).map(function(row){return JSON.parse(row[1]);});
 var text=JSON.stringify(words),n=Math.ceil(text.length/40000);try{for(var j=0;j<n;j++)cache.put('game.words.'+j,text.slice(j*40000,(j+1)*40000),60);cache.put('game.words.count',String(n),60);}catch(_){}return words;
}

function gameClassSeeds_(sheet){
 var cache=CacheService.getScriptCache(),cached=cache.get('game.classSeeds');if(cached!==null)return Number(cached);
 var total=sheet.getDataRange().getValues().slice(1).reduce(function(n,row){try{return n+Object.keys(JSON.parse(row.slice(3).join('')).garden.collection).length;}catch(_){return n;}},0);
 cache.put('game.classSeeds',String(total),30);return total;
}
