(() => {
  const viewer = document.querySelector('.cue-viewer');
  if (!viewer || !viewer.showModal) return;
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  let opener;
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-cue-view]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    viewer.showModal();
  });
  viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => opener?.focus({preventScroll:true}));
})();
