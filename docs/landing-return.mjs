import {saveStory} from './story-progress.mjs';
const path=location.pathname.replace(/\.html$/,'')+'.html';
if(['/spelling-bee/flower-garden.html','/spelling-bee/spelling-hall.html'].includes(path))saveStory({destination:path});
// Navigation only: ongoing gameplay keeps ownership of its save queue.
const menu=document.getElementById('menu');
if(menu){const p=document.createElement('p'),a=document.createElement('a');a.textContent='Storybook · main menu';a.href='/spelling-bee/play.html?bee='+encodeURIComponent(new URLSearchParams(location.search).get('bee')||'preview');p.append(a);menu.append(p);}
