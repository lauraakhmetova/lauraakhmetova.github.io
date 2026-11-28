(() => {
  const viewer = document.querySelector('.work-viewer');
  const viewerImage = viewer.querySelector('.viewer-image');
  const caption = viewer.querySelector('#viewer-caption');
  let opener;

  document.addEventListener('click', event => {
    const link = event.target.closest('[data-view]');
    if (!link || !viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    const image = link.querySelector('img');
    viewerImage.src = link.href;
    viewerImage.alt = image.alt;
    viewerImage.width = image.width;
    viewerImage.height = image.height;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    viewer.showModal();
  });

  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (opener) opener.focus({ preventScroll: true });
  });

  const nav = document.querySelector('.chapter-links');
  const links = Array.from(nav.querySelectorAll('a'));
  const chapters = links.map(link => document.querySelector(link.hash));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let currentLink;
  let frameRequested = false;

  const updateChapter = () => {
    frameRequested = false;
    const boundary = nav.getBoundingClientRect().height + 75;
    let active;
    for (const [index, chapter] of chapters.entries()) {
      if (chapter.getBoundingClientRect().top > boundary) break;
      active = links[index];
    }
    if (active === currentLink) return;
    if (currentLink) currentLink.removeAttribute('aria-current');
    currentLink = active;
    if (!active) {
      nav.scrollTo({ left: 0, behavior: 'instant' });
      return;
    }
    active.setAttribute('aria-current', 'location');
    if (nav.scrollWidth <= nav.clientWidth) return;
    const position = active.getBoundingClientRect().left - nav.getBoundingClientRect().left;
    if (position < 0 || position + active.offsetWidth > nav.clientWidth) {
      nav.scrollTo({ left: nav.scrollLeft + position - 12, behavior: 'instant' });
    }
  };
  const requestUpdate = () => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(updateChapter);
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateChapter();

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('arrived');
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.chapter-heading').forEach(heading => reveal.observe(heading));
  }
})();
