(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('#experience details.experience').forEach(card => {
    const summary = card.querySelector('summary');
    const panel = card.querySelector('.experience-panel');
    let animation;
    let expanded = card.open;
    summary.addEventListener('click', event => {
      event.preventDefault();
      expanded = !expanded;
      const from = card.open ? panel.getBoundingClientRect().height : 0;
      animation?.cancel();
      if (reducedMotion.matches || !panel.animate) {
        animation = undefined;
        card.open = expanded;
        panel.inert = !expanded;
        summary.removeAttribute('aria-expanded');
        return;
      }
      card.open = true;
      panel.inert = !expanded;
      summary.setAttribute('aria-expanded', String(expanded));
      animation = panel.animate([
        { height: `${from}px`, opacity: from ? 1 : 0 },
        { height: `${expanded ? panel.scrollHeight : 0}px`, opacity: expanded ? 1 : 0 }
      ], { duration: 380, easing: 'cubic-bezier(.2,.65,.3,1)' });
      const current = animation;
      current.onfinish = () => {
        if (animation !== current) return;
        card.open = expanded;
        summary.removeAttribute('aria-expanded');
        animation = undefined;
      };
    });
  });
})();
