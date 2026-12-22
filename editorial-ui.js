/* Editorial presentation only. All data, learner state, renderer functions,
   event handlers, routes and IDs are retained. Apply to newly rendered UI nodes. */
(() => {
  'use strict';
  const d=document;
  const sheets=['todayList','generalLibraryList','frequencyList','pilotList','libraryList','articleLibrary','history'];
  sheets.forEach(id=>d.getElementById(id)?.classList.add('sheet-list'));
  // Keep the existing verb sheet and the two secondary sections in separate
  // columns; the secondary column owns its own vertical rhythm.
  const groups=d.querySelector('.practice-groups');
  const secondary=[...groups.querySelectorAll(':scope > .practice-group')];
  if(secondary.length){const side=d.createElement('div');side.className='practice-side';groups.append(side);side.append(...secondary);}
  const grammar=d.querySelector('#grammarPanel');
  const grammarRows=[...grammar.querySelectorAll(':scope > .grammar-card')];
  if(grammarRows.length){
    const sheet=d.createElement('div');sheet.className='sheet-list grammar-sheet';
    grammar.insertBefore(sheet,grammarRows[0]);sheet.append(...grammarRows);
  }
  const motionIcon={
    '↻':'<path d="M4 10a8 8 0 1 1 2.2 7.6M4 4v6h6"/>',
    '◉':'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    '◷':'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    '✎':'<path d="m14 5 5 5M4 19l4-1 11-11-3-3L5 15z"/>',
    '▧':'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8m-8 4h8"/>',
    '🔊':'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>',
    '☆':'<path d="m12 3 2.7 5.6 6.3.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.5l6.3-.9z"/>',
    '★':'<path d="m12 3 2.7 5.6 6.3.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.5l6.3-.9z" fill="currentColor"/>',
    '←':'<path d="m14 6-6 6 6 6"/>',
    '→':'<path d="m10 6 6 6-6 6"/>',
    '✓':'<path d="m5 12 4 4L19 6"/>',
    '▶':'<path d="m9 5 11 7-11 7z" fill="currentColor"/>'
  };
  function svg(path){
    const el=d.createElementNS('http://www.w3.org/2000/svg','svg');
    el.setAttribute('viewBox','0 0 24 24');el.setAttribute('fill','none');
    el.setAttribute('stroke','currentColor');el.setAttribute('stroke-width','1.75');
    el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');
    el.setAttribute('aria-hidden','true');el.classList.add('ui-icon');el.innerHTML=path;
    return el;
  }
  // Old glyphs are preserved in an invisible span, so existing code reading the
  // full text is unaffected. Actual visible icons use one SVG stroke system.
  const glyphRE=/^(\s*)(🔊|↻|◉|◷|✎|▧|☆|★|←|✓|▶)(\s*)/u;
  const suffixRE=/(\s*)(→)(\s*)$/u;
  function replaceGlyph(node,match,atEnd=false){
    const text=node.data, glyph=match[2];
    const hidden=d.createElement('span');hidden.hidden=true;hidden.setAttribute('aria-hidden','true');hidden.textContent=match[0];
    const pict=svg(motionIcon[glyph]);pict.classList.add(atEnd?'icon-trailing':'icon-leading');
    const rest=d.createTextNode(atEnd?text.slice(0,match.index):text.slice(match[0].length));
    node.replaceWith(...(atEnd?[rest,hidden,pict]:[hidden,pict,rest]));
  }
  function iconsIn(el){
    if(el.querySelector(':scope > .ui-icon'))return;
    const nodes=[...el.childNodes].filter(n=>n.nodeType===3&&n.data.trim());
    if(!nodes.length)return;
    const first=nodes[0],last=nodes[nodes.length-1],prefix=first.data.match(glyphRE);
    if(prefix){replaceGlyph(first,prefix);return}
    const suffix=last.data.match(suffixRE);
    if(suffix)replaceGlyph(last,suffix,true);
    else if(el.dataset.studioAction==='normal')el.prepend(svg(motionIcon['▶']));
  }
  const copy=new Map([
    ['Small steps. Real German. Make a little progress today.','Daily German practice.'],
    ['Choose what you need today. Short sessions, real sentences.','Choose a practice mode.'],
    ['No words due. Learn something new.','No reviews due.'],
    ['Build a sentence, then recall it.','Build and recall sentences.'],
    ['Hear, understand, reveal the sentence.','Listen, then reveal.'],
    ['Build recall, grammar and confidence.','Meaning and grammar.'],
    ['Start with common words','Common words'],
    ['Practise everyday German first or browse 5,000 words ranked by frequency in subtitles.','Study 5,000 frequently used words.'],
    ['Find German words, meanings and examples','Search words, meanings and examples.'],
    ['Choose a short session','Choose a session.'],
    ['Fast recall with explanations.','Recall with explanations.'],
    ['Combine verb meaning and article recall in one session.','Review verbs and articles together.'],
    ['Learn noun gender and plural forms.','Noun gender and plurals.'],
    ['Tap a word for details','Select a word.'],
    ['Play the sentence at normal speed. What did you understand?','Play the sentence. What did you understand?'],
    ['Write the idea in your own words.','Your notes'],
    ['Tap words below to build your sentence.','Select words to build your sentence.'],
    ['Try a different word or reset your filters.','Try another word or clear filters.']
  ]);
  // Only process exact, app-owned presentation strings. Never change words,
  // user input, translations, correctness prompts or review scheduling.
  function copyIn(el){
    if(el.childElementCount)return;
    const text=el.textContent.trim();
    if(copy.has(text))el.textContent=copy.get(text);
    else if(el.id==='dayLabel'&&/^YOUR DAILY PRACTICE · DAY \d+$/.test(text))el.textContent=text.replace('YOUR DAILY PRACTICE · DAY ','Daily practice · Day ');
    else if(el.id==='lessonDesc'&&/^\d+ new verbs from the full vocabulary set, with a short cumulative review\.$/.test(text))el.textContent='New verbs and cumulative review.';
  }
  const selectors='button:not(.word-card-open), .word-link>span[aria-hidden="true"]';
  const copySelectors='#dayLabel,.hero p,#lessonDesc,#commonWordsTitle,.frequency-intro p,.studio-panel>p,.studio-row p,.practice-groups .meaning,.practice-groups .mode-card small,.section-head .sub,.task-prompt,.studio-build-area .sub,.empty p';
  function groupArticleControls(row){
    if(!row||!row.matches('#articleLibrary .word-card'))return;
    const direct=[...row.querySelectorAll(':scope > button.btn')];
    if(!direct.length)return;
    const actions=row.querySelector(':scope > .actions')||d.createElement('div');
    actions.classList.add('actions');
    if(!actions.parentElement)row.append(actions);
    actions.append(...direct);
  }
  function decorate(root){
    groupArticleControls(root.closest?.('#articleLibrary .word-card'));
    for(const row of root.querySelectorAll?.('#articleLibrary .word-card')||[])groupArticleControls(row);

    if(root.matches?.(selectors))iconsIn(root);
    for(const node of root.querySelectorAll?.(selectors)||[])iconsIn(node);
    if(root.matches?.(copySelectors))copyIn(root);
    for(const node of root.querySelectorAll?.(copySelectors)||[])copyIn(node);
    const gist=root.querySelector?.('#studioGist')||(root.id==='studioGist'?root:null);
    if(gist?.placeholder==='Write the idea in your own words.')gist.placeholder='Your notes';
  }
  decorate(d);
  const pending=new Set();let scheduled=false;
  const observer=new MutationObserver(records=>{
    for(const r of records){
      const target=r.target.nodeType===1?r.target:r.target.parentElement;
      if(target?.matches(selectors)||target?.matches(copySelectors))pending.add(target);
      for(const node of r.addedNodes)if(node.nodeType===1)pending.add(node);
    }
    if(!scheduled&&pending.size){scheduled=true;queueMicrotask(()=>{
      scheduled=false;const work=[...pending];pending.clear();
      for(const node of work)if(node.isConnected)decorate(node);
    })}
  });
  d.querySelectorAll('main').forEach(root=>observer.observe(root,{childList:true,subtree:true,characterData:true}));
})();
