export function installDifficulty(api,anchor){
 const panel=document.createElement('details');
 panel.id='difficulty';
 panel.innerHTML=`<summary>Word difficulty <span>First tries, retakes &amp; capitals</span></summary>
 <div class="difficulty-body">
 <div class="pass-summary"></div>
 <div class="difficulty-tools">
 <label>Show<select id="difficulty-filter">
 <option value="flagged">Flagged words</option><option value="frequent">Frequent first misses</option>
 <option value="retries">3+ retake errors</option><option value="capitals">Capital letters</option>
 <option value="common">Shared spellings</option><option value="all">All tested words</option></select></label>
 <label>Find a word<input type="search" placeholder="Search this view"></label>
 <label>Sort by<select id="difficulty-sort"><option value="missed">Most bees missed</option>
 <option value="retries">Retake errors</option><option value="capitals">Capital errors</option>
 <option value="word">A to Z</option></select></label>
 <button type="button">Refresh report</button></div>
 <p role="status"></p>
 <div class="difficulty-scroll" tabindex="0" role="region" aria-label="Class spelling results">
 <table><thead><tr><th>Word</th><th>Grade</th><th>Bees who missed<br>on first try</th><th>Retake<br>errors</th><th>Capital<br>only</th><th>Shared spellings (bees)</th></tr></thead><tbody></tbody></table></div>
 <p>Flags appear when at least 2 bees and 40% of those tested missed on their first try, or a word has 3+ retake errors, a capital-only error or a spelling shared by 2+ bees.</p>
 <p>Retakes count each wrong answer. Capital errors are included in first tries and retakes. Shared spellings show up to three close matches. Check small groups before changing a grade.</p>
 </div>`;
 anchor.before(panel);
 const find=q=>panel.querySelector(q),filter=find('#difficulty-filter'),sort=find('#difficulty-sort'),search=find('input'),status=find('[role=status]'),body=find('tbody'),refresh=find('button');
 let report;
 function draw(){
  if(!report)return;
  const rows=report.rows.filter(r=>{
   const k=filter.value;
   const matches=k==='all'||(k==='retries'?r.retries>=3:k==='common'?r.common.length:r[k]);
   return matches&&r.word.toLowerCase().includes(search.value.trim().toLowerCase());
  });
  const k=sort.value;
  rows.sort((a,b)=>(k==='word'?0:b[k]-a[k]||b.retries-a.retries)||a.word.localeCompare(b.word));
  status.textContent=rows.length+' of '+report.rows.length+' words shown · '+report.players+' bees · '+report.tests+' completed tests including retakes';
  body.replaceChildren(...rows.map(r=>{
   const tr=document.createElement('tr');
   const grade=r.min?(r.max&&r.max!==r.min?r.min+'–'+r.max:r.min):'—';
   const rate=r.tested?r.missed+' / '+r.tested+' ('+Math.round(100*r.missed/r.tested)+'%)':'—';
   const shared=r.common.map(([t,n])=>t+' ('+n+')').join(', ');
   for(const [value,flag] of [[r.word],[grade],[rate,r.frequent],[r.retries,r.retries>=3],[r.capitals,r.capitals],[shared||'—',shared]]){
    const td=tr.insertCell();td.textContent=value;if(flag)td.className='difficulty-flag';
   }
   return tr;
  }));
  if(!rows.length){const td=body.insertRow().insertCell();td.colSpan=6;td.textContent='No matches. Try All tested words or clear the search.';}
 }
 async function load(){
  if(!panel.open||refresh.disabled)return;
  refresh.disabled=true;report=null;body.replaceChildren();status.textContent='Checking completed tests…';
  const summary=find('.pass-summary');
  summary.textContent='';
  try{
   report=await api('difficulty');
   if(report.sets){
    const {first,second,later,open}=report.sets,passed=first+second+later;
    const share=n=>n+' ('+Math.round(n*100/passed)+'%)';
    summary.textContent=(passed?'Of '+passed+' sets passed · First try '+share(first)+' · Second try '+share(second)+' · Third or later '+share(later):'No sets passed yet')+' · Still open '+open;
   }
   draw();
  }
  catch{status.textContent='Could not load the word report. Try Refresh report.';}
  finally{refresh.disabled=false;}
 }
 filter.onchange=sort.onchange=search.oninput=draw;
 refresh.onclick=panel.ontoggle=load;
 return load;
}
