// Cue IDs are stable scene hooks. Interactive gates have no guessed duration.
export const tutorialVersion='memory-seed-hive-v2';
export const tutorialScript=[
  {
    "id": "arrival",
    "speaker": "hero",
    "text": "Hello flowers, hello garden! This is my favorite place in the whole world. Hello? Elder Clover? I am here for my garden tending time.",
    "event": "hero-arrives",
    "after": "audio-ended",
    "editorNumber": "1"
  },
  {
    "id": "welcome",
    "speaker": "elder",
    "text": "Oh, hello, young Spelling Bee. I think that flower over there is in need of some tender care today. She is looking so happy to see you.",
    "event": "elder-greets",
    "after": "audio-ended",
    "editorNumber": "2"
  },
  {
    "id": "why-spelling",
    "speaker": "hero",
    "text": "Elder Clover, I love it here in the garden. The flowers are growing so big! But when I started here 9 months ago, you said that working in the garden would help my spelling skills. I don't mind doing the work, but I don't see how watering plants and pulling weeds will make me into a champion speller!",
    "event": "hero-curious",
    "after": "audio-ended",
    "editorNumber": "3"
  },
  {
    "id": "patience",
    "speaker": "elder",
    "text": "It takes patience, but if you tend to the flowers, your spelling skills will improve.",
    "event": "flower-path-glows",
    "after": "audio-ended",
    "editorNumber": "4"
  },
  {
    "id": "garden-joy",
    "speaker": "hero",
    "text": "If you say so. But even if it doesn't help my spelling, it makes me happy to see all the flowers grow so big!",
    "event": "hero-approaches-flower",
    "after": "player-approaches-flower",
    "editorNumber": "4.5"
  },
  {
    "id": "greet-lumenfrond",
    "speaker": "hero",
    "text": "Hello Lumenfrond. Do you need a drink of water? Are these weeds bothering you? You are looking very beautiful today.",
    "event": "hero-tends-lumenfrond",
    "after": "audio-ended",
    "editorNumber": "4.6"
  },
  {
    "id": "first-challenge",
    "speaker": "flower",
    "text": "Spell the word hive.",
    "event": "flower-speaks",
    "after": "audio-ended",
    "editorNumber": "5"
  },
  {
    "id": "surprise",
    "speaker": "hero",
    "text": "What? Did you just talk? Flowers aren't supposed to talk. And they don't normally give you spelling tests!",
    "event": "hero-startles",
    "after": "audio-ended",
    "editorNumber": "6"
  },
  {
    "id": "repeat-challenge",
    "speaker": "flower",
    "text": "Spell the word hive.",
    "event": "flower-speaks",
    "after": "audio-ended",
    "editorNumber": "7"
  },
  {
    "id": "call-clover",
    "speaker": "hero",
    "text": "Elder Clover! Something weird is happening. The flower is talking! It wants me to spell a word!",
    "event": "hero-calls",
    "after": "elder-arrives",
    "editorNumber": "8"
  },
  {
    "id": "discovery",
    "speaker": "elder",
    "text": "What is that, young bee? You can hear the flower? This is such great news! The flowers are ready to trust you with their memory seeds!",
    "event": "elder-delighted",
    "after": "audio-ended",
    "editorNumber": "9"
  },
  {
    "id": "what",
    "speaker": "hero",
    "text": "What's a memory seed? Why does this flower want me to spell a word?",
    "event": "hero-amazed",
    "after": "audio-ended",
    "editorNumber": "10"
  },
  {
    "id": "garden-memories",
    "speaker": "elder",
    "text": "Our flower garden holds the memories of every word ever used in a Spelling Bee challenge on Planet Ten. Only the most caring and kind bees are given the honor of having the flowers speak their wisdom.",
    "event": "contraption-appears",
    "after": "audio-ended",
    "editorNumber": "11"
  },
  {
    "id": "other-listeners",
    "speaker": "hero",
    "text": "You mean other bees can hear them too?",
    "event": "hero-curious",
    "after": "audio-ended",
    "editorNumber": "11.5"
  },
  {
    "id": "garden-trust",
    "speaker": "elder",
    "text": "For thousands of years, bees like yourself have tended the garden. When the flowers feel your humility, compassion, and courage, they will share their knowledge with you. But alas, I am the only one who has heard them speak in a generation of bees, until today.",
    "event": "dome-shimmer",
    "after": "audio-ended",
    "editorNumber": "12"
  },
  {
    "id": "chosen",
    "speaker": "hero",
    "text": "Wow. They have chosen me? That is so humbling. I'm not really special enough for this honour!",
    "event": "hero-humbled",
    "after": "audio-ended",
    "editorNumber": "12.5"
  },
  {
    "id": "reassurance",
    "speaker": "elder",
    "text": "You are a very special spelling bee, the flowers can sense it, just as I can sense it. The flowers know they can trust you with their memory seeds.",
    "event": "elder-reassures",
    "after": "audio-ended",
    "editorNumber": "12.7"
  },
  {
    "id": "third-challenge",
    "speaker": "flower",
    "text": "Spell the word hive.",
    "event": "flower-speaks",
    "after": "audio-ended",
    "editorNumber": "13"
  },
  {
    "id": "seed-question",
    "speaker": "hero",
    "text": "What’s a memory seed?",
    "event": "hero-curious",
    "after": "audio-ended",
    "editorNumber": "13.5"
  },
  {
    "id": "button-wisdom",
    "speaker": "elder",
    "text": "A memory seed is a special gift from each flower, and each seed holds all of the flower’s knowledge of exactly one word. We use this special machine, which the plant will use to save its sacred knowledge. Each glowing button will help the flower give you a piece of wisdom about the word. Touch one, listen all the way through, and watch what happens beneath the glass.",
    "event": "clue-buttons-light",
    "after": "audio-ended",
    "editorNumber": "14"
  },
  {
    "id": "seed-explanation",
    "speaker": "elder",
    "text": "Once you have heard all the clues, the flower will produce a memory seed, to take with you on your spelling journey. Even with a word you already know how to spell, you need to collect the seed by doing all of the steps.",
    "event": "seed-outline",
    "after": "player-completes-all-clues",
    "editorNumber": "15"
  },
  {
    "id": "seed-formed",
    "speaker": "elder",
    "text": "Amazing! This flower is ready to trust you with the word hive. There it is. A memory seed!",
    "event": "seed-forms",
    "after": "audio-ended",
    "editorNumber": "16"
  },
  {
    "id": "persistence",
    "speaker": "elder",
    "text": "Now you need to show persistence and practise spelling the word. Even a familiar word deserves careful attention.",
    "event": "practice-button-lights",
    "after": "audio-ended",
    "editorNumber": "17"
  },
  {
    "id": "ritual",
    "speaker": "elder",
    "text": "Look carefully at the word. When you are ready, hide it and spell it from memory. Do that three times in a row, and the seed will be yours!",
    "event": "practice-instructions",
    "after": "player-starts-practice",
    "editorNumber": "18"
  },
  {
    "id": "practice-prompt",
    "speaker": "flower",
    "text": "Spell the word hive.",
    "event": "practice-word-hidden",
    "after": "player-submits-spelling",
    "editorNumber": "19"
  },
  {
    "id": "first-success",
    "speaker": "elder",
    "text": "That is one. Take another careful look, then try again from memory.",
    "event": "practice-ring-one",
    "after": "player-practises-again",
    "editorNumber": "20"
  },
  {
    "id": "second-success",
    "speaker": "elder",
    "text": "Two in a row. One more careful try!",
    "event": "practice-ring-two",
    "after": "player-practises-again",
    "editorNumber": "21"
  },
  {
    "id": "seed-earned",
    "speaker": "elder",
    "text": "Three in a row! The seed is yours. You earned it through patience and practice.",
    "event": "dome-opens",
    "after": "player-collects-seed",
    "editorNumber": "22"
  },
  {
    "id": "thanks",
    "speaker": "hero",
    "text": "Thank you, flower, for trusting me with your memory seed.",
    "event": "seed-enters-case",
    "after": "audio-ended",
    "editorNumber": "23"
  },
  {
    "id": "competition",
    "speaker": "elder",
    "text": "At the garden’s formal Spelling Bee Competition, your seeds will help you remember the flowers’ wisdom. Collecting more seeds opens the way to richer HoneyHex prizes during the competitions.",
    "event": "journal-opens",
    "after": "audio-ended",
    "editorNumber": "24"
  },
  {
    "id": "no-farming",
    "speaker": "elder",
    "text": "Each word has just one memory seed. You can always practise it again, but earning a new seed means learning a new word.",
    "event": "seed-ownership-saved",
    "after": "audio-ended",
    "editorNumber": "25"
  },
  {
    "id": "missing-bees",
    "speaker": "hero",
    "text": "Why are we the only ones the plants will talk to? Why aren't there more bees here?",
    "event": "hero-curious",
    "after": "audio-ended",
    "editorNumber": "25.5"
  },
  {
    "id": "firebee-history",
    "speaker": "elder",
    "text": "When the destructive FireBees came from Planet 9, they were somehow able to defeat Planet Ten's greatest spellers. Once they were champions, they changed the rules, so no clues were allowed for the words. This meant nobody felt the garden was important anymore.",
    "event": "elder-remembers-firebees",
    "after": "audio-ended",
    "editorNumber": "25.7"
  },
  {
    "id": "explore",
    "speaker": "elder",
    "text": "But we don't need a Planet Ten history lesson right now, do we? Not when you can learn the history of words! Why not explore the garden and discover more seeds? When you have collected 10 seeds in total come and find me and I will show you how to earn HoneyHexes!",
    "event": "garden-opens",
    "after": "player-explores",
    "editorNumber": "26"
  },
  {
    "id": "retry",
    "speaker": "elder",
    "text": "Not quite yet. The seed is safe. Let us compare your spelling with the flower’s word and notice what changed. Then we will begin our three-in-a-row practice again.",
    "event": "show-spelling-comparison",
    "after": "player-retries",
    "branch": "incorrect-answer",
    "editorNumber": "27"
  }
];
export const tutorialRules={"oneSeedPerWord":true,"cluesRequired":["human","sentence","partOfSpeech","definition","wordHistory"],"consecutiveCorrect":3,"wrongAnswer":"reset-streak-preserve-clues","repeatClueReward":0,"advanceDialogueOn":"audio-ended","interactiveWaits":"unbounded"};
