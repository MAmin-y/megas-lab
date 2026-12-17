// Mobile menu, background parallax, reveal-on-scroll and the portfolio "Back" link.
(() => {
  // ----- Mobile menu -----
  const menu = document.getElementById('mobile-menu');
  const openBtn = document.querySelector('.menu-btn');
  if (menu && openBtn) {
    const closeBtn = menu.querySelector('.mobile-menu__close');
    const open = () => {
      menu.hidden = false;
      document.body.classList.add('menu-open');
      openBtn.setAttribute('aria-expanded', 'true');
      closeBtn.focus();
    };
    const close = () => {
      menu.hidden = true;
      document.body.classList.remove('menu-open');
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.focus();
    };
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) close(); });
    matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches && !menu.hidden) close(); });
  }

  // ----- Header: hides when scrolling down past 400px, slides back after scrolling up more than 100px -----
  const header = document.querySelector('.header');
  if (header) {
    let anchor = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (y <= 400) { header.classList.remove('header--hidden'); anchor = y; }
      else if (y > anchor) { if (document.body.classList.contains('menu-open')) return; header.classList.add('header--hidden'); anchor = y; }
      else if (anchor - y > 100) { header.classList.remove('header--hidden'); anchor = y; }
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ----- Background parallax: the image moves at 60% of scroll speed (Wix "BgParallax", speed 0.6) -----
  const layers = [...document.querySelectorAll('.parallax')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  const update = () => {
    queued = false;
    for (const el of layers) {
      const offset = reduceMotion.matches ? 0 : -0.4 * el.getBoundingClientRect().top;
      el.style.setProperty('--py', `${offset.toFixed(1)}px`);
    }
  };
  const schedule = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  if (layers.length) {
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    update();
  }

  // ----- Reveal-in from the left when the element enters the viewport (Team page photo) -----
  // The parent is observed, because Chrome never reports a fully clipped element as intersecting.
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !reduceMotion.matches) {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll(':scope > .reveal').forEach((el) => el.classList.add('is-visible'));
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.15 });
    reveals.forEach((el) => { el.classList.add('is-armed'); io.observe(el.parentElement); });
  }

  // ----- Research page: scale explorer. The scales picture works as a tab list; each tab shows one panel. -----
  document.querySelectorAll('[data-scales]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-active', on);
      }
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(tabs[(next + tabs.length) % tabs.length], true);
      });
    });
    root.classList.add('is-ready');
  });

  // ----- Contact page: copy the email address -----
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    if (!navigator.clipboard) { btn.hidden = true; return; } // needs https or localhost
    const label = btn.textContent;
    let timer;
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Email copied';
        btn.classList.add('is-done');
      } catch {
        btn.textContent = 'Could not copy. Select the address above instead.';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = label; btn.classList.remove('is-done'); }, 2500);
    });
  });

  // ----- "Back" link: go back in history when we came from this site, otherwise follow the link -----
  document.querySelectorAll('[data-back]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (history.length > 1 && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); }
    });
  });
})();
