// Practice only. Give the listener a specific thing to listen for.
export function sentenceHint(word){
 switch(word?.toLowerCase()){
  case 'hum':return 'Tap Sentence. Listen for the sound the bees make. Which vowel do you hear in the middle?';
  case 'teachings':return 'Tap Sentence. Listen to the end of the word. Can you hear “ing” and then “s”?';
  default:return '';
 }
}
