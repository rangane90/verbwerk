(() => {
  const d=document, $=s=>d.querySelector(s);
  const assets={
    home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
    practiceHome:'<circle cx="12" cy="12" r="9"/><path d="M12 7l4 5-4 5-4-5z"/>',
    library:'<path d="M3 5h7v15H3zM14 5h7v15h-7zM6 9h1m10 0h1"/>',
    progressPage:'<path d="M4 20V12h4v8m2 0V7h4v13m2 0V3h4v17"/>'
  };
  d.querySelectorAll('.tabs button').forEach(b=>{b.querySelector('.ico').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+assets[b.dataset.page]+'</svg>'});
  const progress=$('#progressPage');
  // Group metrics separately from backup/history without changing live values.
  const cards=progress.querySelectorAll(':scope > .card');
  if(cards.length>=2){const grid=d.createElement('div');grid.className='progress-metric-grid';progress.insertBefore(grid,cards[0]);grid.append(cards[0],cards[1]);}
  const practice=$('#practiceHome');
  const sections=[...practice.children];
  const groups=d.createElement('div');groups.className='practice-groups';
  const verb=sections[2];verb.classList.add('practice-verbs');
  groups.append(verb);
  for(let i=3;i<7;i+=2){const g=d.createElement('section');g.className='practice-group';g.append(sections[i],sections[i+1]);groups.append(g)}
  practice.append(groups);
  // Progress has its own persistent destination now; avoid a duplicate settings card.
  if(sections[7]&&sections[8]){sections[7].remove();sections[8].remove()}
  // Keep the design selector and top of the selected screen visible on initial fragment navigation.
  window.addEventListener('load',()=>requestAnimationFrame(()=>window.scrollTo(0,0)),{once:true});
  // Group existing detail sections for a true desktop reading layout. No text or
  // study handlers are regenerated; existing nodes are moved intact.
  function groupDetail(root){
    root.querySelectorAll('.card.detail').forEach(card=>{
      if(card.dataset.layoutGrouped||!card.querySelector(':scope > h3'))return;
      card.dataset.layoutGrouped='1';const head=d.createElement('div');head.className='detail-lead';
      const body=d.createElement('div');body.className='detail-sections';
      let group=head;
      for(const child of [...card.children]){
        if(child.tagName==='H3'){group=d.createElement('section');group.className='detail-block';body.append(group)}
        if(child.classList.contains('actions')&&group!==head){group=d.createElement('div');group.className='detail-end';body.append(group)}
        group.append(child);
      }
      card.append(head,body);
    });
  }
  for(const id of ['sessionContent','verbDetailContent']){
    const node=d.getElementById(id);groupDetail(node);
    new MutationObserver(()=>groupDetail(node)).observe(node,{childList:true,subtree:true});
  }
  // Make legacy click-only daily cards keyboard operable.
  function enhanceCards(){d.querySelectorAll('#todayList > .card[onclick]').forEach(c=>{c.setAttribute('role','button');c.tabIndex=0;if(!c.dataset.keyReady){c.dataset.keyReady='1';c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}})}})}
  new MutationObserver(enhanceCards).observe($('#todayList'),{childList:true});enhanceCards();
})();
