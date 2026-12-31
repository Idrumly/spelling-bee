import {hallJourney,honeyHexes} from './hall-journey.mjs';
// Admission belongs to the world station. No modal or camera changes.
export function connectAdmission({animate,onChange=()=>{}}){
 const bee=new URLSearchParams(location.search).get('bee')||'preview';
 let busy=false,state=null,error=null;
 async function request(action){
  if(busy)return false;busy=true;error=null;onChange();
  try{state=await hallJourney(bee,action);if(action==='scan'&&state.attempt)animate();return true;}
  catch(e){error=e.name==='TimeoutError'?'Could not confirm the scan. Touch the slot to check again.':e.message;return false;}
  finally{busy=false;onChange();}
 }
 return {get lore(){return state?.lore},get restorationWins(){return state?.restorationWins},get busy(){return busy;},get prepared(){return !!state?.attempt;},get attemptId(){return state?.attempt?.id||null;},get lastResultId(){return state?.lastResult?.id||null;},
  get required(){return state?.lastResult?.required||0;},
  get canPay(){return !busy&&!!state?.canTravel&&!!state?.canAfford&&!state?.complete&&!state?.attempt;},
  get summary(){return busy?'Checking your seeds…':error||(!state?'Touch the slot to check your seeds.':state.attempt?'Test prepared. Touch the spelling stone to begin.':state.complete?'Spelling Bee complete. Touch the stone to see your prize.':!state.canTravel?`${state.collected} / ${state.required} seeds. Clover can help you find the others.`:!state.canAfford?'More HoneyHexes are needed. Return to a garden.':state.cloverCovers?'Clover: “Oh, I have some spare hexes.” Touch the slot to scan.':state.lastResult?.required?'Finish the Ritual of Three. Touch the stone to practise missed words.':state.lastResult?'Touch the stone to take out your seed collector for practice, or use the coin slot for another test.':'Touch the coin slot to pay and scan your seed pouch.');},
  get fee(){return state?.attempt?'Test saved · no further fee':state?.cloverCovers?'Clover has spare hexes':`${honeyHexes(state?.entryHalfHexes??10)} HoneyHexes`;},
  async scan(){if(busy)return false;if(error||!state)return request('status');if(this.required)return request('status');if(this.canPay)return request('scan');return false;},
  restore(){return request('status');}
 };
}
