(() => {
  'use strict';
  const lanes = [...document.querySelectorAll('.show-row')];
  const control = document.getElementById('rail-play');
  if (!lanes.length || !control) return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let allowed = !motion.matches;
  function paintControl() {
    control.setAttribute('aria-pressed', String(allowed));
    control.textContent = allowed ? '暂停横向滚动' : '播放横向滚动';
  }
  control.addEventListener('click', () => {
    allowed = !allowed;
    paintControl();
  });
  motion.addEventListener('change', event => {
    allowed = !event.matches;
    paintControl();
  });
  paintControl();

  const rows = lanes.map((lane, index) => {
    const original = [...lane.children];
    function copies() {
      return original.map(node => {
        const clone = node.cloneNode(true);
        clone.tabIndex = -1;
        clone.setAttribute('aria-hidden', 'true');
        clone.addEventListener('mousedown', event => event.preventDefault());
        clone.addEventListener('click', () => {
          const button = original.find(item => item.dataset.load === clone.dataset.load);
          button?.click();
        });
        return clone;
      });
    }
    const before = copies(), after = copies();
    lane.prepend(...before);
    lane.append(...after);
    lane.tabIndex = 0;
    lane.setAttribute('role', 'group');
    const state = {lane, cycle: 0, precise: 0, painted: -1, aim: index % 2 ? -1 : 1, over: false, focused: false, gesture: null, idle: 0, suppress: 0};

    function place(position) {
      lane.scrollLeft = position;
      state.painted = lane.scrollLeft;
    }
    function measure() {
      const width = original[0].offsetLeft - before[0].offsetLeft;
      if (width < 1) return;
      const ratio = state.cycle ? (lane.scrollLeft % state.cycle) / state.cycle : 0;
      state.cycle = width;
      state.precise = width * (1 + ratio);
      place(state.precise);
    }
    state.place = place;
    lane.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') state.over = true; });
    lane.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') state.over = false; });
    lane.addEventListener('focusin', () => { state.focused = true; });
    lane.addEventListener('focusout', event => { if (!lane.contains(event.relatedTarget)) state.focused = false; });
    lane.addEventListener('wheel', event => {
      if (event.deltaX || event.shiftKey) state.idle = performance.now() + 760;
    }, {passive:true});
    lane.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      state.gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, scroll:lane.scrollLeft, mouse:event.pointerType === 'mouse', dragging:false};
      state.idle = performance.now() + 350;
      state.suppress = 0;
    });
    lane.addEventListener('pointermove', event => {
      const g = state.gesture;
      if (!g || g.id !== event.pointerId) return;
      const dx = event.clientX - g.x, dy = event.clientY - g.y;
      if (!g.dragging && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        g.dragging = true;
        if (g.mouse) {
          lane.classList.add('is-dragging');
          lane.setPointerCapture(event.pointerId);
        }
      }
      if (g.dragging && g.mouse) {
        if (event.cancelable) event.preventDefault();
        lane.scrollLeft = g.scroll - dx;
      }
    });
    function end(event) {
      const g = state.gesture;
      if (!g || g.id !== event.pointerId) return;
      if (g.dragging) state.suppress = performance.now() + 400;
      state.idle = performance.now() + (g.mouse ? 500 : 1150);
      state.gesture = null;
      lane.classList.remove('is-dragging');
    }
    window.addEventListener('pointerup', end, {passive:true});
    window.addEventListener('pointercancel', end, {passive:true});
    lane.addEventListener('lostpointercapture', end, {passive:true});
    lane.addEventListener('click', event => {
      if (event.detail > 0 && performance.now() < state.suppress) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);
    lane.addEventListener('dragstart', event => event.preventDefault());
    lane.addEventListener('scroll', () => {
      if (Math.abs(lane.scrollLeft - state.painted) > 1) {
        state.precise = lane.scrollLeft;
        state.idle = performance.now() + 260;
      }
    }, {passive:true});
    measure();
    if (typeof ResizeObserver === 'function') new ResizeObserver(measure).observe(lane);
    else window.addEventListener('resize', measure);
    return state;
  });

  let prior = 0;
  function frame(time) {
    const seconds = prior ? Math.min((time - prior) / 1000, 0.05) : 0;
    prior = time;
    for (const s of rows) {
      if (!allowed || document.hidden || s.over || s.focused || s.gesture || time < s.idle || !s.cycle) continue;
      // Keep a fractional position for smooth movement on browsers that round scrollLeft.
      if (Math.abs(s.lane.scrollLeft - s.painted) > 1) s.precise = s.lane.scrollLeft;
      s.precise += s.aim * 29 * seconds;
      if (s.precise >= s.cycle * 2 || s.precise < s.cycle) {
        s.precise = s.cycle + (((s.precise % s.cycle) + s.cycle) % s.cycle);
      }
      s.place(s.precise);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
