(() => {
  const stage = document.querySelector('.about-motion');
  if (!stage) return;
  const control = stage.querySelector('button');
  let visible = false;
  const sync = () => stage.classList.toggle('is-visible', visible && !document.hidden);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, {threshold: .1}).observe(stage);
  } else { visible = true; sync(); }
  document.addEventListener('visibilitychange', sync);
  control.addEventListener('click', () => {
    const paused = stage.classList.toggle('is-paused');
    control.setAttribute('aria-pressed', String(paused));
    control.setAttribute('aria-label', paused ? 'Продолжить движение бантика' : 'Остановить движение бантика');
    control.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
  });
})();
