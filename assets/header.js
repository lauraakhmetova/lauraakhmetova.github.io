(() => {
  const header = document.querySelector('.site-header');
  if (!header || header.closest('.site-chrome')) return;
  const chrome = document.createElement('div');
  chrome.className = 'site-chrome';
  header.before(chrome);
  chrome.append(header);
  if (document.querySelector('.bow-field')) {
    const backdrop = document.createElement('div');
    backdrop.className = 'header-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    chrome.before(backdrop);
  }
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
  const actions = header.querySelector('.header-right');
  header.insertBefore(nav, actions);
  nav.id = 'header-navigation';
  const links = [...nav.querySelectorAll('a')];
  const mobile = matchMedia('(max-width: 760px)');
  const contactLinks = document.createElement('div');
  contactLinks.className = 'nav-contact-links';
  for (const source of [actions.querySelector('.status'), actions.querySelector('.socials')]) {
    if (source) contactLinks.append(source.cloneNode(true));
  }
  nav.append(contactLinks);
  const menu = document.createElement('button');
  menu.className = 'header-menu-toggle';
  menu.type = 'button';
  menu.setAttribute('aria-label', 'Открыть меню');
  menu.setAttribute('aria-controls', nav.id);
  menu.setAttribute('aria-expanded', 'false');
  menu.innerHTML = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 7H17"/><path d="M3 13H17"/></svg>';
  actions.append(menu);
  const setMenu = open => {
    chrome.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };
  menu.addEventListener('click', () => {
    const open = !chrome.classList.contains('menu-open');
    setMenu(open);
    if (open) links[0]?.focus({preventScroll:true});
  });
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', event => { if (!chrome.contains(event.target)) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chrome.classList.contains('menu-open')) {
      setMenu(false);
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  let pending = false;
  let compact = false;
  let lastOffset;
  const syncOffset = () => {
    const box = header.getBoundingClientRect();
    const top = chrome.getBoundingClientRect().top;
    const offset = Math.ceil(box.bottom - top) + 16;
    if (lastOffset !== offset) {
      lastOffset = offset;
      document.documentElement.style.setProperty('--header-offset', `${offset}px`);
    }
  };
  const update = () => {
    pending = false;
    const next = scrollY > 96 ? true : scrollY < 24 ? false : compact;
    if (next !== compact) {
      compact = next;
      chrome.classList.toggle('is-compact', compact);
    }
    syncOffset();
    const boundary = (compact ? 92 : 142) + 80;
    let active;
    for (const link of links) {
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
  if ('ResizeObserver' in window) new ResizeObserver(syncOffset).observe(header);
  header.addEventListener('transitionend', syncOffset);
  requestUpdate();
})();
