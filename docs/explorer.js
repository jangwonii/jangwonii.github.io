(() => {
  const get = selector => document.querySelector(selector);
  const pane = get('#contents');
  const nav = [...document.querySelectorAll('.sidebar nav a')];
  const sections = [...pane.querySelectorAll('section')];
  const search = get('.search input');
  const [back, forward] = document.querySelectorAll('.history button');
  const groups = [
    ['about', '.identity'], ['projects', '.work-row'],
    ['awards', '.award-entry'], ['repository-list', '.repo-list li']
  ].map(([id, selector]) => ({
    id, entries: [...pane.querySelectorAll(selector)].map(el => ({
      el, text: el.textContent.trim().toLowerCase().replace(/\s+/g, ' ')
    }))
  }));
  const current = () => nav.find(link => link.hash === location.hash) || nav[0];
  const root = nav[0];
  const empty = get('.empty');
  const label = link => link === root ? '포트폴리오' : link.textContent;
  let index = 0, last = 0;
  // Keep the window's history controls within this visit to the portfolio.
  const session = Date.now();
  history.replaceState({session, index}, '');

  function render() {
    const link = current();
    const id = link.hash.slice(1);
    const query = search.value.trim().toLowerCase();
    const title = query ? '검색 결과' : label(link);
    const counts = {certifications: 0};
    for (const {id, entries} of groups) {
      counts[id] = 0;
      for (const {el, text} of entries) {
        el.hidden = !text.includes(query);
        if (!el.hidden) counts[id]++;
      }
    }
    for (const section of sections) {
      const homeItem = ['about', 'projects', 'awards'].includes(section.id);
      section.hidden = query ? !counts[section.id] : link === root ? !homeItem : id !== section.id;
    }
    const total = query ? Object.values(counts).reduce((a, b) => a+b, 0)
      : link === root ? counts.projects + counts.awards + counts.about : counts[id];
    pane.dataset.directory = query ? 'search' : id;
    get('.folder-count').textContent = '폴더 ' + counts.projects + '개';
    get('.open-repos').hidden = !!query || id !== 'projects';
    get('.total').textContent = query ? '검색 결과 ' + total + '개' : total + '개 항목';
    empty.hidden = !query || total > 0;
    empty.textContent = empty.hidden ? '' : '검색 결과가 없습니다.';
    get('.path').textContent = title;
    document.title = '이장원 · ' + title;
    for (const entry of nav) {
      if (!query && entry === link) entry.setAttribute('aria-current', 'page');
      else entry.removeAttribute('aria-current');
    }
    back.disabled = !query && index === 0;
    forward.disabled = !!query || index >= last;
    pane.scrollTop = 0;
  }

  function navigate(link) {
    if (link !== current()) {
      last = ++index;
      history.pushState({session, index}, '', link.hash);
    }
    search.value = '';
    render();
    pane.focus({preventScroll: true});
  }
  document.querySelector('.window').addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest('a[href^="#"]');
    const link = anchor && nav.find(item => item.hash === anchor.hash);
    if (!link) return;
    event.preventDefault();
    navigate(link);
  });
  back.onclick = () => {
    if (search.value.trim()) {
      search.value = '';
      render();
    } else history.back();
  };
  forward.onclick = () => history.forward();
  window.addEventListener('popstate', event => {
    if (event.state?.session === session) index = event.state.index;
    else index = last = 0;
    search.value = '';
    document.querySelector('dialog[open]')?.close();
    render();
  });
  search.addEventListener('input', render);
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      search.value = '';
      render();
      search.blur();
    }
  });
  for (const selector of ['.history', '.search', '.status']) get(selector).hidden = false;
  render();
})();
