export function continueDestination(profile,opening,story={}){
 const path=profile.chapterOne?(story.destination==='/spelling-bee/sheets/spelling-hall.html'?story.destination:'/spelling-bee/sheets/flower-garden.html'):opening||story.introPassed||story.introCompleted?'/spelling-bee/sheets/tutorial-opening.html':'/spelling-bee/sheets/adventure.html';
 const q=new URLSearchParams({bee:profile.bee});if(path.includes('flower-garden'))q.set('source','teacher');
 return path+'?'+q;
}
export function availableReplays(profile,story={}){return {introduction:!!story.introCompleted,tutorial:!!profile.chapterOne};}
