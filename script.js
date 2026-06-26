'use strict';

/* ──────────────────────────────────────────
   AOS INIT
────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  AOS.init({ duration: 850, easing: 'ease-out-cubic', once: true, offset: 70 });
});

/* ──────────────────────────────────────────
   HEADER — scroll direction reveal (Smart Sticky)
────────────────────────────────────────── */
(function () {
  const header = document.getElementById('header');
  if (!header) return;

  let lastScrollY = window.scrollY;

  function tick() {
    const currentScrollY = window.scrollY;
    
    // Add shadow/backdrop-blur class when away from top
    header.classList.toggle('solid', currentScrollY > 50);

    // Hide header on scroll down, show on scroll up
    if (currentScrollY > lastScrollY && currentScrollY > 120) {
      header.classList.add('hidden-header');
    } else {
      header.classList.remove('hidden-header');
    }

    lastScrollY = currentScrollY;
  }

  window.addEventListener('scroll', tick, { passive: true });
  tick();
})();

/* ──────────────────────────────────────────
   HAMBURGER
────────────────────────────────────────── */
(function () {
  const btn  = document.getElementById('ham');
  const menu = document.getElementById('mobile-nav');
  if (!btn || !menu) return;

  function close() {
    btn.classList.remove('open');
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  btn.addEventListener('click', () => {
    const isOpen = btn.classList.toggle('open');
    menu.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  menu.querySelectorAll('.m-nav-link').forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    if (!btn.contains(e.target) && !menu.contains(e.target)) close();
  });
})();

/* ──────────────────────────────────────────
   SMOOTH SCROLL for all hash links
────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const top = el.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ──────────────────────────────────────────
   ACTIVE NAV HIGHLIGHT
────────────────────────────────────────── */
(function () {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');
  if (!sections.length || !links.length) return;

  function update() {
    const sy = window.scrollY + 120;
    let cur = null;
    sections.forEach(s => {
      if (sy >= s.offsetTop) cur = s.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('data-sec') === cur);
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

/* ──────────────────────────────────────────
   HERO FULL-SCREEN BACKGROUND SLIDESHOW
────────────────────────────────────────── */
(function () {
  const slides   = document.querySelectorAll('.hero-slides .slide');
  const dots     = document.querySelectorAll('.slide-dots .dot');
  const quoteEl  = document.getElementById('quoteText');
  const captEl   = document.getElementById('quoteCaption');
  const qBox     = document.getElementById('quoteBox');
  const prevBtn  = document.getElementById('slidePrev');
  const nextBtn  = document.getElementById('slideNext');
  if (!slides.length) return;

  /* Quotes for each slide — ordered to match hero1..hero5 */
  const quotes = [
    {
      text:    'Nurturing champions, building character — one game at a time.',
      caption: '🏆  Sports & Youth Development'
    },
    {
      text:    'Every tree planted today is a breath of fresh air for tomorrow\'s generations.',
      caption: '🌿  Environmental Conservation'
    },
    {
      text:    'Education is the most powerful weapon we can use to change the world.',
      caption: '🎓  Quality Education for All'
    },
    {
      text:    'Empowering the farmer is empowering the nation — seed by seed, hope by hope.',
      caption: '🌱  Sustainable Agriculture'
    },
    {
      text:    'True progress is when the last person in the village rises with dignity.',
      caption: '🤝  Community & Social Service'
    },
  ];

  let current   = 0;
  let timer     = null;
  const DELAY   = 4000;

  function goTo(idx) {
    // Fade out slide
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');

    current = (idx + slides.length) % slides.length;

    // Fade quote
    if (qBox) qBox.classList.add('fade-out');
    setTimeout(() => {
      if (quoteEl) quoteEl.textContent = quotes[current].text;
      if (captEl)  captEl.textContent  = quotes[current].caption;
      if (qBox)    qBox.classList.remove('fade-out');
    }, 300);

    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), DELAY);
  }

  function stopAuto() { clearInterval(timer); }

  // Dot clicks
  dots.forEach(d => {
    d.addEventListener('click', () => {
      goTo(parseInt(d.dataset.idx, 10));
      stopAuto(); startAuto();
    });
  });

  // Arrow clicks
  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); stopAuto(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); stopAuto(); startAuto(); });

  // Pause on hover
  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mouseenter', stopAuto);
    hero.addEventListener('mouseleave', startAuto);
  }

  // Touch / swipe support
  let touchX = 0;
  document.querySelector('.hero')?.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  document.querySelector('.hero')?.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); stopAuto(); startAuto(); }
  });

  startAuto();
})();

/* ──────────────────────────────────────────
   ANIMATED COUNTERS (About section)
────────────────────────────────────────── */
(function () {
  const nums = document.querySelectorAll('.stat-num[data-target]');
  if (!nums.length) return;

  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function animateNum(el) {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800;
    const start    = performance.now();

    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(ease(p) * target).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateNum(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });

  nums.forEach(n => io.observe(n));
})();

/* ──────────────────────────────────────────
   BACK TO TOP
────────────────────────────────────────── */
(function () {
  const btn = document.getElementById('btt');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ──────────────────────────────────────────
   RIPPLE on buttons / CTAs
────────────────────────────────────────── */
(function () {
  document.addEventListener('click', e => {
    const el = e.target.closest('.hero-cta, .vm-cta-btn, .hero-cta, a[class$="-btn"]');
    if (!el) return;
    const r   = document.createElement('span');
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    r.style.cssText = `
      position:absolute;width:${size}px;height:${size}px;
      border-radius:50%;pointer-events:none;
      background:rgba(255,255,255,0.28);
      left:${e.clientX - rect.left - size / 2}px;
      top:${e.clientY - rect.top  - size / 2}px;
      transform:scale(0);animation:_ripple .7s ease-out forwards;
    `;
    if (!document.getElementById('_ripple-style')) {
      const s = document.createElement('style');
      s.id = '_ripple-style';
      s.textContent = '@keyframes _ripple{to{transform:scale(1);opacity:0}}';
      document.head.appendChild(s);
    }
    el.style.position = 'relative';
    el.style.overflow  = 'hidden';
    el.appendChild(r);
    r.addEventListener('animationend', () => r.remove(), { once: true });
  });
})();

/* ──────────────────────────────────────────
   CONSOLE BRAND
────────────────────────────────────────── */
console.log('%cBNP Charitable Trust 🌱', 'color:#F4B400;font-size:1.4rem;font-weight:900;font-family:Poppins,sans-serif');
console.log('%cGrand Inauguration 2026', 'color:#0B3D91;font-size:.85rem;font-family:Inter,sans-serif');
