const bee=new URLSearchParams(location.search).get('bee')||'preview';
export function readStory(id=bee){try{return JSON.parse(localStorage.getItem('planetTen.sheets.story.v1:'+id))||{};}catch{return {};}}
export function saveStory(patch,id=bee){window.planetTenCloud?.saveAux('story',{...readStory(id),...patch});try{localStorage.setItem('planetTen.sheets.story.v1:'+id,JSON.stringify({...readStory(id),...patch}));}catch{}}
