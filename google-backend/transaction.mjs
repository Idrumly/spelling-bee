import {GameError} from './game-service.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
export function transact(service,state,{route,data={},requestId,payloadHash}){
 const readOnly=['landing','garden','session'].includes(route)||route==='aux'&&data.action==='open'||route==='player-progress'&&data.action==='flower-journal'||route==='hall-entrance'&&['status','inspect','travel'].includes(data.action)||route==='hall-question'&&['current','first','practice'].includes(data.action);
 const next=clone(state);
 if(!readOnly){
  if(typeof requestId!=='string'||!/^[a-zA-Z0-9_-]{16,100}$/.test(requestId))throw new GameError('Invalid save identifier.',400);
  const receipt=next.receipts.find(r=>r.id===requestId);
  if(receipt){if(receipt.hash!==payloadHash)throw new GameError('This save identifier was reused for a different change.',409);
   if(receipt.kind==='progress'){if(next.revision!==receipt.revision)throw new GameError('Your save succeeded, but newer progress exists. Reload before continuing.',409);return {state,result:service.read(state),changed:false};}
   if(receipt.kind==='aux'){if(next.auxRevision!==receipt.revision)throw new GameError('Your story was saved, but a newer version exists. Reload before continuing.',409);return {state,result:{aux:state.aux,revision:state.auxRevision},changed:false};}
   return {state,result:receipt.result,changed:false};
  }
 }
 const result=service.handle(next,route,data);
 if(!readOnly){const kind=route==='player-progress'&&data.action!=='flower-journal'?'progress':route==='aux'?'aux':'result';
  next.receipts.push({id:requestId,hash:payloadHash,kind,...(kind==='progress'?{revision:next.revision}:kind==='aux'?{revision:next.auxRevision}:{result})});next.receipts=next.receipts.slice(-30);
 }
 return {state:next,result,changed:JSON.stringify(next)!==JSON.stringify(state)};
}
