// Public spellings only. Pairs share one seal, in chapter order.
export const chapters = [
 {
  "title": "Apprentice",
  "pairs": [
   [
    "ruin",
    "devastation"
   ],
   [
    "unfair",
    "injustice"
   ],
   [
    "cheat",
    "treachery"
   ],
   [
    "secret",
    "conspiracy"
   ],
   [
    "remember",
    "reminiscing"
   ],
   [
    "evil",
    "villainous"
   ],
   [
    "hope",
    "perseverance"
   ],
   [
    "pupil",
    "acolyte"
   ]
  ]
 },
 {
  "title": "Acolyte",
  "pairs": [
   [
    "cave",
    "subterranean"
   ],
   [
    "glow",
    "bioluminescence"
   ],
   [
    "explore",
    "expedition"
   ],
   [
    "selfless",
    "altruism"
   ],
   [
    "shelter",
    "sanctuary"
   ],
   [
    "brave",
    "courage"
   ],
   [
    "loss",
    "sacrifice"
   ],
   [
    "bittersweet",
    "poignant"
   ]
  ]
 },
 {
  "title": "Wardens",
  "pairs": [
   [
    "trust",
    "betrayal"
   ],
   [
    "kindness",
    "compassion"
   ],
   [
    "forgive",
    "forgiveness"
   ],
   [
    "spare",
    "mercy"
   ],
   [
    "change",
    "redemption"
   ],
   [
    "leader",
    "sovereignty"
   ],
   [
    "pardon",
    "lenience"
   ],
   [
    "victory",
    "ascension"
   ]
  ]
 }
];

const normalize = word => word.toLowerCase().replace(/^sd2:/,'');
export const availableAfterMemory=(word,seen)=>!!seen||normalize(word)!=='treachery';
// Only Moonbloom is playable. Do not award underground seals for general vocabulary.
export function foundWords(collection, chapter = 0, seen = false) {
 const owned = new Set(Object.keys(collection).map(normalize));
 return chapters[chapter].pairs.flat().filter(word => owned.has(word)&&availableAfterMemory(word,seen));
}
export const hallThreshold=30;
export function passedWordCount(state){
 return new Set((state.attempts||[]).filter(a=>a.status==='perfect').flatMap(a=>a.words.map(w=>normalize(w.word)))).size;
}
const apprentice=chapters[0].pairs;
const apprenticeWords=new Set(apprentice.flat());
export const isApprentice=word=>apprenticeWords.has(normalize(word));
export function finalSealReady(mastered){
 return apprentice.slice(0,-1).every(pair=>pair.some(word=>mastered.includes(word)));
}
export function apprenticeFinds(collection,{hallOpen,librarySeen,mastered}){
 if(!hallOpen)return [];
 const ready=finalSealReady(mastered);
 return foundWords(collection,0,librarySeen).filter(w=>ready||!apprentice.at(-1).includes(w));
}
export function loreProgress(state) {
 const librarySeen=!!state.library?.completedAt;
 const hallOpen=passedWordCount(state)>=hallThreshold;
 const correct = new Set();
 for (const attempt of state.attempts||[]) {
  if (!['perfect','needs-practice'].includes(attempt.status)) continue;
  for (const item of attempt.words) if (item.correct) correct.add(normalize(item.word));
 }
 const collection=state.garden?.collection||{};
 const mastered=foundWords(collection,0,librarySeen).filter(word=>correct.has(word));
 const found=apprenticeFinds(collection,{hallOpen,librarySeen,mastered});
 return {hallOpen,librarySeen,found,mastered:found.filter(word=>correct.has(word))};
}
export function seals(index, progress) {
 return chapters[index].pairs.map(pair => pair.filter(word => progress.found.includes(word))
  .map(word => ({word, gold:progress.mastered.includes(word)})));
}

export const chapterOneTarget=100;
export function chapterOneGate(completedWords,mastered=[]){
 const earned=new Set(mastered.map(normalize));
 const count=apprentice.filter(pair=>pair.some(w=>earned.has(w))).length;
 return {apprenticeSeals:count,finaleUnlocked:completedWords>=chapterOneTarget&&count===apprentice.length};
}
