// Text is available even while the voice takes are being recorded.
export const cloverLines={
  "ask": "A difficult word or two, little bee? Did you ask your memory seeds for help? Try the Sentence rune. A word is much easier to recognize among friends.",
  "used": "I see you asked your memory seeds for help, little bee. Good thinking! Before you try again, listen for the part of the word that surprised you.",
  "invite": "Even the greatest spelling champions return to their studies. Let us try the Ritual of Three. We only need the words you missed.",
  "guide": "Listen to the sentence. Look closely at the word, then hide it and spell it from memory. Three in a row, little bee. Take your time.",
  "again": "That word is giving us quite a puzzle. Which part keeps slipping away? Let us try the Ritual of Three once more.",
  "ready": "Three in a row! Your memories are ready, little bee. You may take the test again."
};

export function coaching(result){
 if(result.required?.length)return result.number===2?'invite':'again';
 if(result.number>=2)return 'ready';
 return result.usedClues?'used':'ask';
}
export function createCoach(start){
 const box=document.createElement('dialog');
 box.id='ritual-coach';
 box.setAttribute('aria-labelledby','ritual-title');
 box.innerHTML='<small>ELDER CLOVER</small><h2 id="ritual-title"></h2><p></p><strong></strong><footer><button type="button">Practise</button><button type="button">Back to hall</button></footer>';
 document.body.append(box);
 const [practice,leave]=box.querySelectorAll('button');
 leave.onclick=()=>box.close();
 practice.onclick=()=>{box.close();start();};
 box.addEventListener('keydown',e=>e.stopPropagation());
 return {show(result){
   const n=result.required?.length||0;
   box.querySelector('h2').textContent=result.score+' / '+result.wordCount+(n?' · Ritual of Three':' · Your test');
   box.querySelector('p').textContent=cloverLines[coaching(result)];
   box.querySelector('strong').textContent=n?n+' '+(n===1?'word':'words')+' left. '+cloverLines.guide:'Practice is optional. Your seeds are safe.';
   practice.textContent=n?'Begin the ritual':'Practise missed words';
   leave.textContent=n?'Later':'Back to hall to retake';
   box.showModal();
  },close(){box.close();},dispose(){box.remove();}};
}
