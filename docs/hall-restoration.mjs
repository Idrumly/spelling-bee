// Quiet, cumulative change: no reward event, animation burst or progress meter.
// The server supplies completed perfect tests; practice and retries add nothing.
export function hallRestoration(perfectTests=0){
 const wins=Number.isSafeInteger(perfectTests)?Math.max(0,perfectTests):0;
 const restored=Math.min(1,wins/100);
 return {restored,wear:1-restored};
}
