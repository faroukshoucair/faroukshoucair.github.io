// A soft light that follows the cursor. Its colors and size are in global.css.
export function followWithSpotlight() {
  // Only for a real mouse or trackpad, and not for people who prefer less motion.
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  const root = document.documentElement;
  const light = { x: 0, y: 0, on: 0 };
  const target = { x: 0, y: 0, on: 0 };
  let running = false;

  function step() {
    light.x += (target.x - light.x) * 0.14;
    light.y += (target.y - light.y) * 0.14;
    light.on += (target.on - light.on) * 0.08;
    const settled = Math.hypot(target.x - light.x, target.y - light.y) < 0.3 && Math.abs(target.on - light.on) < 0.01;
    if (settled) Object.assign(light, target);
    root.style.setProperty('--spot-x', `${light.x.toFixed(1)}px`);
    root.style.setProperty('--spot-y', `${light.y.toFixed(1)}px`);
    root.style.setProperty('--spot-on', light.on.toFixed(3));
    running = !settled;
    if (running) requestAnimationFrame(step);
  }

  function wake() {
    if (running) return;
    running = true;
    requestAnimationFrame(step);
  }

  addEventListener('pointermove', (event) => {
    // Appear under the cursor instead of sliding in from the corner.
    if (light.on === 0) Object.assign(light, { x: event.clientX, y: event.clientY });
    Object.assign(target, { x: event.clientX, y: event.clientY, on: 1 });
    wake();
  }, { passive: true });
  root.addEventListener('pointerleave', () => {
    target.on = 0;
    wake();
  });
}
