(() => {
  const section = document.querySelector('.bow-field');
  const field = section?.querySelector('.bow-field-stage');
  const title = field?.querySelector('.bow-field-title');
  if (!title) return;

  const bows = [...field.querySelectorAll('.field-bow')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const supportsCurtain = window.CSS?.supports('position', 'sticky') && window.CSS?.supports('clip-path', 'inset(0)');
  let cover, anchor;
  let visible = false;
  let pointer = null;
  let frame = 0;
  let layout = [];

  const updateCurtain = () => {
    if (!supportsCurtain) return;
    const viewportHeight = Math.min(window.innerHeight, window.visualViewport?.height ?? Infinity);
    const active = !reduced.matches && section.getBoundingClientRect().height <= viewportHeight;
    if (active && !cover) {
      const header = document.querySelector('.site-header');
      const nav = header?.nextElementSibling;
      const main = nav?.nextElementSibling;
      if (!nav?.matches('.section-nav') || !main?.matches('main') || main.nextElementSibling !== section) return;

      cover = document.createElement('div');
      cover.className = 'bow-field-cover';
      header.before(cover);
      cover.append(header, nav, main);

      const ambient = document.querySelector('.ambient-bows');
      if (ambient) {
        const backdrop = document.createElement('div');
        backdrop.className = 'bow-field-cover-ambient';
        backdrop.append(ambient);
        cover.prepend(backdrop);
      }

      // A normal-flow anchor reaches the end, even when the sticky panel is already in the viewport.
      anchor = document.createElement('div');
      anchor.className = 'bow-field-anchor';
      anchor.id = section.id;
      anchor.tabIndex = -1;
      section.removeAttribute('id');
      section.before(anchor);
    }
    cover?.classList.toggle('is-curtain', active);
  };

  section.addEventListener('focusin', event => {
    if (cover?.classList.contains('is-curtain') && event.target.getBoundingClientRect().top < cover.getBoundingClientRect().bottom) {
      anchor.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const measure = () => {
    const rect = field.getBoundingClientRect();
    const text = title.getBoundingClientRect();
    const { width: w, height: h } = rect;
    const pad = 24;
    const safe = {
      left: text.left - rect.left - pad,
      right: text.right - rect.left + pad,
      top: text.top - rect.top - pad,
      bottom: text.bottom - rect.top + pad
    };
    const sizes = bows.map(el => el.offsetWidth);
    const interactive = fine.matches && !reduced.matches;
    let seed = 7319;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const placed = [];
    layout = bows.map((el, index) => {
      const size = sizes[index];
      el.style.removeProperty('--field-offset');
      if (!size) return null;

      const radius = size * .72 + 4;
      // The ribbon paths fit inside this radius, with room for the hover scale and shift.
      const r = interactive ? Math.max(radius, size * .58 * 1.42 + 10) : radius;
      const candidates = [
        { minX: r, maxX: w - r, minY: r, maxY: Math.min(h - r, safe.top - r) },
        { minX: r, maxX: w - r, minY: Math.max(r, safe.bottom + r), maxY: h - r },
        { minX: r, maxX: Math.min(w - r, safe.left - r), minY: Math.max(r, safe.top + r), maxY: Math.min(h - r, safe.bottom - r) },
        { minX: Math.max(r, safe.right + r), maxX: w - r, minY: Math.max(r, safe.top + r), maxY: Math.min(h - r, safe.bottom - r) }
      ].map(b => ({ ...b, area: Math.max(0, b.maxX - b.minX) * Math.max(0, b.maxY - b.minY) })).filter(b => b.area > 0);
      const area = candidates.reduce((sum, b) => sum + b.area, 0);
      let choice = null;
      for (let attempt = 0; attempt < 160 && area; attempt++) {
        let weight = random() * area;
        const band = candidates.find(candidate => (weight -= candidate.area) <= 0);
        const x = band.minX + random() * (band.maxX - band.minX);
        const y = band.minY + random() * (band.maxY - band.minY);
        if (placed.every(other => Math.hypot(x - other.x, y - other.y) >= radius + other.radius + 7)) {
          choice = { ...band, x, y, radius };
          break;
        }
      }
      el.style.visibility = choice ? '' : 'hidden';
      if (!choice) return null;
      placed.push(choice);
      el.style.left = `${choice.x}px`;
      el.style.top = `${choice.y}px`;
      return { el, ...choice, cx: choice.x, cy: choice.y };
    }).filter(Boolean);
    section.classList.add('is-pattern-ready');
  };

  const tick = () => {
    frame = 0;
    if (!visible || reduced.matches || !fine.matches) return;
    let moving = false;
    layout.forEach(b => {
      let dx = 0;
      let dy = 0;
      if (pointer) {
        const vx = b.x - pointer.x;
        const vy = b.y - pointer.y;
        const distance = Math.hypot(vx, vy);
        if (distance < 110) {
          const push = 45 * (1 - distance / 110);
          dx = distance ? vx / distance * push : push;
          dy = distance ? vy / distance * push : 0;
        }
      }
      const tx = clamp(b.x + dx, b.minX, b.maxX);
      const ty = clamp(b.y + dy, b.minY, b.maxY);
      const nextX = Math.abs(tx - b.cx) > .15 ? b.cx + (tx - b.cx) * .16 : tx;
      const nextY = Math.abs(ty - b.cy) > .15 ? b.cy + (ty - b.cy) * .16 : ty;
      if (nextX !== b.cx || nextY !== b.cy) {
        b.cx = nextX;
        b.cy = nextY;
        b.el.style.setProperty('--field-offset', `translate(${nextX - b.x}px,${nextY - b.y}px)`);
      }
      if (tx !== b.cx || ty !== b.cy) moving = true;
    });
    if (moving) frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!frame && visible && fine.matches && !reduced.matches) frame = requestAnimationFrame(tick);
  };
  field.addEventListener('pointermove', event => {
    if (!fine.matches || reduced.matches || event.pointerType === 'touch') return;
    const rect = field.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    wake();
  }, { passive: true });
  field.addEventListener('pointerleave', () => {
    pointer = null;
    wake();
  }, { passive: true });

  const refresh = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    updateCurtain();
    measure();
  };
  reduced.addEventListener?.('change', refresh);
  fine.addEventListener?.('change', refresh);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(refresh);
    observer.observe(section);
    observer.observe(field);
    observer.observe(title);
  }
  window.addEventListener('resize', refresh, { passive: true });
  window.visualViewport?.addEventListener('resize', updateCurtain, { passive: true });
  window.addEventListener('load', refresh, { once: true });
  document.fonts?.ready.then(refresh);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        pointer = null;
      }
    }).observe(field);
  } else visible = true;
  refresh();
})();
