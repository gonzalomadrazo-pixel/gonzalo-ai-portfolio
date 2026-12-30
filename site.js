// The menu, on phones and with the keyboard, and the steps of the funding diagram.
document.documentElement.classList.add('js');
document.querySelectorAll('.menu').forEach(b => {
  const nav = b.parentElement, set = open => { nav.classList.toggle('open', open); b.setAttribute('aria-expanded', open); b.textContent = open ? 'Close' : 'Menu'; };
  b.addEventListener('click', () => set(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('.tabs a')) set(false); });
});
// Escape closes the list of companies until the pointer leaves it.
document.querySelectorAll('.has').forEach(h => {
  h.addEventListener('keydown', e => { if (e.key === 'Escape') { h.classList.add('shut'); h.firstElementChild.focus(); } });
  ['pointerleave', 'focusout'].forEach(k => h.addEventListener(k, e => { if (!h.contains(e.relatedTarget)) h.classList.remove('shut'); }));
});
// The funding diagram moves one step every few seconds while it's on screen, until someone picks a step.
document.querySelectorAll('.machine').forEach(m => {
  const now = m.querySelector('.now'), steps = [...m.querySelectorAll('[data-step]')].filter(b => b !== m); let at = 0, timer = 0, picked = false;
  const show = n => { at = n; m.dataset.at = n; steps.forEach(b => b.setAttribute('aria-pressed', +b.dataset.step === n)); now.innerHTML = steps[n - 1].innerHTML; };
  steps.forEach(b => b.addEventListener('click', () => { picked = true; clearInterval(timer); show(+b.dataset.step); }));
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { m.querySelectorAll('svg').forEach(s => s.pauseAnimations()); show(1); return; }
  show(1);
  new IntersectionObserver(([e]) => { clearInterval(timer); m.querySelectorAll('svg').forEach(s => e.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations()); if (e.isIntersecting && !picked) timer = setInterval(() => show(at % steps.length + 1), 4500); }, { threshold: .3 }).observe(m);
});
