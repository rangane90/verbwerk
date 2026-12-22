/* Presentation-only enhancements. Existing navigation, practice and learner storage
   remain the source of truth. No new learning-state keys or external requests. */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const header = d.querySelector('.top');
  const nav = d.querySelector('.tabs');
  nav.id = 'workspaceNav';
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  nav.querySelectorAll('button[data-page]').forEach(button => {
    const name=button.textContent.trim();
    button.setAttribute('aria-label',name);
    button.title=name;
    const label=[...button.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
    if(label){const span=d.createElement('span');span.className='nav-label';span.textContent=label.textContent.trim();label.replaceWith(span);}
  });
  const search = d.createElement('button');
  search.type = 'button';
  search.className = 'mac-control workspace-search';
  search.innerHTML = icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>') + '<span>Search vocabulary</span><kbd></kbd>';
  search.querySelector('kbd').textContent = /Mac|iPhone|iPad/i.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
  search.setAttribute('aria-label','Search vocabulary');
  search.setAttribute('aria-keyshortcuts','Meta+K Control+K');
  search.title='Search German or English words';
  function openSearch(){
    window.openLibrary('general');
    const input=d.getElementById('generalLibrarySearch');
    if(input){
      const focus=()=>{input.focus({preventScroll:true});input.select();input.scrollIntoView({block:'center',behavior:'instant'});};
      focus();
      // Existing navigation schedules heading focus; defer again to retain search focus.
      requestAnimationFrame(focus);
    }
  }
  search.addEventListener('click',openSearch);
  const topEnd=d.createElement('div');topEnd.className='top-end';
  topEnd.append(search,d.getElementById('themeToggle'));
  header.append(topEnd);
  // Move the existing nav element: a single set of routes and handlers.
  const desktop=matchMedia('(min-width: 900px)');
  const navAnchor=d.createComment('mobile navigation anchor');
  nav.parentNode.insertBefore(navAnchor,nav);
  const center=d.createElement('div');center.className='toolbar-center';
  const focus=d.createElement('div');focus.className='toolbar-focus';focus.hidden=true;
  const caption=d.createElement('span');caption.className='focus-caption';
  const meter=d.createElement('div');meter.className='focus-meter';
  const track=d.createElement('span');track.className='focus-track';
  const fill=d.createElement('span');fill.className='focus-fill';track.append(fill);
  const count=d.createElement('span');count.className='focus-count';
  meter.append(track,count);focus.append(caption,meter);
  header.insertBefore(center,topEnd);center.append(focus);
  function placeNav(){
    if(desktop.matches)center.prepend(nav);
    else navAnchor.after(nav);
  }
  desktop.addEventListener?.('change',placeNav);placeNav();

  // Nested-screen chrome reads the existing route and counters. No learner or
  // navigation-state mutation. Keep the existing back action and browser history.
  const back=d.getElementById('backButton');
  back.innerHTML=icon('<path d="m15 6-6 6 6 6"/>')+'<span></span>';
  const labels={home:'Home',practiceHome:'Practice',library:'Library',progressPage:'Progress',articlePage:'Article training',practiceSetup:'Practice setup',lesson:'Lesson',review:'Practice drill'};
  const visited=new Map();
  const topLevel=new Set(['home','practiceHome','library','progressPage']);
  function syncToolbar(){
    const visible=d.querySelector('main:not(.hidden)');
    if(!visible)return;
    const id=visible.id;
    const detail=id==='library'&&!d.getElementById('verbDetailPanel').classList.contains('hidden');
    const nested=detail||!topLevel.has(id);
    const route=history.state?.vwApp?history.state:null;
    const index=Number.isInteger(route?.vwIndex)?route.vwIndex:0;
    const prev=visited.get(index-1);
    const currentLabel=detail?'Word details':labels[id]||'Practice';
    let parent=prev?.label||(detail?'Library':'Home');
    if(parent==='Word details'&&detail)parent='Previous word';
    visited.set(index,{label:currentLabel,id});
    root.classList.toggle('focus-mode',nested);
    back.classList.toggle('hidden',!nested);
    back.querySelector('span').textContent=parent;
    back.querySelector('span').dataset.shortLabel=({ 'Article training':'Articles','Practice setup':'Setup','Previous word':'Word','Word details':'Word' })[parent]||parent;
    back.setAttribute('aria-label','Back to '+parent);
    back.title='Back to '+parent;
    focus.hidden=!nested;
    // Show an actual count only when the current drill supplies one.
    const raw=id==='lesson'?d.getElementById('sessionStep').textContent:id==='review'?d.getElementById('reviewProgress').textContent:'';
    const match=raw.match(/(\d+)\s*\/\s*(\d+)/);
    const valid=nested&&match&&Number(match[2])>0;
    root.classList.toggle('toolbar-has-progress',!!valid);
    meter.hidden=!valid;
    caption.textContent=valid?(id==='lesson'?'Lesson':(d.querySelector('#review .studio-step strong')?.textContent || (parent==='Article training'?'Article lesson':'Practice'))):currentLabel;
    if(valid){
      const step=Math.min(Number(match[1]),Number(match[2])),total=Number(match[2]);
      count.textContent=step+' / '+total;
      fill.style.width=(100*step/total)+'%';
      meter.setAttribute('role','progressbar');meter.setAttribute('aria-label',caption.textContent+' progress');
      meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(total));meter.setAttribute('aria-valuenow',String(step));
    }else{
      meter.removeAttribute('role');meter.removeAttribute('aria-valuenow');
      if(raw.trim()==='Complete')caption.textContent='Practice complete';
    }
  }
  const routeObserver=new MutationObserver(syncToolbar);
  d.querySelectorAll('main, #verbDetailPanel').forEach(el=>routeObserver.observe(el,{attributes:true,attributeFilter:['class']}));
  for(const id of ['sessionStep','reviewProgress'])routeObserver.observe(d.getElementById(id),{childList:true,characterData:true,subtree:true});
  window.addEventListener('popstate',()=>queueMicrotask(syncToolbar));
  syncToolbar();
  d.addEventListener('keydown', e => {
    if((e.metaKey||e.ctrlKey)&&!e.altKey&&e.key.toLowerCase()==='k'&&!d.querySelector('dialog[open]')){
      e.preventDefault();openSearch();
    }
  });
  // A new daily lesson card should start at its heading, not the previous
  // card's scroll position. This affects presentation only, never progression.
  d.querySelector('#lesson > .actions').addEventListener('click',event=>{
    if(event.target.closest('button'))requestAnimationFrame(()=>{
      if(!d.getElementById('lesson').classList.contains('hidden'))window.scrollTo({top:0,behavior:'instant'});
    });
  });
  // Empty-library recovery invokes the same existing search/filter renderer.
  const list=d.getElementById('generalLibraryList');
  function addRecovery(){
    const empty=list.querySelector(':scope > .empty');
    if(!empty||empty.querySelector('.clear-library'))return;
    const message=d.createElement('p');message.textContent='Try a different word or reset your filters.';
    const clear=d.createElement('button');clear.type='button';clear.className='btn secondary clear-library';clear.textContent='Clear search and filters';
    clear.onclick=()=>{
      const input=d.getElementById('generalLibrarySearch');
      input.value='';
      for(const id of ['generalWordType','generalCollectionFilter']){
        const select=d.getElementById(id);select.selectedIndex=0;
      }
      window.renderGeneralLibrary(true);input.focus();
    };
    empty.append(message,clear);
  }
  new MutationObserver(addRecovery).observe(list,{childList:true});
  addRecovery();
  // Only follow system changes if the owner has not explicitly chosen a theme.
  const media=matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener?.('change',e=>{
    try{if(!localStorage.getItem('verbwerk_theme_v1'))window.applyAppTheme(e.matches?'dark':'light',false)}catch(_){}
  });
})();
