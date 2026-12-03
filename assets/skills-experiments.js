(() => {
  const studio = document.querySelector('.skills-motion-studio');
  if (!studio) return;
  const tabs = [...studio.querySelectorAll('[role=tab]')];
  const panels = [...studio.querySelectorAll('[role=tabpanel]')];
  const status = studio.querySelector('.motion-status');
  const palettePicker = studio.querySelector('.motion-palettes');
  const paletteChoices = [...studio.querySelectorAll('.palette-choice')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = panels[0];
  let frame = 0;
  let generation = 0;
  const played = new Set();
  studio.classList.add('motion-enhanced');
  const finish = panel => panel.querySelectorAll('[data-counter]').forEach(node => { node.textContent = node.dataset.counter; });
  const play = () => {
    const panel = active;
    const token = ++generation;
    cancelAnimationFrame(frame);
    played.add(panel);
    if (reduced.matches) {
      panel.classList.add('is-playing');
      finish(panel);
      status.textContent = 'Показан спокойный вариант';
      return;
    }
    panel.classList.remove('is-playing');
    const counters = [...panel.querySelectorAll('[data-counter]')];
    counters.forEach(node => { node.textContent = '0'; });
    void panel.offsetWidth;
    status.textContent = `${panel.dataset.motionName} — анимация`;
    let started;
    frame = requestAnimationFrame(now => {
      if (token !== generation) return;
      panel.classList.add('is-playing');
      started = now;
      const tick = time => {
        if (token !== generation) return;
        let complete = time - started >= 1800;
        for (const node of counters) {
          const progress = Math.min(1, Math.max(0, (time - started - Number(node.dataset.delay || 0)) / 1350));
          node.textContent = String(Math.round(Number(node.dataset.counter) * (1 - (1 - progress) ** 3)));
        }
        if (!complete) frame = requestAnimationFrame(tick);
        else { finish(panel); status.textContent = 'Наведи на элементы или повтори анимацию'; }
      };
      tick(now);
    });
  };
  const select = tab => {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
    active = panels.find(panel => !panel.hidden);
    palettePicker.hidden = active.id === 'demo-cards';
    play();
  };
  tabs.forEach((tab, index) => {
    tab.tabIndex = index ? -1 : 0;
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (!step && event.key !== 'Home' && event.key !== 'End') return;
      event.preventDefault();
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(index + step + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
  paletteChoices.forEach(choice => choice.addEventListener('click', () => {
    studio.dataset.palette = choice.dataset.palette;
    paletteChoices.forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
    play();
  }));
  studio.querySelector('.motion-replay').addEventListener('click', play);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !played.has(active)) play();
    }, {threshold:.18, rootMargin:'-80px 0px 0px'}).observe(studio);
  } else play();
  reduced.addEventListener('change', () => { if (reduced.matches) { generation++; cancelAnimationFrame(frame); panels.forEach(finish); } });
})();
