(() => {
  'use strict';
  const cards = document.querySelectorAll('.fan .cover');
  const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  for (const card of cards) {
    let frame = 0, box = null;
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      box = null;
      card.style.removeProperty('--mail-rx');
      card.style.removeProperty('--mail-ry');
      card.classList.remove('mail-hover');
    };
    card.addEventListener('pointerenter', e => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      box = card.getBoundingClientRect();
      card.classList.add('mail-hover');
    });
    card.addEventListener('pointermove', e => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      if (!box) return;
      if (frame) cancelAnimationFrame(frame);
      const px = Math.max(-1, Math.min(1, (e.clientX - box.left) / box.width * 2 - 1));
      const py = Math.max(-1, Math.min(1, (e.clientY - box.top) / box.height * 2 - 1));
      frame = requestAnimationFrame(() => {
        frame = 0;
        card.style.setProperty('--mail-rx', (-py * 4).toFixed(2) + 'deg');
        card.style.setProperty('--mail-ry', (px * 5).toFixed(2) + 'deg');
      });
    }, {passive:true});
    card.addEventListener('pointerleave', reset);
    card.addEventListener('pointercancel', reset);
    window.addEventListener('resize', reset, {passive:true});
    fine.addEventListener?.('change', reset);
  }
})();
