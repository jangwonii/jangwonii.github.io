(() => {
  const modal = document.createElement('dialog');
  if (!modal.showModal) return;
  modal.id = 'project-viewer';
  modal.className = 'viewer';
  modal.setAttribute('aria-labelledby', 'viewer-title');
  modal.innerHTML = `
    <header class="viewer-header">
      <div><p class="viewer-context"></p><h2 id="viewer-title"></h2></div>
      <button class="viewer-close" type="button" aria-label="프로젝트 자세히 보기 닫기" autofocus>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </header>
    <div class="viewer-scroll">
      <figure class="viewer-gallery">
        <div class="viewer-stage">
          <button class="viewer-picture" type="button" aria-label="프로젝트 화면 확대"><img alt="" decoding="async"></button>
          <p class="viewer-error" hidden>화면을 불러오지 못했습니다. <a target="_blank" rel="noopener">원본 이미지 열기</a></p>
        </div>
        <figcaption class="viewer-gallery-footer">
          <p class="viewer-caption" aria-live="polite"></p>
          <div class="viewer-controls" role="group" aria-label="프로젝트 화면 보기">
            <button class="viewer-zoom" type="button" aria-pressed="false">화면 확대</button>
            <div class="viewer-pagination"><button class="viewer-prev" type="button" aria-label="이전 화면">이전</button><output class="viewer-count"></output><button class="viewer-next" type="button" aria-label="다음 화면">다음</button></div>
          </div>
        </figcaption>
      </figure>
      <div class="viewer-details" role="region" aria-label="프로젝트 소개와 구현 내용"></div>
    </div>`;
  document.body.append(modal);
  const get = selector => modal.querySelector(selector);
  const stage = get('.viewer-stage'), picture = get('.viewer-picture'), image = get('img');
  const zoom = get('.viewer-zoom'), error = get('.viewer-error');
  let items = [], current = 0, opener, start, suppressClick = false;
  function setZoom(enabled) {
    stage.style.setProperty('--zoom-width', Math.max(image.naturalWidth, stage.clientWidth * 1.6) + 'px');
    stage.classList.toggle('is-zoomed', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.textContent = enabled ? '전체 화면 맞춤' : '화면 확대';
    picture.setAttribute('aria-label', enabled ? '프로젝트 화면 축소' : '프로젝트 화면 확대');
    stage.scrollLeft = stage.scrollTop = 0;
  }
  function display(index) {
    current = (index + items.length) % items.length;
    setZoom(false);
    const item = items[current];
    picture.hidden = false;
    error.hidden = true;
    zoom.disabled = false;
    image.alt = item.dataset.caption || '프로젝트 화면';
    image.src = item.href;
    error.querySelector('a').href = item.href;
    get('.viewer-caption').textContent = image.alt;
    get('.viewer-count').value = `${current + 1} / ${items.length}`;
    get('.viewer-pagination').hidden = items.length < 2;
  }
  document.querySelectorAll('.work-row').forEach(row => {
    const summary = row.querySelector('summary');
    const captures = row.querySelector('.captures');
    if (!summary || !captures) return;
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.setAttribute('aria-controls', modal.id);
    summary.addEventListener('click', event => {
      event.preventDefault();
      opener = summary;
      items = [...captures.querySelectorAll('a')];
      get('#viewer-title').textContent = row.querySelector('.work-title').textContent;
      const kind = captures.querySelector('.cover-label').textContent.trim().replace(/ · \d+장$/, '');
      get('.viewer-context').textContent = `${row.querySelector('.work-context').textContent} · ${kind}`;
      get('.viewer-details').replaceChildren(...[...row.querySelector('.detail-content').children]
        .filter(child => !child.classList.contains('captures')).map(child => child.cloneNode(true)));
      display(0);
      modal.showModal();
      get('.viewer-scroll').scrollTop = 0;
      get('.viewer-close').focus({preventScroll: true});
    });
  });
  get('.viewer-close').onclick = () => modal.close();
  modal.addEventListener('close', () => opener?.focus({preventScroll: true}));
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
  get('.viewer-prev').onclick = () => display(current - 1);
  get('.viewer-next').onclick = () => display(current + 1);
  zoom.onclick = () => setZoom(!stage.classList.contains('is-zoomed'));
  picture.onclick = () => {
    if (!suppressClick) setZoom(!stage.classList.contains('is-zoomed'));
    suppressClick = false;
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
  stage.addEventListener('touchstart', event => {
    suppressClick = false;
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
