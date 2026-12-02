(() => {
  'use strict';
  const body = document.body;
  const isChinese = document.documentElement.lang.startsWith('zh');
  const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><use href="' + body.dataset.assets + '/icons.svg#' + name + '"></use></svg>';
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;top:0;left:-100vw';
      const previous = document.activeElement;
      body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      previous?.focus({preventScroll: true});
      if (!copied) throw new Error('Clipboard unavailable');
    }
  }
  function addCopyButton(host, label, symbol, getText, className) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = icon(symbol);
    let reset;
    button.addEventListener('click', async () => {
      try {
        await copyText(getText());
        button.innerHTML = icon('check');
        button.setAttribute('aria-label', body.dataset.copied);
        clearTimeout(reset);
        reset = setTimeout(() => {
          button.innerHTML = icon(symbol);
          button.setAttribute('aria-label', label);
        }, 1500);
      } catch {
        button.title = isChinese ? '请手动选择并复制' : 'Select the text to copy it';
      }
    });
    host.append(button);
  }
  document.querySelectorAll('pre').forEach(pre => {
    let box = pre.closest('.code-block');
    if (!box) {
      box = document.createElement('div');
      box.className = 'code-block';
      pre.before(box);
      box.append(pre);
    }
    addCopyButton(box, body.dataset.copy, 'copy', () => pre.textContent, 'icon-btn copy-btn');
  });
  document.querySelectorAll('.prose table').forEach(table => {
    const frame = document.createElement('div');
    frame.className = 'table-scroll';
    table.before(frame);
    frame.append(table);
  });
  const headings = [...document.querySelectorAll('.prose h2[id], .prose h3[id]')];
  headings.forEach(h => {
    const link = new URL(location.href);
    link.hash = h.id;
    addCopyButton(h, (isChinese ? '复制章节链接 · ' : 'Copy section link · ') + h.textContent, 'link', () => link.href, 'heading-link');
  });
  document.querySelectorAll('[data-language]').forEach(link => {
    if (location.hash) link.hash = location.hash;
    window.addEventListener('hashchange', () => { link.hash = location.hash; });
  });
  const menuButton = document.querySelector('.home-menu');
  if (menuButton) {
    const nav = document.querySelector('#home-nav');
    const setMenu = open => {
      nav.classList.toggle('open', open);
      menuButton.setAttribute('aria-expanded', String(open));
    };
    menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', () => setMenu(false));
    window.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false); });
    const film = document.querySelector('#film video');
    const cover = document.querySelector('.film-cover');
    const startFilm = () => { cover.hidden = true; film.focus({preventScroll: true}); film.play().catch(() => {}); };
    cover.hidden = false;
    cover.addEventListener('click', startFilm);
    film.addEventListener('play', () => { cover.hidden = true; });
    document.querySelector('[data-play-film]').addEventListener('click', startFilm);
    const player = document.querySelector('#hardware-video');
    const choices = [...document.querySelectorAll('[data-demo]')];
    choices.forEach(clip => clip.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      choices.forEach(item => item.removeAttribute('aria-current'));
      clip.setAttribute('aria-current', 'true');
      const title = clip.querySelector('b').textContent;
      document.querySelector('[data-robot-label]').textContent = title;
      player.setAttribute('aria-label', title);
      player.poster = clip.dataset.poster;
      player.src = clip.href;
      player.play().catch(() => {});
    }));
  }
  document.addEventListener('play', event => {
    if (event.target.tagName === 'VIDEO') document.querySelectorAll('video').forEach(v => {
      if (v !== event.target && !v.paused) v.pause();
    });
  }, true);

  const reader = document.querySelector('#reader');
  if (!reader) return;
  const sidebar = document.querySelector('.sidebar');
  const nav = sidebar.querySelector('.page-nav');
  const mobile = matchMedia('(max-width: 767px)');
  const toggle = document.querySelector('#menu-toggle');
  const restore = document.querySelector('.restore');
  const dismiss = document.querySelector('#dismiss-menu');
  const reading = document.querySelector('.reading');
  const mobileBar = document.querySelector('.mobile-bar');
  const compact = document.querySelector('.compact-toc');
  function revealCurrentPage() {
    const active = nav.querySelector('[aria-current]');
    if (!active || !nav.clientHeight) return;
    const dy = active.getBoundingClientRect().bottom - nav.getBoundingClientRect().bottom;
    if (dy > 0) nav.scrollTop += dy + 20;
  }
  function drawer(open) {
    reader.classList.toggle('drawer-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    dismiss.hidden = !open;
    reading.inert = mobileBar.inert = open;
    body.style.overflow = open ? 'hidden' : '';
    if (open) {
      sidebar.querySelector('[data-sidebar-toggle]').focus();
      revealCurrentPage();
    }
  }
  toggle.addEventListener('click', () => drawer(true));
  const closeDrawer = () => { drawer(false); toggle.focus(); };
  dismiss.addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-sidebar-toggle]').forEach(button => button.addEventListener('click', () => {
    if (mobile.matches) return closeDrawer();
    const collapsed = reader.classList.toggle('collapsed');
    restore.hidden = !collapsed;
    sidebar.inert = collapsed;
    (collapsed ? restore : sidebar.querySelector('[data-sidebar-toggle]')).focus();
    if (!collapsed) revealCurrentPage();
  }));
  mobile.addEventListener('change', () => {
    drawer(false); sidebar.inert = false;
    reader.classList.remove('collapsed'); restore.hidden = true;
    revealCurrentPage();
  });
  revealCurrentPage();
  compact.addEventListener('click', event => { if (event.target.closest('a')) compact.open = false; });
  const tocLinks = [...document.querySelectorAll('.toc nav a')];
  let scheduled = false;
  function trackHeading() {
    scheduled = false;
    let current = '';
    for (const h of headings) {
      if (h.getBoundingClientRect().top > 120) break;
      current = h.id;
    }
    tocLinks.forEach(link => {
      if (decodeURIComponent(link.hash.slice(1)) === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(trackHeading); }
  }, {passive: true});
  trackHeading();

  const dialog = document.querySelector('#doc-search');
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.search-results');
  const modifier = document.querySelector('[data-modifier]');
  modifier.textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
  let request;
  let records;
  function resultLink(url, title, sub) {
    const link = document.createElement('a');
    link.href = url;
    const name = document.createElement('b');
    name.textContent = title;
    link.append(name);
    if (sub) { const more = document.createElement('small'); more.textContent = sub; link.append(more); }
    return link;
  }
  function message(text) {
    const p = document.createElement('p');
    p.textContent = text;
    results.replaceChildren(p);
  }
  function renderSearch() {
    if (!records) return;
    const terms = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) {
      results.replaceChildren(...records.filter(row => !row.heading).slice(0, 8).map(row => resultLink(row.url, row.title, row.summary)));
      return;
    }
    const ranked = [];
    for (const row of records) {
      const title = row.title.toLocaleLowerCase();
      const heading = (row.heading || '').toLocaleLowerCase();
      const text = (row.text || row.summary || '').toLocaleLowerCase();
      let score = 0;
      for (const term of terms) {
        if (title === term && !row.heading) score += 20;
        else if (heading.includes(term)) score += 9;
        else if (title.includes(term)) score += row.heading ? 4 : 8;
        else if (text.includes(term)) score += 2;
        else { score = 0; break; }
      }
      if (score) ranked.push({row, score});
    }
    ranked.sort((a, b) => b.score - a.score);
    if (!ranked.length) return message(dialog.dataset.empty);
    results.replaceChildren(...ranked.slice(0, 18).map(({row}) => resultLink(row.url, row.heading || row.title, row.heading ? row.title : row.summary)));
  }
  async function openSearch() {
    if (dialog.open) return;
    if (reader.classList.contains('drawer-open')) drawer(false);
    dialog.showModal();
    input.value = '';
    input.focus();
    if (records) return renderSearch();
    message(dialog.dataset.loading);
    try {
      request ||= fetch(dialog.dataset.index).then(response => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      });
      records = await request;
      renderSearch();
    } catch {
      request = null;
      results.replaceChildren(resultLink(dialog.dataset.guide, dialog.dataset.error));
    }
  }
  document.querySelectorAll('[data-search]').forEach(button => button.addEventListener('click', openSearch));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('.search-results a')) dialog.close();
  });
  input.addEventListener('input', renderSearch);
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close(); else openSearch();
      return;
    }
    if (dialog.open) {
      if (event.key === 'Escape') { event.preventDefault(); dialog.close(); return; }
      const links = [...results.querySelectorAll('a')];
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const i = links.indexOf(document.activeElement);
        const next = event.key === 'ArrowDown' ? i + 1 : i - 1;
        if (next < 0 || !links.length) input.focus(); else links[Math.min(next, links.length - 1)].focus();
      } else if (event.key === 'Enter' && document.activeElement === input && links[0]) {
        event.preventDefault(); links[0].click();
      }
      return;
    }
    if (reader.classList.contains('drawer-open')) {
      if (event.key === 'Escape') return closeDrawer();
      if (event.key === 'Tab') {
        const nodes = [...sidebar.querySelectorAll('a,button')];
        if (event.shiftKey && document.activeElement === nodes[0]) { event.preventDefault(); nodes.at(-1).focus(); }
        if (!event.shiftKey && document.activeElement === nodes.at(-1)) { event.preventDefault(); nodes[0].focus(); }
      }
    } else if (event.key === 'Escape' && compact.open) compact.open = false;
  });
})();
