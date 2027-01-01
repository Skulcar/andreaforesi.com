(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Scrolling text
  $$('.Marquee').forEach(m => {
    let items;
    try { items = JSON.parse(m.dataset.marqueeItems); } catch { return; }
    const level = (m.dataset.textStyle || 'heading-1').replace('heading-', 'h');
    const tag = /^h[1-4]$/.test(level) ? level : 'p';
    const group = document.createElement('div');
    group.className = 'af-group';
    const fill = () => items.forEach(i => {
      const el = document.createElement(tag);
      el.textContent = i.text;
      group.appendChild(el);
    });
    fill();
    const track = document.createElement('div');
    track.className = 'af-track';
    track.appendChild(group);
    m.appendChild(track);
    const start = () => {
      let guard = 0;
      while (group.scrollWidth < innerWidth * 1.2 && guard++ < 30) fill();
      track.appendChild(group.cloneNode(true));
      const speed = 120 * (parseFloat(m.dataset.animationSpeed) || 0.5); // px per second
      track.style.animationDuration = group.getBoundingClientRect().width / speed + 's';
      if (m.dataset.animationDirection === 'right') track.style.animationDirection = 'reverse';
    };
    document.fonts.ready.then(start);
  });

  // Header: push the first section below the fixed header, and the mobile menu
  const header = document.querySelector('#header');
  const first = document.querySelector('#sections > section, section.page-section');
  const pad = () => {
    if (header && first) first.style.paddingTop = header.offsetHeight + 'px';
  };
  pad();
  addEventListener('resize', pad);
  addEventListener('load', pad);

  const shrink = () => header && header.classList.toggle('shrink', scrollY > 50);
  addEventListener('scroll', shrink, { passive: true });
  shrink();

  const burgers = $$('.header-burger-btn');
  const setMenu = open => {
    document.body.classList.toggle('header--menu-open', open);
    burgers.forEach(b => {
      b.classList.toggle('burger--active', open);
      b.setAttribute('aria-expanded', open);
    });
  };
  burgers.forEach(b => b.addEventListener('click', () => setMenu(!document.body.classList.contains('header--menu-open'))));
  $$('.header-menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

  // Slideshow with arrows, thumbnails and swipe
  $$('.gallery-slideshow').forEach(g => {
    const slides = $$('.gallery-slideshow-item', g);
    if (!slides.length) return;
    const thumbs = $$('.gallery-slideshow-thumbnail, .gallery-slideshow-thumbnails figure', g.parentElement);
    let n = 0;
    const show = i => {
      n = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('af-on', k === n));
      thumbs.forEach((t, k) => t.toggleAttribute('data-active', k === n));
    };
    $$('[class*="control"] button, button[class*="control"], button[data-test*="arrow"], button[aria-label]', g.parentElement)
      .forEach(b => {
        const label = (b.getAttribute('aria-label') || b.className).toLowerCase();
        if (/prev|previous/.test(label)) b.addEventListener('click', () => show(n - 1));
        else if (/next/.test(label)) b.addEventListener('click', () => show(n + 1));
      });
    thumbs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    let x = null;
    g.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
    g.addEventListener('touchend', e => {
      const d = e.changedTouches[0].clientX - x;
      if (Math.abs(d) > 40) show(n + (d < 0 ? 1 : -1));
    });
    show(0);
  });
})();
