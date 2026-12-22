/* Offline Deeper Practice. Sentence candidates come only from the reviewed local
   dataset. Self-assessment is not mixed into scored vocabulary accuracy. */
(function(){
  'use strict';
  // One consistent workspace; learning logic below remains unchanged.
  document.documentElement.dataset.look='studio';
  const getState=()=>window.VW_APP_ACCESS.state;
  const rows=(window.VW_GENERAL_DATA?.entries||[]).filter(x=>x.status==='approved'&&x.is_active!==false);
  const dataset=window.VW_LATEST_VOCABULARY;
  const indexed=new Map((dataset?.entries||[]).map(x=>[x.entry_id,x]));
  const pool=rows.map(x=>{
    const merged=indexed.get(dataset?.routes?.general?.[x.id]);
    const examples=(merged?.examples||[]).filter(e=>e.german&&e.english&&e.status!=='candidate'&&e.german.trim().split(/\s+/).length>=4&&e.german.trim().split(/\s+/).length<=13);
    const example=examples[0];return example?{id:x.id,word:x.display_form||x.lemma,rank:merged.frequency_rank||5001,de:example.german,en:example.english}:null;
  }).filter(Boolean);
  function reviewMap(){const s=getState();if(!s.studioReviews||typeof s.studioReviews!=='object'||Array.isArray(s.studioReviews))s.studioReviews={};return s.studioReviews;}
  function dueFor(x,mode){return Number(reviewMap()[x.id]?.[mode+'Due']||0);}
  function counts(){
    const now=Date.now(),s=getState();
    const due=rows.filter(x=>{const p=s.generalWordProgress?.[x.id];return p?Number(p.dueAt||0)<=now:((s.generalWeak?.[x.id]||0)>0||(s.generalKnown||[]).includes(x.id));}).length;
    const practiced=Object.values(reviewMap()).filter(x=>x&&typeof x==='object');
    const repeats=practiced.reduce((n,x)=>n+(Number(x.listenCount)>0&&x.listenDue<=now?1:0)+(Number(x.buildCount)>0&&x.buildDue<=now?1:0),0);
    return {due,repeats};
  }
  const icons={review:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2.5 8M3 4v6h6"/></svg>',build:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="8" height="6" rx="2"/><rect x="15" y="14" width="6" height="6" rx="2"/></svg>',listen:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2v-3ZM20 13a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2v-3Z"/></svg>'};
  function renderPanels(){
    const {due,repeats}=counts();
    for(const id of ['studioHome','studioPractice']){
      const root=document.getElementById(id);if(!root)continue;
      root.innerHTML='<h2>Practice Studio</h2><p>Choose what you need today. Short sessions, real sentences.</p>'+
        '<div class="studio-row"><span class="studio-symbol">'+icons.review+'</span><div><h3>Smart revision</h3><p class="studio-count">'+(due?due+' words due now':'No words due. Learn something new.')+'</p></div><button class="btn" type="button" data-studio="review">'+(due?'Review':'Start')+'</button></div>'+
        '<div class="studio-row"><span class="studio-symbol">'+icons.build+'</span><div><h3>Deeper Practice</h3><p>Build a sentence, then recall it.</p></div><button class="btn ghost" type="button" data-studio="build">Build</button></div>'+
        '<div class="studio-row"><span class="studio-symbol">'+icons.listen+'</span><div><h3>Listening Lab</h3><p>Hear, understand, reveal the sentence.</p></div><button class="btn ghost" type="button" data-studio="listen">Listen</button></div>'+
        (repeats?'<p class="sub studio-count">'+repeats+' sentence activities ready to repeat.</p>':'');
    }
  }
  let session=null;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normal=s=>String(s).normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('de');
  function choose(mode){
    const s=getState(),now=Date.now(),reviews=reviewMap();
    function tier(x){const r=reviews[x.id],due=r?.[mode+'Due'];if((s.generalWeak?.[x.id]||0)>0&&(!due||due<=now))return 0;if(due&&due<=now)return 1;if((s.generalSaved||[]).includes(x.id)&&(!due||due<=now))return 2;if(!due)return 3;return 4;}
    return [...pool].sort((a,b)=>tier(a)-tier(b)||dueFor(a,mode)-dueFor(b,mode)||a.rank-b.rank||a.id.localeCompare(b.id)).slice(0,3);
  }
  function shuffle(tokens){
    const a=tokens.map((text,i)=>({text,i}));
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    if(a.length>1&&a.every((x,i)=>x.i===i))a.push(a.shift());
    return a;
  }
  function current(){return session?.items[session.index];}
  function start(mode){
    if(mode==='review'){window.startGeneralPractice(counts().due?'due':'quickRevision');return;}
    if(!['build','listen'].includes(mode))return;
    if(window.speechSynthesis)window.speechSynthesis.cancel();
    session={mode,items:choose(mode),index:0,stage:'start',picked:[],draft:'',rating:false,order:[],completed:0};
    beginItem();
    window.vwNav('review',null,true);
    render();
  }
  function beginItem(){const x=current();session.stage='start';session.picked=[];session.draft='';session.rating=false;session.order=x?shuffle(x.de.trim().split(/\s+/)):[];}
  const root=()=>document.getElementById('reviewContent');
  const action=(id,label,primary=false,disabled=false)=>'<button type="button" class="btn '+(primary?'':'ghost')+'" data-studio-action="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
  function stageText(x){
    if(session.mode==='listen'){
      if(session.stage==='start')return '<h2>Listen before you read</h2><p class="task-prompt">Play the sentence at normal speed. What did you understand?</p><div class="actions">'+action('normal','Play sentence',true)+action('slow','Play slowly')+'</div><p id="studioAudioStatus" class="sub" role="status">Audio uses your device’s German voice.</p><label for="studioGist">Your understanding (optional)</label><textarea id="studioGist" placeholder="Write the idea in your own words.">'+esc(session.draft)+'</textarea><div class="actions">'+action('reveal','Reveal sentence',true)+'</div>';
      return '<h2>Compare what you heard</h2><div class="model"><div class="phrase" lang="de">'+esc(x.de)+'</div><p>'+esc(x.en)+'</p></div>'+(session.draft?'<div class="model"><strong>Your note</strong><p>'+esc(session.draft)+'</p></div>':'')+'<p class="sub">Compare the main idea, replay at normal speed, then say it aloud. This is self-assessed, not pronunciation grading.</p><div class="actions">'+action('normal','Play again')+action('slow','Slow replay')+'</div>'+ratingButtons();
    }
    const selected=session.picked.map(i=>session.order.find(t=>t.i===i));
    if(session.stage==='start')return '<h2>Build the German sentence</h2><p class="task-prompt">'+esc(x.en)+'</p><div class="studio-build-area" aria-label="Your sentence" aria-live="polite">'+(selected.length?selected.map(t=>'<button class="studio-token" type="button" data-studio-remove="'+t.i+'" aria-label="Remove '+esc(t.text)+'">'+esc(t.text)+'</button>').join(''):'<span class="sub">Tap words below to build your sentence.</span>')+'</div><div class="studio-token-bank" aria-label="Available words">'+session.order.map(t=>'<button class="studio-token" type="button" data-studio-token="'+t.i+'" '+(session.picked.includes(t.i)?'disabled':'')+'>'+esc(t.text)+'</button>').join('')+'</div><div class="actions">'+action('clear','Clear')+action('check','Check sentence',true,selected.length!==session.order.length)+action('skip','Show model')+'</div>';
    if(session.stage==='checked')return '<h2>'+(session.match?'That matches the model':'Compare your word order')+'</h2><div class="model"><div class="phrase" lang="de">'+esc(x.de)+'</div><p>'+esc(x.en)+'</p></div><p class="sub">Other natural German sentences may also express this meaning. Now try recalling this model without the tiles.</p><div class="actions">'+action('recall','Recall from memory',true)+action('normal','Hear model')+'</div>';
    if(session.stage==='recall')return '<h2>Recall without clues</h2><p class="task-prompt">'+esc(x.en)+'</p><label for="studioRecall">Type the German sentence</label><textarea id="studioRecall" lang="de" placeholder="Type your sentence here.">'+esc(session.draft)+'</textarea><div class="actions">'+action('recall-check','Compare answer',true)+'</div>';
    return '<h2>'+(normal(session.draft)===normal(x.de)?'You recalled the model':'Compare with the model')+'</h2><div class="model"><div class="phrase" lang="de">'+esc(x.de)+'</div><p>'+esc(x.en)+'</p></div>'+(session.draft?'<div class="model"><strong>Your answer</strong><p lang="de">'+esc(session.draft)+'</p></div>':'')+'<p class="sub">Self-assess whether you can use this sentence. The exact model is a reference, not the only valid translation.</p>'+ratingButtons();
  }
  function ratingButtons(){return '<div class="actions">'+action('again','Review again')+action('got','Got it',true)+'</div>'}
  function rate(got){
    if(session.rating||!current())return;session.rating=true;
    const record=reviewMap()[current().id]||{listenCount:0,buildCount:0,listenDue:0,buildDue:0};
    const mode=session.mode;record[mode+'Count']=Math.min(1000000,(Number(record[mode+'Count'])||0)+1);record[mode+'Due']=Date.now()+(got?Math.min(7,record[mode+'Count'])*86400000:10*60000);
    reviewMap()[current().id]=record;window.save();session.completed++;
    session.index++;beginItem();renderPanels();render();
  }
  function render(){
    const x=current(),name=session.mode==='listen'?'Listening Lab':'Deeper Practice';
    const progress=document.getElementById('reviewProgress');
    if(!x){progress.textContent='Complete';root().innerHTML='<div class="card studio-task"><h2>Session complete</h2><p>You practiced '+session.completed+' sentences. Your review schedule has been saved on this device.</p><div class="actions">'+action('home','Back to Home',true)+action('repeat','Another session')+'</div></div>';return;}
    progress.textContent=(session.index+1)+' / '+session.items.length;
    root().innerHTML='<div class="card studio-task"><div class="studio-step"><strong>'+name+'</strong><span>Sentence '+(session.index+1)+' of '+session.items.length+'</span></div><div class="progress"><i style="width:'+Math.round((session.index+1)*100/session.items.length)+'%"></i></div>'+stageText(x)+'</div>';
  }
  function speak(slow){const status=document.getElementById('studioAudioStatus');if(!('speechSynthesis' in window)||typeof window.SpeechSynthesisUtterance!=='function'){if(status)status.textContent='Speech audio is unavailable on this device. Reveal the sentence to continue.';return;}try{window.speak(current().de,slow);if(status)status.textContent=slow?'Playing at 0.7× speed.':'Playing at normal speed.';}catch(_){if(status)status.textContent='Audio could not play. You can still reveal and read the sentence.';}}
  document.addEventListener('input',e=>{if(session&&['studioGist','studioRecall'].includes(e.target.id))session.draft=e.target.value.slice(0,1200);});
  document.addEventListener('click',e=>{
    const launch=e.target.closest('[data-studio]');if(launch){start(launch.dataset.studio);return;}
    if(!session)return;
    const token=e.target.closest('[data-studio-token]'),remove=e.target.closest('[data-studio-remove]');
    if(token&&session.stage==='start'){const id=Number(token.dataset.studioToken);if(!session.picked.includes(id)&&session.order.some(t=>t.i===id)){session.picked.push(id);render()}return;}
    if(remove&&session.stage==='start'){session.picked=session.picked.filter(i=>i!==Number(remove.dataset.studioRemove));render();return;}
    const b=e.target.closest('[data-studio-action]');if(!b)return;
    switch(b.dataset.studioAction){
      case 'normal':speak(false);break;case 'slow':speak(true);break;
      case 'clear':session.picked=[];render();break;
      case 'check':if(session.picked.length!==session.order.length)return;session.match=normal(session.picked.map(i=>session.order.find(t=>t.i===i).text).join(' '))===normal(current().de);session.stage='checked';render();break;
      case 'skip':session.match=false;session.stage='checked';render();break;
      case 'recall':session.draft='';session.stage='recall';render();document.getElementById('studioRecall')?.focus();break;
      case 'recall-check':session.stage='rated';render();break;
      case 'reveal':session.stage='revealed';render();break;
      case 'again':rate(false);break;case 'got':rate(true);break;
      case 'home':window.brandHome();renderPanels();break;
      case 'repeat':start(session.mode);break;
    }
  });
  const oldRender=window.renderHome;
  window.renderHome=function(){oldRender.apply(this,arguments);renderPanels();};
  window.addEventListener('popstate',()=>queueMicrotask(renderPanels));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderPanels()});
  renderPanels();
})();
