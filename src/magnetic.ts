// Buttons lean toward the pointer as it gets close, like magnets.
const REACH = 80; // how close the pointer has to be, in pixels
const MAX_PULL = 10; // the furthest a button moves, in pixels

export function magnetise(elements: Iterable<HTMLElement>) {
  // Only for a real mouse or trackpad, and not for people who prefer less motion.
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  const buttons = [...elements].map((el) => ({ el, x: 0, y: 0 }));
  let pointer: { x: number; y: number } | null = null;
  let running = false;

  function step() {
    // Measure every button from its resting place, so moving it doesn't change the result.
    const measured = buttons.map((button) => {
      const box = button.el.getBoundingClientRect();
      const left = box.left - button.x;
      const top = box.top - button.y;
      const dx = pointer ? Math.max(left - pointer.x, 0, pointer.x - left - box.width) : Infinity;
      const dy = pointer ? Math.max(top - pointer.y, 0, pointer.y - top - box.height) : Infinity;
      return { button, distance: Math.hypot(dx, dy), centerX: left + box.width / 2, centerY: top + box.height / 2 };
    });
    // Only the nearest button is pulled, so neighbors never collide.
    const nearest = measured.reduce((a, b) => (b.distance < a.distance ? b : a));

    let moving = false;
    for (const { button, distance, centerX, centerY } of measured) {
      let targetX = 0;
      let targetY = 0;
      if (pointer && button === nearest.button && distance < REACH) {
        const x = pointer.x - centerX;
        const y = pointer.y - centerY;
        const length = Math.hypot(x, y) || 1;
        const pull = Math.min(length * 0.35, MAX_PULL) * (1 - distance / REACH);
        targetX = (x / length) * pull;
        targetY = (y / length) * pull;
      }
      button.x += (targetX - button.x) * 0.18;
      button.y += (targetY - button.y) * 0.18;
      if (Math.hypot(targetX - button.x, targetY - button.y) < 0.05) {
        button.x = targetX;
        button.y = targetY;
      } else {
        moving = true;
      }
      button.el.style.translate = button.x || button.y ? `${button.x}px ${button.y}px` : '';
    }
    running = moving;
    if (moving) requestAnimationFrame(step);
  }

  function wake() {
    if (running || buttons.length === 0) return;
    running = true;
    requestAnimationFrame(step);
  }

  addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.clientY };
    wake();
  }, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    wake();
  });
}
