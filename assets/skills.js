(() => {
  const panel = document.getElementById('skills');
  if (!panel) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const counters = [...panel.querySelectorAll('[data-skill-value]')];
  const finish = () => counters.forEach(node => { node.textContent = node.dataset.skillValue; });
  if (!('IntersectionObserver' in window) || reduced.matches) return;
  let frame = 0;
  let started = false;
  panel.classList.add('skills-animate');
  const play = () => {
    if (started) return;
    started = true;
    if (reduced.matches) { finish(); panel.classList.add('skills-playing'); return; }
    counters.forEach(node => { node.textContent = '0'; });
    panel.classList.add('skills-playing');
    const begin = performance.now();
    const tick = now => {
      for (const node of counters) {
        const progress = Math.min(1, Math.max(0, (now - begin - Number(node.dataset.delay)) / 1350));
        node.textContent = String(Math.round(Number(node.dataset.skillValue) * (1 - (1 - progress) ** 3)));
      }
      if (now - begin < 1800) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    play();
    observer.disconnect();
  }, {threshold:.2, rootMargin:'-80px 0px -20px 0px'});
  observer.observe(panel.querySelector('.skill-ribbons'));
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    cancelAnimationFrame(frame);
    observer.disconnect();
    finish();
    panel.classList.add('skills-playing');
  });
})();
