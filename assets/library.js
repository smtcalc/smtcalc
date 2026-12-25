(() => {
  const get = id => document.getElementById(id);
  const query = get('query'), cards = [...get('cards').children], filters = [...get('filters').children];
  let category = 'all', list = false;
  try { list = localStorage.getItem('smtcalc.view') === 'list'; } catch {}
  function view(){
    get('cards').classList.toggle('list',list);
    get('list').setAttribute('aria-pressed',list);
    get('grid').setAttribute('aria-pressed',!list);
  }
  for(const name of ['grid','list']) get(name).onclick = () => {
    list = name === 'list';
    try {localStorage.setItem('smtcalc.view',name)} catch {}
    view();
  };
  const terms = cards.map(c => [c.innerText,c.dataset.terms,c.dataset.key].join(' ').toLowerCase());
  function render(){
    const saved = location.hash === '#saved';
    get('sectionName').textContent = saved ? 'Saved tools' : 'Tool library';
    for (const k of ['libraryLink','savedLink']) get(k).removeAttribute('aria-current');
    get(saved?'savedLink':'libraryLink').setAttribute('aria-current','page');
    get('erase').hidden = !query.value;
    document.querySelector('kbd').hidden = !!query.value;
    for(const f of filters) f.setAttribute('aria-pressed',f.dataset.cat === category);
    const words = query.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    let count = 0;
    cards.forEach((card,i) => {
      card.hidden = (saved && !card.querySelector('.save[aria-pressed="true"]')) ||
        (category !== 'all' && card.dataset.cat !== category) || !words.every(w => terms[i].includes(w));
      if (!card.hidden) count++;
    });
    get('count').textContent = count;
    get('empty').hidden = count !== 0;
    const noSaved = saved && !get('saveCount').textContent;
    document.querySelector('#empty h3').textContent = noSaved ? 'No saved tools yet' : 'No matches found';
    document.querySelector('#empty p').textContent = noSaved ? 'Use the bookmark on any tool to save it in this browser.' : 'Try a different search or clear the category filter.';
  }
  for (const f of filters) f.onclick = () => {
    category = f.dataset.cat;
    render();
    if (innerWidth <= 1040) f.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  function reset(){
    query.value = '';
    get('filters').scrollLeft = 0;
    category = 'all';
    render();
  }
  function navigate(){
    reset();
    if (['#tools','#library','#saved'].includes(location.hash)) get('library').scrollIntoView();
  }
  get('resetFilters').onclick = () => { reset(); location.hash = 'library'; };
  query.oninput = render;
  get('erase').onclick = () => {query.value = ''; render();query.focus();};
  query.onkeydown = e => {
    if (e.key === 'Enter' && get('count').textContent === '1') document.querySelector('.card:not([hidden]) a').click();
  };
  document.addEventListener('keydown', e => {
    if(e.key === '/' && document.activeElement !== query && !e.ctrlKey && !e.metaKey && !e.altKey){
      e.preventDefault(); query.focus(); query.select();
    }
  });
  document.addEventListener('smt-saved',render);
  window.addEventListener('hashchange',navigate);
  get('savedLink').addEventListener('click', () => { if(location.hash === '#saved') navigate(); });
  view();
  if (location.hash) navigate();
  else render();
})();
