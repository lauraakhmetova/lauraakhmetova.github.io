(() => {
  const header = document.querySelector('.site-header');
  if (!header || header.closest('.site-chrome')) return;
  const chrome = document.createElement('div');
  chrome.className = 'site-chrome';
  header.before(chrome);
  chrome.append(header);
  let nav = chrome.nextElementSibling;
  if (!nav?.matches('.section-nav')) {
    const prefix = location.pathname.includes('/project-details/') ? '../' : '';
    nav = document.createElement('nav');
    nav.className = 'section-nav wrap';
    nav.setAttribute('aria-label', 'Разделы сайта');
    for (const [id,label] of [['projects','Проекты'],['about','Обо мне'],['contact','Контакты']]) {
      const link = document.createElement('a');
      link.href = `${prefix}index.html#${id}`;
      link.textContent = label;
      nav.append(link);
    }
  }
  chrome.append(nav);
  const links = [...nav.querySelectorAll('a')];
  let pending = false;
  let headerHeight;
  const update = () => {
    pending = false;
    chrome.classList.toggle('is-scrolled', window.scrollY > 8);
    const height = chrome.getBoundingClientRect().height;
    if (headerHeight !== height) {
      headerHeight = height;
      document.documentElement.style.setProperty('--header-offset', `${Math.ceil(height) + 16}px`);
    }
    const boundary = height + 120;
    let active;
    for (const link of links) {
      // Resolve again because the closing panel installs a normal-flow anchor.
      const section = document.getElementById(link.hash.slice(1));
      if (section && section.getBoundingClientRect().top <= boundary) active = link;
    }
    for (const link of links) {
      if (link === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  };
  const requestUpdate = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', requestUpdate);
  requestUpdate();
})();
