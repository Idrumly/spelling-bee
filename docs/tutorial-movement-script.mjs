export const movementScript=[
{id:'movement-offer',text:'Before we explore, would you like a little help learning to move?'},
{id:'movement-journal',text:'See my little journal in the top right? It keeps our current mission there, so we always know what to try next.'},
{id:'movement-fly',text:'Use W to fly forward, S to fly backward, and A and D to move sideways. Give them a try when we return to the garden!'},
{id:'movement-look',text:'Hold the mouse button and drag to look around. For mouse look, open Menu and choose Mouse look. Your pointer stays in the garden while the mouse turns our view. Press Escape to release it so you can use the buttons again.'},
{id:'movement-use',text:'When we are near something we can use, aim at it and look for the little E key. Press E on your keyboard, or click the object. On a touch screen, tap it. Ready? Let’s find the tallest flower!'}
].map(line=>({...line,speaker:'hero',event:line.id,after:'player-continues'}));
