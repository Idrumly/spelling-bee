import {continueDestination,availableReplays} from '/spelling-bee/sheets/landing-state.mjs';
import {readStory,saveStory} from '/spelling-bee/sheets/story-progress.mjs';
const $=id=>document.getElementById(id);let current=null,lastRequest=null,requestId=0;
const url=(path,bee)=>path+'?bee='+encodeURIComponent(bee);
async function load(body){const ticket=++requestId;lastRequest=body;$('status').textContent='Finding your place in the story…';$('retry').hidden=true;try{
 const response=await fetch('/api/landing',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)});const data=await response.json();if(!response.ok)throw Error(data.error);
 if(ticket!==requestId)return;current=data;try{sessionStorage.setItem('planetTen.sheets.landingBee',data.bee);}catch{}
 $('entry').hidden=true;$('journey').hidden=false;$('switch').hidden=false;$('welcome').textContent='Welcome, '+data.name;
 let opening=null;try{opening=JSON.parse(localStorage.getItem('planetTen.sheets.opening-preview.v1:'+data.bee));}catch{}
 const story=readStory(data.bee),started=data.started||!!opening||story.started;
 $('continue').textContent=started?'Continue your adventure →':'Start a new game →';
 $('continue').href=continueDestination(data,opening,story);
 if($('continue').href.includes('/spelling-bee/sheets/adventure.html'))$('continue').href+='&autostart=1';
 $('continue').onclick=()=>saveStory({started:true},data.bee);
 $('progress').textContent=data.completedWords?data.completedWords+' words mastered. Your story continues.':'A garden full of secrets is waiting for you.';
 const replays=availableReplays(data,story);$('introduction').hidden=!replays.introduction;$('tutorial').hidden=!replays.tutorial;
 $('replays').hidden=!replays.introduction&&!replays.tutorial;
 $('tutorial').href=url('/spelling-bee/sheets/tutorial-opening.html',data.bee)+'&tutorial-replay=1';
 $('class-total').textContent=Number(data.classSeeds).toLocaleString()+' memory seeds gathered by our class';$('status').textContent='';
 }catch(e){if(ticket!==requestId)return;$('status').textContent=e.message||'Could not open your adventure.';$('retry').hidden=false;}}
$('entry').onsubmit=e=>{e.preventDefault();load({code:$('code').value.trim()});};$('retry').onclick=()=>load(lastRequest);
$('switch').onclick=()=>{try{sessionStorage.removeItem('planetTen.sheets.landingBee');sessionStorage.removeItem('planetTen.sheets.googleCode.v1');}catch{}location.assign('/spelling-bee/sheets/play.html');};
$('introduction').onclick=()=>{$('film').src='/spelling-bee/sheets/adventure.html?replay=1';$('cinema').showModal();};
$('close-film').onclick=()=>$('cinema').close();$('cinema').addEventListener('close',()=>{$('film').removeAttribute('src');$('introduction').focus();});
let bee=new URLSearchParams(location.search).get('bee');try{bee||=sessionStorage.getItem('planetTen.sheets.landingBee');}catch{}if(bee)load({bee});
import('/spelling-bee/play-bee.mjs').catch(()=>{$('bee-caption').textContent='Sp’lling is ready. Let’s explore!';$('motion').hidden=true;});
