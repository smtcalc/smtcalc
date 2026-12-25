// Shared site controls. The original tool scripts keep their own global scope.
(() => {
  const root = document.documentElement;
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem('smtcalc.' + key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem('smtcalc.' + key, JSON.stringify(value)); } catch {}
  };
  let saved = new Set(read('saved', []));
  let dark = read('dark', false);
  root.classList.toggle('dark', dark);
  document.addEventListener('DOMContentLoaded', () => {
    const get = id => document.getElementById(id);
    const page = document.body.dataset.page;
    const nav = document.querySelector('#site-header nav');
    const icon = (btn, key) => get(btn).querySelector('use').setAttribute('href', '#i-' + key);
    const theme = () => {
      root.classList.toggle('dark', dark);
      icon('theme', dark ? 'sun' : 'moon');
      get('theme').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    theme();
    get('theme').onclick = () => { dark = !dark; write('dark', dark); theme(); };
    const menu = open => {
      nav.classList.toggle('open', open);
      get('menu').setAttribute('aria-expanded', open);
      icon('menu', open ? 'x' : 'menu');
    };
    get('menu').onclick = () => menu(!nav.classList.contains('open'));
    document.addEventListener('click', e => { if (!e.target.closest('#menu')) menu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
    if (page === 'philosophy') nav.lastElementChild.setAttribute('aria-current','page');
    get('contact-link').onclick = event => {
      event.preventDefault();
      const link = event.currentTarget;
      link.textContent = ['contact','smtcalc.com'].join('@');
      link.href = 'mailto:' + link.textContent;
      link.onclick = null;
    };
    if (location.protocol === 'file:') {
      for (const a of document.querySelectorAll('a[href]')) {
        const u = new URL(a.href);
        if (u.protocol === 'file:' && u.pathname.endsWith('/')) {
          u.pathname += 'index.html';
          a.href = u.href;
        }
      }
    }
    const buttons = [...document.querySelectorAll('.card .save, #keep')].map(btn => ({
      btn, key:page || btn.closest('.card').dataset.key,
      name:(page ? document.querySelector('h1') : btn.closest('.card').querySelector('h3')).textContent.trim()
    }));
    const refresh = () => {
      get('saveCount').textContent = saved.size || '';
      for (const {btn,key,name} of buttons) {
        const on = saved.has(key);
        btn.setAttribute('aria-pressed', on);
        btn.title = on ? 'Remove from saved tools' : 'Save tool';
        btn.setAttribute('aria-label', btn.title + ' — ' + name);
      }
      document.dispatchEvent(new Event('smt-saved'));
    };
    for (const {btn,key} of buttons) {
      btn.onclick = () => {
        if (saved.has(key)) saved.delete(key);
        else saved.add(key);
        write('saved',[...saved]);
        refresh();
      };
    }
    refresh();
    const sync = () => {
      dark = read('dark',dark); theme();
      saved = new Set(read('saved',[...saved])); refresh();
    };
    window.addEventListener('storage',sync);
    window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
    if (!page) return;
    for (const label of document.querySelectorAll('.field label:not([for]),.print-bar label:not([for])')) {
      const field = label.parentElement.querySelector('input[id],select[id]');
      if (field) label.htmlFor = field.id;
    }
    if (page !== 'paste-volume-calculator') return;
    const result = get('results-content'), mobile = get('paste-mobile');
    const display = () => {
      const empty = result.style.display === 'none';
      mobile.hidden = empty;
      get('paste-print').disabled = empty;
      if (empty) return;
      const deposit = get('r-vdep').textContent;
      result.querySelector('.paste-total strong').textContent = deposit;
      mobile.querySelector('strong').textContent = deposit;
      result.classList.toggle('round-pad', get('btn-circle').classList.contains('active'));
    };
    const observer = new MutationObserver(display);
    observer.observe(result, {attributes:true,attributeFilter:['style']});
    observer.observe(get('r-vdep'), {childList:true});
    display();
    get('paste-reset').onclick = () => {
      for(const field of document.querySelectorAll('.paste-input input')) field.value = field.defaultValue;
      get('mcv').value = '0.50';
      get('btn-rect').click();
      for(const k of ['scale-slider','te-slider']) get(k).dispatchEvent(new Event('input'));
      get('length').focus();
    };
    get('paste-print').onclick = () => document.querySelector('.print-bar .print-btn').click();
    mobile.onclick = () => get('results-panel').scrollIntoView({block:'start'});
  });
})();
