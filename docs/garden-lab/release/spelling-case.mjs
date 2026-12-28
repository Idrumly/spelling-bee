// Dictionary keys, active rounds and rewards retain their existing lowercase IDs.
const capitals=new Map('Arctic August China December Egypt February Friday Greece January Monday November Persia Rome Sabe Saturday Senate Sunday Thursday Tuesday Wednesday Yuletide'.split(' ').map(word=>[word.toLowerCase(),word]));
export const spelling=word=>capitals.get(word.toLowerCase())||word;
const clean=s=>String(s).normalize('NFKC').trim().replace(/[‘’]/g,"'").replace(/\s+/g,' ');
export function correctSpelling(answer,word){
 const expected=spelling(clean(word)),typed=clean(answer);
 return /[A-Z]/.test(expected)?typed===expected:typed.toLowerCase()===expected;
}
export function caseOnly(answer,word){
 return clean(answer).toLowerCase()===clean(word).toLowerCase()&&!correctSpelling(answer,word);
}
