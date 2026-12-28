// Pure selection policy. Persist the result before showing a competition.
const unique = values => [...new Set(values)];
export function shuffle(values, random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) {
 const copy=[...values];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
}
export const tutorialRules=Object.freeze({id:'tutorial-v1',newCount:10,reviewCount:0,entryHalfHexes:10,prizeHalfHexes:60,cloverSubsidy:true});
export function validateRules(rule){
 for(const field of ['newCount','reviewCount','entryHalfHexes','prizeHalfHexes'])if(!Number.isSafeInteger(rule[field])||rule[field]<0)throw new Error('Invalid competition rule: '+field);
 if(!rule.id||rule.newCount<1||rule.newCount+rule.reviewCount>30)throw new Error('A competition needs between 1 and 30 words.');
 return rule;
}
export function selectCompetitionWords({garden,progress,available,reviewCount,previous=[]},random){
 if(!Number.isSafeInteger(reviewCount)||reviewCount<0)throw new Error('Invalid review count.');
 const current=unique(garden), allowed=new Set(available), currentSet=new Set(current);
 if(current.length!==garden.length||current.some(k=>!allowed.has(k)))throw new Error('A garden word is unavailable. Restore it before starting the competition.');
 const required=unique(progress.filter(p=>p.reviewRequired&&!currentSet.has(p.key)).map(p=>p.key));
 if(required.length>reviewCount)throw new Error('The review slots cannot hold all required retry words.');
 if(required.some(k=>!allowed.has(k)))throw new Error('A required retry word is unavailable. Restore it before starting the competition.');
 const excluded=new Set([...current,...required]), last=new Set(previous);
 const eligible=unique(progress.filter(p=>p.seedAt!=null&&p.formalCorrect>0&&!excluded.has(p.key)&&allowed.has(p.key)).map(p=>p.key));
 const fresh=shuffle(eligible.filter(k=>!last.has(k)),random), repeated=shuffle(eligible.filter(k=>last.has(k)),random);
 const remaining=reviewCount-required.length;
 if(eligible.length<remaining)throw new Error('Not enough successfully spelled review words for this competition yet.');
 const review=[...required,...fresh.concat(repeated).slice(0,remaining)];
 return shuffle([...current.map(key=>({key,source:'garden'})),...review.map(key=>({key,source:required.includes(key)?'required-review':'review'}))],random);
}
export function selectGardenWords({available,assigned=[],starter=[],count=10,firstWord=null,learned=[]},random){
 const allowed=new Set(available), used=new Set(learned), chosen=[];
 const add=(keys,n)=>{for(const key of shuffle(unique(keys).filter(k=>allowed.has(k)&&!used.has(k)),random).slice(0,n)){chosen.push(key);used.add(key);}};
 if(firstWord){if(!allowed.has(firstWord))throw new Error('The introductory word is not ready.');chosen.push(firstWord);used.add(firstWord);}
 add(assigned,Math.min(5,count-chosen.length));add(starter,Math.min(4,count-chosen.length));
 add(available,count-chosen.length);
 if(chosen.length!==count)throw new Error('Not enough approved new words to fill this garden.');
 return chosen;
}
