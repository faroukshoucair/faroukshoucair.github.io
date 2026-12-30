// Anything with the class "reveal" fades in from below the first time it is scrolled to.
// The motion itself is in global.css. Without JavaScript, everything is simply visible.
export function revealOnScroll(elements: Iterable<HTMLElement>) {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const observer = new IntersectionObserver((entries) => {
    let order = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      const el = target as HTMLElement;
      const passed = boundingClientRect.bottom < 0; // jumped over, for example by a menu link
      if (!isIntersecting && !passed) continue;
      el.classList.remove('waiting');
      if (isIntersecting) {
        el.style.animationDelay = `${order++ * 90}ms`; // things that arrive together follow each other
        el.classList.add('revealed');
      }
      observer.unobserve(el);
    }
  }, { rootMargin: '0px 0px -10% 0px' });

  for (const el of elements) {
    if (el.getBoundingClientRect().top < innerHeight) continue; // already on screen
    el.classList.add('waiting');
    observer.observe(el);
  }
}
