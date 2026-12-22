(() => {
  const slider = document.querySelector('#academy-slider');
  if (!slider) return;
  const slides = [...slider.querySelectorAll('[data-slide]')];
  const dots = [...slider.querySelectorAll('[data-goto]')];
  const controls = slider.querySelector('.slider-controls');
  const pause = slider.querySelector('.slider-pause');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, playing = !motion.matches, hovered = false, focused = false, timer;
  function render(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    dots.forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }
  function refresh() {
    clearInterval(timer);
    if (playing && !hovered && !focused && !document.hidden) {
      timer = setInterval(() => render(index + 1), 2000);
    }
    pause.textContent = playing ? 'Ⅱ' : '▶';
    const ur = document.documentElement.lang === 'ur';
    const label = playing ? (ur ? 'سلائیڈ شو روکیں' : 'Pause slideshow') : (ur ? 'سلائیڈ شو چلائیں' : 'Play slideshow');
    pause.setAttribute('aria-label', label);
    pause.title = label;
    slider.setAttribute('aria-live', playing && !hovered && !focused ? 'off' : 'polite');
  }
  slider.querySelectorAll('[data-step]').forEach(btn => btn.addEventListener('click', () => {
    render(index + Number(btn.dataset.step)); refresh();
  }));
  dots.forEach(btn => btn.addEventListener('click', () => { render(Number(btn.dataset.goto)); refresh(); }));
  pause.addEventListener('click', () => { playing = !playing; refresh(); });
  slider.addEventListener('mouseenter', () => { hovered = true; refresh(); });
  slider.addEventListener('mouseleave', () => { hovered = false; refresh(); });
  slider.addEventListener('focusin', () => { focused = true; refresh(); });
  slider.addEventListener('focusout', event => { if (!slider.contains(event.relatedTarget)) { focused = false; refresh(); } });
  document.addEventListener('visibilitychange', refresh);
  const onMotion = event => { if (event.matches) playing = false; refresh(); };
  if (motion.addEventListener) motion.addEventListener('change', onMotion);
  else if (motion.addListener) motion.addListener(onMotion);
  function localize() {
    const ur = document.documentElement.lang === 'ur';
    slider.setAttribute('aria-label', ur ? 'اکیڈمی کی اہم معلومات' : 'Academy highlights');
    slider.querySelector('[data-step="-1"]').setAttribute('aria-label', ur ? 'پچھلی سلائیڈ' : 'Previous slide');
    slider.querySelector('[data-step="1"]').setAttribute('aria-label', ur ? 'اگلی سلائیڈ' : 'Next slide');
    dots.forEach((dot, i) => dot.setAttribute('aria-label', (ur ? 'سلائیڈ ' : 'Slide ') + (i+1)));
    slides.forEach((slide, i) => slide.setAttribute('aria-label', ur ? '۳ میں سے ' + (i+1) : (i+1) + ' of 3'));
    refresh();
  }
  document.querySelector('#language').addEventListener('click', localize);
  controls.hidden = false;
  render(0);
  localize();
})();

