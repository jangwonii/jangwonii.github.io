(() => {
  const modal = document.createElement('dialog');
  if (!modal.showModal) return;
  modal.id = 'project-viewer';
  modal.className = 'viewer';
  modal.setAttribute('aria-labelledby', 'viewer-title');
  const icon = d => `<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  modal.innerHTML = `
    <header class="viewer-header">
      <div><h2 id="viewer-title"></h2><p class="viewer-context"></p></div>
      <nav class="viewer-index" aria-label="프로젝트 목차"></nav>
      <button class="viewer-close" type="button" aria-label="프로젝트 자세히 보기 닫기" autofocus>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </header>
    <div class="viewer-scroll">
      <div class="viewer-intro" tabindex="-1"></div>
      <figure class="viewer-gallery">
        <figcaption>
          <p class="viewer-caption" aria-live="polite"></p>
          <div class="viewer-controls">
            <div class="viewer-pagination">
              <button class="viewer-prev" type="button" aria-label="이전 화면">${icon('M15 5l-7 7 7 7')}</button>
              <output class="viewer-count"></output>
              <button class="viewer-next" type="button" aria-label="다음 화면">${icon('M9 5l7 7-7 7')}</button>
            </div>
            <button class="viewer-zoom" type="button" aria-label="화면 확대"></button>
          </div>
        </figcaption>
        <div class="viewer-stage">
          <button class="viewer-picture" type="button" aria-label="프로젝트 화면 확대"><img alt="" decoding="async"></button>
          <p class="viewer-error" hidden>화면을 불러오지 못했습니다. <a target="_blank" rel="noopener">원본 이미지 열기</a></p>
        </div>
      </figure>
      <div class="viewer-details" role="region" aria-label="프로젝트 소개와 구현 내용"></div>
    </div>`;
  document.body.append(modal);
  const get = selector => modal.querySelector(selector);
  const stage = get('.viewer-stage'), picture = get('.viewer-picture'), image = get('img');
  const zoom = get('.viewer-zoom'), error = get('.viewer-error');
  const scroll = get('.viewer-scroll'), intro = get('.viewer-intro'), indexBar = get('.viewer-index');
  let sections = [];
  function markSection() {
    const top = scroll.getBoundingClientRect().top;
    const atEnd = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 2;
    let active = 0;
    sections.forEach((section, i) => {
      if (atEnd || section.getBoundingClientRect().top <= top + 44) active = i;
    });
    Array.from(indexBar.children).forEach((button, i) => {
      if (i === active) {
        if (!button.hasAttribute('aria-current')) button.setAttribute('aria-current', 'location');
      } else button.removeAttribute('aria-current');
    });
  }
  function buildIndex() {
    sections = [intro, ...modal.querySelectorAll('.case-part h3')];
    indexBar.replaceChildren(...sections.map((section, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = i ? section.textContent : '소개';
      section.tabIndex = -1;
      section.id = 'viewer-section-' + i;
      button.setAttribute('aria-controls', section.id);
      button.addEventListener('click', () => {
        const offset = section.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
        scroll.scrollTop = i ? scroll.scrollTop + offset - 24 : 0;
        section.focus({preventScroll: true});
      });
      return button;
    }));
  }
  scroll.addEventListener('scroll', markSection);
  let items = [], current = 0, opener, start, suppressClick = false;
  function setZoom(enabled, x = .5, y = .5) {
    const label = enabled ? '화면 축소' : '화면 확대';
    zoom.setAttribute('aria-label', label);
    zoom.title = label;
    zoom.innerHTML = icon('M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M6 10h8' + (enabled ? '' : 'M10 6v8'));
    picture.setAttribute('aria-label', '프로젝트 ' + label);
    stage.classList.toggle('is-zoomed', enabled);
    stage.scrollLeft = enabled ? stage.scrollWidth * x - stage.clientWidth / 2 : 0;
    stage.scrollTop = enabled ? stage.scrollHeight * y - stage.clientHeight / 2 : 0;
  }
  // The app screenshots are strips of four equally spaced 390 × 844 panels.
  function pages(link) {
    const { panels, caption } = link.dataset;
    if (!panels) return [{ href: link.href, caption }];
    const labels = panels.split('|');
    return labels.map((caption, i) => ({
      href: link.href, caption, position: i * 100 / (labels.length - 1)
    }));
  }
  function display(index) {
    current = (index + items.length) % items.length;
    setZoom(false);
    const item = items[current];
    picture.hidden = false;
    error.hidden = true;
    zoom.disabled = false;
    image.alt = item.caption;
    image.style.objectPosition = `${item.position ?? 50}% center`;
    image.src = item.href;
    error.querySelector('a').href = item.href;
    get('.viewer-caption').textContent = image.alt;
    get('.viewer-count').value = `${current + 1} / ${items.length}`;
    get('.viewer-pagination').hidden = items.length < 2;
  }
  const list = document.querySelector('.work-list');
  const rows = [...list.querySelectorAll('.work-row')];
  const tools = document.querySelector('.folder-tools');
  const views = tools.querySelectorAll('[data-view]');
  const sort = tools.querySelector('select');
  function changeView(mode) {
    list.dataset.view = mode;
    for (const button of views) {
      button.setAttribute('aria-pressed', String(button.dataset.view === mode));
    }
  }
  for (const button of views) {
    button.addEventListener('click', () => changeView(button.dataset.view));
  }
  function sortFolders() {
    const name = row => row.querySelector('.work-title').textContent;
    const ordered = sort.value === 'name'
      ? [...rows].sort((a, b) => name(a).localeCompare(name(b), 'ko'))
      : rows;
    list.replaceChildren(...ordered);
  }
  sort.addEventListener('change', sortFolders);
  list.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const folders = [...list.querySelectorAll('.work-row:not([hidden]) summary')];
    const index = folders.indexOf(event.target);
    if (index < 0) return;
    const columns = list.dataset.view === 'grid'
      ? getComputedStyle(list).gridTemplateColumns.split(' ').length : 1;
    const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key];
    if (!offset) return;
    event.preventDefault();
    folders[index + offset]?.focus();
  });
  rows.forEach(row => {
    const summary = row.querySelector('summary');
    const captures = row.querySelector('.captures');
    if (!summary || !captures) return;
    const preview = captures.querySelector('img').cloneNode();
    preview.removeAttribute('width');
    preview.removeAttribute('height');
    summary.querySelector('.folder-paper').append(preview);
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.setAttribute('aria-controls', modal.id);
    summary.addEventListener('click', event => {
      event.preventDefault();
      opener = summary;
      items = [...captures.querySelectorAll('a')].flatMap(pages);
      modal.classList.toggle('phone-gallery', items[0].position !== undefined);
      const overview = row.querySelector('.project-overview').cloneNode(true);
      intro.replaceChildren(...overview.childNodes);
      get('#viewer-title').textContent = row.querySelector('.work-title').textContent;
      const kind = captures.querySelector('.cover-label').textContent.trim().replace(/ · \d+장$/, '');
      get('.viewer-context').textContent = `${row.querySelector('.work-context').textContent} · ${kind}`;
      get('.viewer-details').replaceChildren(...[...row.querySelector('.detail-content').children]
        .filter(child => !child.matches('.captures, .project-overview')).map(child => child.cloneNode(true)));
      buildIndex();
      display(0);
      modal.showModal();
      scroll.scrollTop = 0;
      markSection();
      get('.viewer-close').focus({preventScroll: true});
    });
  });
  sortFolders();
  changeView('grid');
  tools.hidden = false;
  get('.viewer-close').onclick = () => modal.close();
  modal.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus({preventScroll: true});
  });
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  get('.viewer-prev').onclick = () => display(current - 1);
  get('.viewer-next').onclick = () => display(current + 1);
  zoom.onclick = () => setZoom(!stage.classList.contains('is-zoomed'));
  picture.onclick = event => {
    if (suppressClick && event.detail) return;
    const rect = image.getBoundingClientRect();
    const point = event.detail ? [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height] : [];
    setZoom(!stage.classList.contains('is-zoomed'), ...point);
  };
  image.addEventListener('error', () => {
    picture.hidden = true;
    error.hidden = false;
    zoom.disabled = true;
  });
  modal.addEventListener('keydown', event => {
    if (stage.classList.contains('is-zoomed') || items.length < 2 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  stage.addEventListener('pointerdown', () => { suppressClick = false; });
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !stage.classList.contains('is-zoomed') ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchend', event => {
    if (!start || items.length < 2) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      suppressClick = true;
      display(current + (dx < 0 ? 1 : -1));
    }
  }, {passive: true});
})();
