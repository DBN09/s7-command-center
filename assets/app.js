/* Browser-local UI only. No telemetry, network requests or publication. */
(() => {
  'use strict';
  const ui = window.S7_UI || {search_empty:'Digite para buscar nas páginas em português.', search_none:'Nenhuma página encontrada. Tente outro termo.', search_count:'página(s) encontrada(s)'};
  document.querySelectorAll('[data-language]').forEach(link => link.addEventListener('click', () => { try { localStorage.setItem('s7-docs-language', link.dataset.language); } catch (_) {} }));
  const $ = (s) => document.querySelector(s);
  document.querySelectorAll('[data-copy-address]').forEach(button => button.addEventListener('click', async () => {
    const address = document.getElementById(button.dataset.copyAddress);
    const status = document.getElementById(button.getAttribute('aria-describedby'));
    const value = address.textContent;
    button.disabled = true;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(value); copied = true; }
    } catch (_) { /* Continue with the offline fallback when clipboard access is denied. */ }
    if (!copied) {
      const field = document.createElement('textarea');
      field.value = value; field.readOnly = true; field.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(field);
      try { field.select(); copied = document.execCommand('copy'); } catch (_) {}
      finally { field.remove(); button.focus(); }
    }
    status.textContent = copied ? ui.copied : ui.copy_failed;
    if (!copied) {
      const selection = window.getSelection(), range = document.createRange();
      range.selectNodeContents(address); selection.removeAllRanges(); selection.addRange(range); address.focus();
    }
    button.disabled = false;
  }));
  const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const toggleMenu = (open) => { document.body.classList.toggle('nav-open', open); $('.mobile-menu').setAttribute('aria-expanded', String(open)); };
  $('.mobile-menu').addEventListener('click', () => toggleMenu(!document.body.classList.contains('nav-open')));
  $('.nav-shade').addEventListener('click', () => toggleMenu(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });
  $('.theme-toggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('s7-docs-theme', next); } catch (_) { /* Private browsing/file URL can deny storage. */ }
  });
  const dialog = $('.search-dialog'), input = $('#search-input'), results = $('.search-results'), meta = $('.search-meta');
  const escape = (s) => s.replace(/[&<>"']/g, (v) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
  const clean = (s) => { const el = document.createElement('textarea'); el.innerHTML = s; return el.value.replace(/\s+/g, ' ').trim(); };
  function search() {
    const query = normalize(input.value.trim()), terms = query.split(/\s+/).filter(Boolean);
    if (!terms.length) { meta.textContent = ui.search_empty; results.replaceChildren(); return; }
    const found = (window.S7_SEARCH || []).map((p) => {
      const title = normalize(p.title), body = normalize(clean(p.text));
      if (!terms.every(t => title.includes(t) || body.includes(t))) return null;
      const heading = p.headings.find(h => terms.every(t => normalize(h.title).includes(t)));
      return {p, score:terms.reduce((n,t) => n+(title.includes(t)?10:1),0)+(heading?5:0), heading};
    }).filter(Boolean).sort((a,b) => b.score-a.score).slice(0, 12);
    meta.textContent = found.length ? `${found.length} ${ui.search_count}` : ui.search_none;
    results.innerHTML = found.map(({p,heading}) => {
      const body=clean(p.text), norm=normalize(body), at=norm.indexOf(terms[0]), start=Math.max(0,at-48);
      const excerpt=(start?'… ':'')+body.slice(start,start+165)+(body.length>start+165?'…':'');
      const href=p.url+(heading?'#'+heading.id:'');
      return `<a href="${escape(href)}"><small>${escape(p.group)}</small><strong>${escape(p.title)}</strong><p>${escape(excerpt)}</p></a>`;
    }).join('');
  }
  function openSearch() { toggleMenu(false); dialog.showModal(); search(); input.focus(); }
  $('.search-trigger').addEventListener('click',openSearch);
  $('.close-search').addEventListener('click',() => dialog.close());
  dialog.addEventListener('click',(e)=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  input.addEventListener('input',search);
  input.addEventListener('keydown',(e)=>{if(e.key==='ArrowDown'){const a=results.querySelector('a');if(a){e.preventDefault();a.focus();}}if(e.key==='Enter'){const a=results.querySelector('a');if(a)a.click();}});
  results.addEventListener('keydown',(e)=>{const links=[...results.querySelectorAll('a')],i=links.indexOf(document.activeElement);if(e.key==='ArrowDown'&&i<links.length-1){e.preventDefault();links[i+1].focus();}else if(e.key==='ArrowUp'){e.preventDefault();if(i>0)links[i-1].focus();else input.focus();}});
  document.addEventListener('keydown',(e)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dialog.open)dialog.close();else openSearch();}});
  const observer = new IntersectionObserver((entries)=>{for(const entry of entries){if(entry.isIntersecting){document.querySelectorAll('.toc a').forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));}}},{rootMargin:'-90px 0px -60% 0px'});
  document.querySelectorAll('.article-body h2[id]').forEach(h=>observer.observe(h));
})();
