// Project cards lean gently with the mouse.
const MAX_TILT = 3; // degrees at the edge of a card

export function tiltWithMouse(cards: Iterable<HTMLElement>) {
  // Only for a real mouse or trackpad, and not for people who prefer less motion.
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  for (const card of cards) {
    const now = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let running = false;

    const step = () => {
      now.x += (target.x - now.x) * 0.1;
      now.y += (target.y - now.y) * 0.1;
      running = Math.hypot(target.x - now.x, target.y - now.y) > 0.01;
      if (!running) Object.assign(now, target);
      card.style.transform = now.x || now.y ? `perspective(1000px) rotateX(${now.x}deg) rotateY(${now.y}deg)` : '';
      if (running) requestAnimationFrame(step);
    };
    const leanTo = (x: number, y: number) => {
      Object.assign(target, { x, y });
      if (running) return;
      running = true;
      requestAnimationFrame(step);
    };

    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      const across = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) * 2 - 1;
      const down = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)) * 2 - 1;
      const tilt = MAX_TILT * Math.min(1, 600 / box.width); // wide cards lean less, so all look alike
      leanTo(-down * tilt, across * tilt);
    });
    card.addEventListener('pointerleave', () => leanTo(0, 0));
  }
}
