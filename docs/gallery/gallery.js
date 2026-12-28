(() => {
  const modal = document.createElement('dialog');
  if (!modal.showModal) return; // The cover links still open the original files.
  const control = (id, label, d) => `<button type="button" class="${id}" aria-label="${label}" title="${label}">
    <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></button>`;
  modal.className = 'viewer';
  modal.setAttribute('aria-labelledby','viewer-title');
  modal.innerHTML = `
    <header>
      <h3 id="viewer-title"></h3>
      ${control('zoom','확대','M10 6v8M6 10h8M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0')}
      ${control('close','닫기','M6 6l12 12M18 6 6 18')}
    </header>
    <div class="viewer-stage" tabindex="0" role="group" aria-label="프로젝트 이미지"><img alt=""></div>
    <footer>
      <p aria-live="polite"></p>
      ${control('prev','이전 이미지','M15 5l-7 7 7 7')}
      <output></output>
      ${control('next','다음 이미지','M9 5l7 7-7 7')}
    </footer>`;
  document.body.append(modal);
  const get = selector => modal.querySelector(selector);
  const stage = get('.viewer-stage'), image = get('img'), zoom = get('.zoom');
  let items, current, start;
  function setZoom(enabled, x = .5, y = .5) {
    stage.classList.toggle('zoomed',enabled);
    zoom.title = enabled ? '축소' : '확대';
    zoom.setAttribute('aria-label', zoom.title);
    get('.zoom path').setAttribute('d', (enabled ? '' : 'M10 6v8')+'M6 10h8M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0');
    stage.style.setProperty('--natural',image.naturalWidth+'px');
    stage.scrollLeft = enabled ? stage.scrollWidth*x-stage.clientWidth/2 : 0;
    stage.scrollTop = enabled ? stage.scrollHeight*y-stage.clientHeight/2 : 0;
  }
  function display(index) {
    current = (index+items.length)%items.length;
    setZoom(false);
    const item = items[current];
    image.alt = item.dataset.caption;
    image.src = item.href;
    get('p').textContent = item.dataset.caption;
    get('output').value = (current+1)+' / '+items.length;
    for (const el of modal.querySelectorAll('.next,.prev,output')) el.hidden = items.length === 1;
  }
  document.querySelectorAll('.work-row .cover').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      items = [...link.parentElement.querySelectorAll('a')];
      get('h3').textContent = link.closest('.work-row').querySelector('.work-title').textContent;
      display(0);
      modal.showModal();
      get('.close').focus({preventScroll:true});
    });
  });
  get('.close').onclick = () => modal.close();
  get('.prev').onclick = () => display(current-1);
  get('.next').onclick = () => display(current+1);
  modal.onclick = event => { if (event.target === modal) modal.close(); };
  zoom.onclick = () => setZoom(!stage.classList.contains('zoomed'));
  stage.onclick = event => {
    const rect = image.getBoundingClientRect();
    setZoom(!stage.classList.contains('zoomed'),(event.clientX-rect.left)/rect.width,(event.clientY-rect.top)/rect.height);
  };
  modal.onkeydown = event => {
    if (stage.classList.contains('zoomed') || items.length === 1) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      display(current+(event.key === 'ArrowRight'?1:-1));
    }
  };
  stage.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && !stage.classList.contains('zoomed') ? e.touches[0] : null;
  },{passive:true});
  stage.addEventListener('touchend', e => {
    if (!start || items.length === 1) return;
    const dx = e.changedTouches[0].clientX-start.clientX;
    const dy = e.changedTouches[0].clientY-start.clientY;
    start = null;
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.4) display(current+(dx<0?1:-1));
  },{passive:true});
})();
