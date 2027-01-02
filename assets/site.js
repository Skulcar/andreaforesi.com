(() => {
  // Scrolling headlines: repeat the words until they fill the screen, then loop one copy.
  const marquees = [...document.querySelectorAll('.marquee .track')];
  const PX_PER_SECOND = 54; // at speed 1, measured on the original

  const fill = track => {
    const run = track.querySelector('.run');
    run.original ??= [...run.children];
    run.replaceChildren(...run.original);
    const unit = run.scrollWidth;
    if (!unit) return;
    const copies = Math.ceil(track.clientWidth / unit) + 1;
    for (let i = 1; i < copies; i++) {
      run.append(...run.original.map(n => {
        const clone = n.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        return clone;
      }));
    }
    const shift = run.scrollWidth / copies;
    run.style.setProperty('--shift', `${shift}px`);
    run.style.setProperty('--duration', `${shift / (PX_PER_SECOND * Number(track.dataset.speed))}s`);
  };

  document.fonts.ready.then(() => marquees.forEach(fill));
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return; // phone toolbars change only the height
    width = innerWidth;
    marquees.forEach(fill);
  });

  // Phones: the header tightens once the page is scrolled.
  const header = document.querySelector('.site-header');
  const shrink = () => header.classList.toggle('shrink', scrollY > 10);
  addEventListener('scroll', shrink, { passive: true });
  shrink();

  // Videos play only while on screen.
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) target.play().catch(() => {});
      else target.pause();
    }
  }, { rootMargin: '200px' });
  document.querySelectorAll('video[data-autoplay]').forEach(v => observer.observe(v));

  // Slideshow: arrows, thumbnails and swipe.
  document.querySelectorAll('.slideshow').forEach(show => {
    const slides = [...show.querySelectorAll('figure')];
    const thumbs = [...show.querySelectorAll('.thumbs button')];
    let current = 0;
    const go = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('on', i === current));
      thumbs.forEach((t, i) => t.toggleAttribute('aria-current', i === current));
    };
    show.querySelector('.prev').addEventListener('click', () => go(current - 1));
    show.querySelector('.next').addEventListener('click', () => go(current + 1));
    thumbs.forEach((t, i) => t.addEventListener('click', () => go(i)));
    let startX = null;
    show.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    show.addEventListener('touchend', e => {
      const moved = e.changedTouches[0].clientX - startX;
      if (Math.abs(moved) > 40) go(current + (moved < 0 ? 1 : -1));
    });
  });

  // Email links are assembled here so bots do not harvest the address.
  document.querySelectorAll('a[data-u]').forEach(a => {
    a.href = 'mai' + 'lto:' + a.dataset.u + String.fromCharCode(64) + a.dataset.d + '?subject=Hello!';
  });

  // Mobile menu.
  const burger = document.querySelector('.burger');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
})();
