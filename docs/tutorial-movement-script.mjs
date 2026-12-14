export const movementScript=[
{id:'movement-offer',text:'Before we explore, would you like a little help learning to move?'},
{id:'movement-journal',text:'See my little journal in the top right? It keeps our current mission there, so we always know what to try next.'},
{id:'movement-fly',text:'Use W to fly forward, S to fly backward, and A and D to move sideways. Give them a try when we return to the garden!'},
{id:'movement-look',text:'Use the arrow keys to look around. Try the down arrow to look at the ground! You can also click the garden and move your mouse to look. Press Escape to free the mouse and level your view.'},
{id:'movement-use',text:'When we are near something we can use, aim at it and look for the little E key. Press E on your keyboard, or click the object. On a touch screen, tap it. Ready? Let’s find the tallest flower!'}
].map(line=>({...line,speaker:'hero',event:line.id,after:'player-continues'}));
