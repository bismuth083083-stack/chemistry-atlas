(() => {
  const docEl = document.documentElement;
  const body = document.body;
  if (!body) return;

  // 1. 2px Top Reading Progress Bar (scaleX only)
  const prog = document.createElement('div');
  prog.className = 'ed-progress';
  prog.setAttribute('aria-hidden', 'true');
  body.prepend(prog);

  // 2. Cross-subject switcher pills in topbar
  const topbar = document.querySelector('.topbar');
  const searchBox = document.querySelector('.topbar .search');
  const curHost = location.hostname.toLowerCase();
  const titleText = document.title;
  const curKey =
    curHost.startsWith('organic.') || titleText.includes('有机') ? 'organic' :
    curHost.startsWith('inorganic.') || titleText.includes('无机') ? 'inorganic' :
    curHost.startsWith('physical.') || titleText.includes('物理') ? 'physical' :
    curHost.startsWith('analytical.') || titleText.includes('分析') ? 'analytical' :
    curHost.startsWith('biochem.') || titleText.includes('生物') ? 'biochem' : '';

  const SPACES = [
    { key: 'hub', label: '总览', href: 'https://chemistryatlas.xyz', dot: '#d4a853' },
    { key: 'organic', label: '有机', href: 'https://organic.chemistryatlas.xyz', dot: '#bd7d6a' },
    { key: 'inorganic', label: '无机', href: 'https://inorganic.chemistryatlas.xyz', dot: '#9c93b5' },
    { key: 'physical', label: '物化', href: 'https://physical.chemistryatlas.xyz', dot: '#7fa0b0' },
    { key: 'analytical', label: '分析', href: 'https://analytical.chemistryatlas.xyz', dot: '#7ea394' },
    { key: 'biochem', label: '生化', href: 'https://biochem.chemistryatlas.xyz', dot: '#b38b96' },
    { key: 'quiz', label: 'Quiz', href: 'https://quiz.chemistryatlas.xyz', dot: '#c29b6c' },
  ];

  if (topbar && !topbar.querySelector('.ed-subjects')) {
    const nav = document.createElement('nav');
    nav.className = 'ed-subjects';
    nav.setAttribute('aria-label', '全站学科导航');
    for (const s of SPACES) {
      const a = document.createElement('a');
      a.className = 'ed-subj-pill' + (s.key === curKey ? ' active' : '');
      a.href = s.key === curKey ? 'index.html' : s.href;
      a.innerHTML = `<span class="ed-subj-dot" style="background:${s.dot}"></span><span>${s.label}</span>`;
      nav.appendChild(a);
    }
    if (searchBox) topbar.insertBefore(nav, searchBox);
    else topbar.appendChild(nav);
  }

  // 3. Focus Mode toggle button ([)
  const themeBtn = document.getElementById('theme');
  const focusBtn = document.createElement('button');
  focusBtn.type = 'button';
  focusBtn.className = 'ed-focus-btn';
  focusBtn.textContent = '专注';
  focusBtn.title = '专注阅读模式 (快捷键 [)';
  if (localStorage.getItem('ca-focus-mode') === '1') {
    docEl.classList.add('focus-mode');
    focusBtn.classList.add('active');
  }
  function toggleFocus() {
    const on = docEl.classList.toggle('focus-mode');
    focusBtn.classList.toggle('active', on);
    localStorage.setItem('ca-focus-mode', on ? '1' : '0');
  }
  focusBtn.addEventListener('click', toggleFocus);
  if (topbar) {
    if (themeBtn) topbar.insertBefore(focusBtn, themeBtn);
    else topbar.appendChild(focusBtn);
  }

  // 4. Right Sticky Outline (for lesson/chapter pages with >= 2 sections)
  const sections = [...document.querySelectorAll('main section[id]')].filter(
    s => s.querySelector('h2, h3, .section-kicker')
  );
  const tocLinks = [];
  if (sections.length >= 2) {
    docEl.classList.add('has-ed-toc');
    const rail = document.createElement('aside');
    rail.className = 'ed-toc-rail';
    rail.setAttribute('aria-label', '本节目录');
    const title = document.createElement('p');
    title.className = 'ed-toc-title';
    title.textContent = '本节目录';
    rail.appendChild(title);

    for (const sec of sections) {
      const h = sec.querySelector('h2') || sec.querySelector('h3') || sec.querySelector('.section-kicker');
      const a = document.createElement('a');
      a.className = 'ed-toc-link';
      a.href = '#' + sec.id;
      a.textContent = (h ? h.textContent : sec.id).trim();
      rail.appendChild(a);
      tocLinks.push(a);
    }

    const actions = document.createElement('div');
    actions.className = 'ed-toc-actions';
    actions.innerHTML = `<a href="index.html">← 返回课程目录</a><a href="https://quiz.chemistryatlas.xyz">前往 Quiz Lab ↗</a>`;
    rail.appendChild(actions);
    body.appendChild(rail);
  }

  // 5. Passive scroll listener for progress bar & TOC highlight
  let scrollTick = false;
  function updateScroll() {
    scrollTick = false;
    const maxY = docEl.scrollHeight - window.innerHeight;
    const pct = maxY > 0 ? Math.min(1, Math.max(0, window.scrollY / maxY)) : 0;
    prog.style.transform = `scaleX(${pct.toFixed(4)})`;
    if (tocLinks.length) {
      let activeId = sections[0].id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= 140) activeId = sec.id;
      }
      for (const link of tocLinks) {
        link.classList.toggle('active', link.getAttribute('href') === '#' + activeId);
      }
    }
  }
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      scrollTick = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();

  // 6. Ctrl+K / Cmd+K Command Palette (courses + lazy terms.json)
  let termsCache = null;
  const sidebarItems = [...document.querySelectorAll('.sidebar a[href]')].map(a => ({
    title: a.textContent.replace(/\s+/g, ' ').trim(),
    href: a.getAttribute('href'),
    kind: '讲义'
  }));

  const backdrop = document.createElement('div');
  backdrop.className = 'ed-cmd-backdrop';
  backdrop.innerHTML = `
    <div class="ed-cmd-modal" role="dialog" aria-modal="true" aria-label="快速跳转">
      <div class="ed-cmd-head">
        <span>⌕</span>
        <input id="ed-cmd-input" type="search" placeholder="搜索本课章节、课程目录或双语词条…" autocomplete="off">
        <kbd>ESC</kbd>
      </div>
      <div class="ed-cmd-list" id="ed-cmd-list"></div>
    </div>`;
  body.appendChild(backdrop);

  const cmdInput = backdrop.querySelector('#ed-cmd-input');
  const cmdList = backdrop.querySelector('#ed-cmd-list');
  let curMatches = [];
  let selIdx = 0;

  async function ensureTerms() {
    if (termsCache !== null) return termsCache;
    try {
      const r = await fetch('data/terms.json');
      if (r.ok) {
        const data = await r.json();
        termsCache = Array.isArray(data) ? data.map(t => ({
          title: `${t.zh || t.cn || ''} ${t.en || ''}`.trim(),
          href: `term.html?slug=${encodeURIComponent(t.slug || t.id || '')}`,
          kind: '词条'
        })).filter(x => x.title && !x.href.endsWith('=')) : [];
      } else {
        termsCache = [];
      }
    } catch {
      termsCache = [];
    }
    return termsCache;
  }

  function renderResults(q) {
    const kw = q.trim().toLowerCase();
    const pool = [...sidebarItems, ...(termsCache || [])];
    curMatches = kw
      ? pool.filter(x => x.title.toLowerCase().includes(kw)).slice(0, 24)
      : sidebarItems.slice(0, 14);
    selIdx = 0;
    cmdList.innerHTML = '';
    if (!curMatches.length) {
      cmdList.innerHTML = `<div class="ed-cmd-empty">未找到匹配结果，按 Enter 前往词条库搜索</div>`;
      return;
    }
    curMatches.forEach((item, idx) => {
      const a = document.createElement('a');
      a.className = 'ed-cmd-item' + (idx === 0 ? ' selected' : '');
      a.href = item.href;
      a.innerHTML = `<span>${item.title}</span><small>${item.kind}</small>`;
      a.addEventListener('click', () => closeCmd());
      cmdList.appendChild(a);
    });
  }

  async function openCmd() {
    backdrop.classList.add('open');
    cmdInput.value = '';
    renderResults('');
    cmdInput.focus();
    await ensureTerms();
    if (backdrop.classList.contains('open')) renderResults(cmdInput.value);
  }
  function closeCmd() { backdrop.classList.remove('open'); }

  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeCmd(); });
  cmdInput.addEventListener('input', () => renderResults(cmdInput.value));
  cmdInput.addEventListener('keydown', e => {
    const rows = [...cmdList.querySelectorAll('.ed-cmd-item')];
    if (e.key === 'ArrowDown' && rows.length) {
      e.preventDefault();
      selIdx = (selIdx + 1) % rows.length;
      rows.forEach((r, i) => r.classList.toggle('selected', i === selIdx));
      rows[selIdx].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp' && rows.length) {
      e.preventDefault();
      selIdx = (selIdx - 1 + rows.length) % rows.length;
      rows.forEach((r, i) => r.classList.toggle('selected', i === selIdx));
      rows[selIdx].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (rows[selIdx]) location.href = rows[selIdx].getAttribute('href');
      else if (cmdInput.value.trim()) location.href = 'terms.html?q=' + encodeURIComponent(cmdInput.value.trim());
    }
  });

  document.addEventListener('keydown', e => {
    const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    const editing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      e.stopImmediatePropagation();
      backdrop.classList.contains('open') ? closeCmd() : openCmd();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeCmd();
    } else if (e.key === '[' && !editing) {
      toggleFocus();
    }
  }, true);
})();
