// The menu on phones, and one project at a time on the home page.
document.documentElement.classList.add('js');
document.querySelectorAll('.menu').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.parentElement.classList.toggle('open'))));
document.querySelectorAll('.stage').forEach(stage => {
  const scenes = [...stage.querySelectorAll('[data-item]')], buttons = [...stage.querySelectorAll('[data-show]')];
  const show = id => { scenes.forEach(s => { s.hidden = s.dataset.item !== id; }); buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.show === id)); };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.show)));
  show(buttons[0].dataset.show);
});
document.querySelectorAll('.sub [aria-current]').forEach(a => { a.parentElement.scrollLeft = a.offsetLeft - 40; });
// The funding diagram: moves one step every few seconds while it's on screen, until someone picks a step.
document.querySelectorAll('.machine').forEach(m => {
  const now = m.querySelector('.now'), steps = [...m.querySelectorAll('[data-step]')].filter(b => b !== m); let at = 0, timer = 0, picked = false;
  const show = n => { at = n; m.dataset.at = n; steps.forEach(b => b.setAttribute('aria-pressed', +b.dataset.step === n)); now.innerHTML = steps[n - 1].innerHTML; };
  steps.forEach(b => b.addEventListener('click', () => { picked = true; clearInterval(timer); show(+b.dataset.step); }));
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { m.querySelectorAll('svg').forEach(s => s.pauseAnimations()); show(1); return; }
  show(1);
  new IntersectionObserver(([e]) => { clearInterval(timer); m.querySelectorAll('svg').forEach(s => e.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations()); if (e.isIntersecting && !picked) timer = setInterval(() => show(at % steps.length + 1), 4500); }, { threshold: .3 }).observe(m);
});
