/* =========================================================
   Sharavati Backwater Boating — interactions
   ========================================================= */

/* ---------------------------------------------------------
   EDIT THESE: your real contact details.
   whatsapp = country code + number, digits only (no + or spaces).
   --------------------------------------------------------- */
const CONFIG = {
  businessName: 'Sharavati Backwater Boating',
  phoneDisplay: '+91 00000 00000',
  phoneDial: '+910000000000',
  whatsapp: '910000000000',
  email: 'hello@example.com',
  address: 'Sharavati riverside, Honnavar, Uttara Kannada, Karnataka 581334',
  // What the map and the "Open in Google Maps" button search for.
  // Replace with your exact jetty name or "lat,lng" coordinates.
  mapQuery: 'Honnavar, Uttara Kannada, Karnataka'
};

(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Contact details ---------- */
  const waLink = (text) =>
    `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

  $$('[data-contact]').forEach((el) => {
    const kind = el.dataset.contact;
    if (kind === 'phone') {
      el.href = `tel:${CONFIG.phoneDial}`;
      if (!el.classList.contains('menu__phone')) el.textContent = CONFIG.phoneDisplay;
      else el.textContent = `Call ${CONFIG.phoneDisplay}`;
    } else if (kind === 'whatsapp') {
      el.href = waLink(`Hello ${CONFIG.businessName}! I would like to know more about your boat rides.`);
    } else if (kind === 'email') {
      el.href = `mailto:${CONFIG.email}`;
      el.textContent = CONFIG.email;
    } else if (kind === 'address') {
      el.textContent = CONFIG.address;
    } else if (kind === 'directions') {
      el.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONFIG.mapQuery)}`;
    }
  });
  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme toggle (circular reveal) ---------- */
  const themeMeta = $('meta[name="theme-color"]');
  const applyTheme = (theme) => {
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.content = theme === 'dark' ? '#061417' : '#f6f2e7';
    try { localStorage.setItem('sbb-theme', theme); } catch (e) { /* private mode */ }
  };
  if (themeMeta) themeMeta.content = root.dataset.theme === 'dark' ? '#061417' : '#f6f2e7';

  const themeBtn = $('[data-theme-toggle]');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      if (!document.startViewTransition || reduced) { applyTheme(next); return; }
      const r = themeBtn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const transition = document.startViewTransition(() => applyTheme(next));
      transition.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 800, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
    });
  }

  /* ---------- Split headings into words ---------- */
  const splitWords = (el) => {
    let index = 0;
    const out = document.createDocumentFragment();
    const walk = (node, emphasised) => {
      node.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          child.textContent.split(/(\s+)/).forEach((token) => {
            if (!token) return;
            if (/^\s+$/.test(token)) { out.append(' '); return; }
            const outer = document.createElement('span');
            outer.className = 'w';
            const inner = document.createElement('span');
            inner.className = emphasised ? 'wi is-em' : 'wi';
            inner.style.setProperty('--i', index++);
            inner.textContent = token;
            outer.append(inner);
            out.append(outer);
          });
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child, emphasised || child.tagName === 'EM');
        }
      });
    };
    walk(el, false);
    el.textContent = '';
    el.append(out);
  };
  $$('[data-split]').forEach(splitWords);

  // Statement paragraph: each word fades in as you scroll through it
  const scrub = $('[data-scrub]');
  let scrubWords = [];
  if (scrub && !reduced) {
    const words = scrub.textContent.trim().split(/\s+/);
    scrub.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'sw';
      span.textContent = word;
      span.style.setProperty('--o', 0.14);
      scrub.append(span, i < words.length - 1 ? ' ' : '');
      scrubWords.push(span);
    });
  }

  /* ---------- Loader ---------- */
  const loaderCount = $('[data-loader-count]');
  const heroTitle = $('.hero__title');
  let loaded = false;
  const finishLoading = () => {
    if (loaded) return;
    loaded = true;
    root.classList.add('is-loaded');
    if (heroTitle) heroTitle.classList.add('is-in');
  };
  (() => {
    const start = performance.now();
    const minTime = reduced ? 0 : 1100;
    let pageReady = document.readyState === 'complete';
    window.addEventListener('load', () => { pageReady = true; });
    setTimeout(() => { pageReady = true; }, 3500); // never hold visitors hostage
    const tick = (now) => {
      const t = clamp((now - start) / Math.max(minTime, 1));
      const shown = Math.round((pageReady ? t : Math.min(t, 0.9)) * 100);
      if (loaderCount) loaderCount.textContent = shown;
      if (t >= 1 && pageReady) { finishLoading(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  })();

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = [...$$('[data-reveal]'), ...$$('[data-split]').filter((el) => el !== heroTitle), ...$$('.g')];
  $$('.g').forEach((el, i) => el.style.setProperty('--i', i % 4));
  if ('IntersectionObserver' in window) {
    // Clip-reveal elements start fully clipped, which the observer counts as
    // "not visible" — so watch their parent and reveal them from there.
    const watched = new Map();
    revealTargets.forEach((el) => {
      const sentinel = el.dataset.reveal === 'clip' ? el.parentElement : el;
      if (!watched.has(sentinel)) watched.set(sentinel, []);
      watched.get(sentinel).push(el);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        watched.get(entry.target).forEach((el) => el.classList.add('is-in'));
        io.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    watched.forEach((_, sentinel) => io.observe(sentinel));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Counters ---------- */
  const counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduced) {
    const easeOut = (t) => 1 - Math.pow(1 - t, 4);
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        co.unobserve(entry.target);
        const el = entry.target;
        const target = Number(el.dataset.count);
        const start = performance.now();
        const duration = 1900;
        const step = (now) => {
          const t = clamp((now - start) / duration);
          el.textContent = Math.round(target * easeOut(t));
          if (t < 1) requestAnimationFrame(step);
        };
        el.textContent = '0';
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- Journey (pinned horizontal scroll) ---------- */
  const journey = $('[data-journey]');
  const J = journey ? {
    pin: $('.journey__pin', journey),
    track: $('[data-journey-track]', journey),
    river: $('[data-journey-river]', journey),
    svg: $('[data-journey-svg]', journey),
    path: $('[data-journey-path]', journey),
    done: $('[data-journey-done]', journey),
    dotsGroup: $('[data-journey-dots]', journey),
    boat: $('[data-journey-boat]', journey),
    index: $('[data-journey-index]', journey),
    stops: $$('.stop', journey),
    images: $$('.stop__media img', journey),
    scrollLen: 0, pathLen: 0, dots: [], isStatic: false, current: 0
  } : null;

  const layoutJourney = () => {
    if (!J) return;
    J.isStatic = reduced || window.innerHeight < 520;
    journey.classList.toggle('is-static', J.isStatic);
    if (J.isStatic) {
      journey.style.height = '';
      J.track.style.transform = '';
      return;
    }
    J.scrollLen = Math.max(0, J.track.scrollWidth - window.innerWidth);
    journey.style.height = `${J.pin.offsetHeight + J.scrollLen}px`;

    // Draw a winding river across the bottom strip
    const w = J.river.clientWidth;
    const h = J.river.clientHeight;
    const padX = Math.max(28, w * 0.04);
    const mid = h * 0.56;
    const amp = h * 0.2;
    const waves = w < 700 ? 2 : 3.5;
    let d = '';
    for (let x = padX; x <= w - padX; x += 6) {
      const t = (x - padX) / (w - padX * 2);
      const y = mid + Math.sin(t * Math.PI * 2 * waves) * amp;
      d += `${x === padX ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    J.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    J.path.setAttribute('d', d);
    J.done.setAttribute('d', d);
    J.pathLen = J.path.getTotalLength();
    J.done.style.strokeDasharray = J.pathLen;

    // One marker per stop
    J.dotsGroup.textContent = '';
    J.dots = J.stops.map((_, i) => {
      const pt = J.path.getPointAtLength((i / (J.stops.length - 1)) * J.pathLen);
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y); c.setAttribute('r', 7);
      c.setAttribute('class', 'journey__dot');
      J.dotsGroup.append(c);
      return c;
    });
  };

  const updateJourney = () => {
    if (!J || J.isStatic || !J.pathLen) return;
    const rect = journey.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
    const p = J.scrollLen ? clamp(-rect.top / J.scrollLen) : 0;
    J.track.style.transform = `translate3d(${(-p * J.scrollLen).toFixed(1)}px,0,0)`;
    J.done.style.strokeDashoffset = (J.pathLen * (1 - p)).toFixed(1);

    const at = p * J.pathLen;
    const pt = J.path.getPointAtLength(at);
    const ahead = J.path.getPointAtLength(Math.min(J.pathLen, at + 6));
    const behind = J.path.getPointAtLength(Math.max(0, at - 6));
    const angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * (180 / Math.PI);
    const bw = J.boat.offsetWidth;
    const bh = J.boat.offsetHeight;
    J.boat.style.transform = `translate3d(${(pt.x - bw / 2).toFixed(1)}px,${(pt.y - bh * 0.86).toFixed(1)}px,0) rotate(${(angle * 0.6).toFixed(1)}deg)`;

    const steps = J.stops.length - 1;
    J.dots.forEach((dot, i) => dot.classList.toggle('is-passed', p >= i / steps - 0.005));
    const current = Math.round(p * steps);
    if (current !== J.current) {
      J.current = current;
      J.index.textContent = String(current + 1).padStart(2, '0');
    }
    // Inner parallax on each photo
    J.images.forEach((img, i) => {
      const offset = (p * steps - i) * -34;
      img.style.setProperty('--sx', `${offset.toFixed(1)}px`);
    });
  };

  /* ---------- Scroll-driven updates ---------- */
  const header = $('[data-header]');
  const progressBar = $('.progress span');
  const heroEl = $('[data-hero]');
  const heroMedia = $('[data-hero-media]');
  const heroContent = $('[data-hero-content]');
  const heroKn = $('[data-hero-kn]');
  const fab = $('[data-fab]');
  const parallaxEls = $$('[data-parallax]');
  const visibleParallax = new Set();
  let lastY = window.scrollY;
  let ticking = false;
  let menuOpen = false;

  if ('IntersectionObserver' in window && !reduced) {
    const po = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visibleParallax.add(e.target) : visibleParallax.delete(e.target)));
    }, { rootMargin: '20% 0px 20% 0px' });
    parallaxEls.forEach((el) => po.observe(el));
  }

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;

    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      if (!menuOpen) {
        const goingDown = y > lastY + 4;
        const goingUp = y < lastY - 4;
        if (y > vh * 0.6 && goingDown) header.classList.add('is-hidden');
        else if (goingUp || y < vh * 0.6) header.classList.remove('is-hidden');
      }
    }
    if (fab) fab.classList.toggle('is-on', y > vh * 0.7);

    if (!reduced) {
      if (heroEl && y < vh * 1.2) {
        if (heroMedia) heroMedia.style.transform = `translate3d(0,${(y * 0.22).toFixed(1)}px,0)`;
        if (heroContent) {
          heroContent.style.transform = `translate3d(0,${(y * -0.12).toFixed(1)}px,0)`;
          heroContent.style.opacity = clamp(1 - y / (vh * 0.75)).toFixed(3);
        }
        if (heroKn) heroKn.style.transform = `translate3d(${(y * -0.08).toFixed(1)}px,${(y * 0.3).toFixed(1)}px,0)`;
      }

      visibleParallax.forEach((el) => {
        const frame = el.parentElement.getBoundingClientRect();
        const speed = parseFloat(el.dataset.parallax) || 0.1;
        const offset = (frame.top + frame.height / 2 - vh / 2) * -speed;
        el.style.setProperty('--py', `${offset.toFixed(1)}px`);
      });

      if (scrubWords.length) {
        const r = scrub.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          const p = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.36));
          const n = scrubWords.length;
          scrubWords.forEach((word, i) => {
            const wp = clamp(p * (n + 4) - i);
            word.style.setProperty('--o', (0.14 + wp * 0.86).toFixed(2));
          });
        }
      }
    }

    updateJourney();
    lastY = y;
  };
  const requestUpdate = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  window.addEventListener('scroll', requestUpdate, { passive: true });

  let resizeTimer;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layoutJourney(); requestUpdate(); }, 120);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('load', () => { layoutJourney(); requestUpdate(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutJourney(); requestUpdate(); });
  layoutJourney();
  update();

  /* ---------- Current section in the nav ---------- */
  const navLinks = $$('.nav a');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove('is-current'));
        const link = byId.get(entry.target.id);
        if (link) link.classList.add('is-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });
  }

  /* ---------- Mobile menu ---------- */
  const burger = $('[data-burger]');
  const menu = $('[data-menu]');
  const setMenu = (open) => {
    if (!menu || !burger) return;
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    header.classList.toggle('is-menu', open);
    if (open) header.classList.remove('is-hidden');
    root.classList.toggle('is-locked', open);
  };
  if (burger && menu) {
    burger.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  /* ---------- Hero water ripples (canvas) ---------- */
  const canvas = $('[data-ripples]');
  if (canvas && heroEl && !reduced && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, running = false, raf = 0, lastAmbient = 0, lastPointer = 0;
    const ripples = [];
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = heroEl.clientWidth; h = heroEl.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const add = (x, y, strength, size) => {
      ripples.push({ x, y, r: 2, max: size, a: strength });
      if (ripples.length > 46) ripples.shift();
    };
    const frame = (now) => {
      if (!running) return;
      if (now - lastAmbient > 850) {
        lastAmbient = now;
        add(Math.random() * w, h * (0.55 + Math.random() * 0.4), 0.3, 50 + Math.random() * 90);
      }
      ctx.clearRect(0, 0, w, h);
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.max - rp.r) * 0.028 + 0.25;
        rp.a *= 0.978;
        if (rp.a < 0.012) { ripples.splice(i, 1); continue; }
        // squash vertically so rings read as lying on the water
        const depth = 0.22 + 0.16 * (rp.y / h);
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) {
          const rr = rp.r * (1 - k * 0.3);
          if (rr <= 1) continue;
          ctx.strokeStyle = `rgba(255,255,255,${(rp.a * (1 - k * 0.3)).toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rr, rr * depth, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    heroEl.addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - lastPointer < 80) return;
      const rect = heroEl.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      if (y < h * 0.42) return; // only where the water is
      lastPointer = now;
      add(x, y, 0.55, 46 + Math.random() * 40);
    });
    heroEl.addEventListener('pointerdown', (e) => {
      const rect = heroEl.getBoundingClientRect();
      add(e.clientX - rect.left, e.clientY - rect.top, 0.9, 150);
    });
    window.addEventListener('resize', resize);
    resize();
    new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(frame);
    }).observe(heroEl);
  }

  /* ---------- 3D tilt on ride cards ---------- */
  if (finePointer && !reduced) {
    $$('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', `${((px - 0.5) * 12).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${((0.5 - py) * 10).toFixed(2)}deg`);
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });

    /* ---------- Magnetic buttons ---------- */
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.3).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    /* ---------- Cursor ring ---------- */
    const cursor = $('.cursor');
    if (cursor) {
      let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, moving = false;
      const loop = () => {
        cx = lerp(cx, tx, 0.2); cy = lerp(cy, ty, 0.2);
        cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
        if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) requestAnimationFrame(loop);
        else moving = false;
      };
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        tx = e.clientX; ty = e.clientY;
        cursor.classList.add('is-on');
        if (!moving) { moving = true; requestAnimationFrame(loop); }
        const target = e.target instanceof Element ? e.target : null;
        const overView = !!(target && target.closest('.g'));
        const overLink = !overView && !!(target && target.closest('a, button, summary, input, select, textarea, label'));
        cursor.classList.toggle('is-view', overView);
        cursor.classList.toggle('is-link', overLink);
      }, { passive: true });
      document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    }
  }

  /* ---------- A day on the river ---------- */
  const scene = $('[data-scene]');
  const timeTabs = $$('.time');
  if (scene && timeTabs.length) {
    const label = $('[data-scene-time]');
    const AUTO_MS = 6000;
    let active = 0, timer = 0, auto = !reduced, inView = false;
    const show = (i, fromUser) => {
      active = (i + timeTabs.length) % timeTabs.length;
      timeTabs.forEach((tab, k) => {
        const on = k === active;
        tab.classList.toggle('is-active', on);
        tab.classList.toggle('is-auto', on && auto && !fromUser);
        tab.setAttribute('aria-selected', String(on));
        tab.style.setProperty('--dur', `${AUTO_MS}ms`);
      });
      scene.dataset.time = timeTabs[active].dataset.time;
      if (label) label.textContent = timeTabs[active].dataset.label;
    };
    const schedule = () => {
      clearTimeout(timer);
      if (!auto || !inView) return;
      timer = setTimeout(() => { show(active + 1); schedule(); }, AUTO_MS);
    };
    timeTabs.forEach((tab, i) => {
      tab.addEventListener('click', () => { auto = false; clearTimeout(timer); show(i, true); });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (inView && auto) { show(active); schedule(); } else clearTimeout(timer);
      }, { threshold: 0.35 }).observe(scene);
    }
    show(0, true);
  }

  /* ---------- Gallery: filters + lightbox ---------- */
  const gallery = $('[data-gallery]');
  const items = gallery ? $$('.g', gallery) : [];
  const filterBar = $('[data-filters]');
  if (filterBar && items.length) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-filter]');
      if (!btn) return;
      const filter = btn.dataset.filter;
      $$('button', filterBar).forEach((b) => b.classList.toggle('is-active', b === btn));
      const apply = () => items.forEach((item) => {
        item.hidden = !(filter === 'all' || item.dataset.cat.split(' ').includes(filter));
        item.classList.add('is-in');
      });
      if (document.startViewTransition && !reduced) {
        items.forEach((item, i) => { item.style.viewTransitionName = `photo-${i}`; });
        const t = document.startViewTransition(apply);
        t.finished.finally(() => items.forEach((item) => { item.style.viewTransitionName = ''; }));
      } else {
        apply();
      }
    });
  }

  const lightbox = $('[data-lightbox]');
  if (lightbox && items.length) {
    const lbImg = $('[data-lb-img]', lightbox);
    const lbCaption = $('[data-lb-caption]', lightbox);
    const lbCredit = $('[data-lb-credit]', lightbox);
    const lbCount = $('[data-lb-count]', lightbox);
    let list = [], current = 0, lastFocus = null, touchX = null;

    const render = () => {
      const fig = list[current];
      const thumb = $('img', fig);
      lbImg.classList.remove('is-ready');
      const src = thumb.dataset.full || thumb.src;
      const swap = () => {
        lbImg.src = src;
        lbImg.alt = thumb.alt;
        const done = () => lbImg.classList.add('is-ready');
        if (lbImg.complete) requestAnimationFrame(done); else lbImg.onload = done;
      };
      setTimeout(swap, 140);
      lbCaption.textContent = $('figcaption', fig).textContent;
      lbCredit.textContent = `Photo: ${fig.dataset.credit}`;
      lbCount.textContent = `${current + 1} / ${list.length}`;
    };
    const open = (fig) => {
      list = items.filter((item) => !item.hidden);
      current = Math.max(0, list.indexOf(fig));
      lastFocus = document.activeElement;
      lightbox.hidden = false;
      root.classList.add('is-locked');
      requestAnimationFrame(() => lightbox.classList.add('is-open'));
      render();
      $('[data-lb-close]', lightbox).focus();
    };
    const close = () => {
      lightbox.classList.remove('is-open');
      root.classList.remove('is-locked');
      setTimeout(() => { lightbox.hidden = true; lbImg.removeAttribute('src'); }, 400);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    const go = (dir) => { current = (current + dir + list.length) % list.length; render(); };

    items.forEach((fig) => $('button', fig).addEventListener('click', () => open(fig)));
    $('[data-lb-close]', lightbox).addEventListener('click', close);
    $('[data-lb-prev]', lightbox).addEventListener('click', () => go(-1));
    $('[data-lb-next]', lightbox).addEventListener('click', () => go(1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox || e.target.classList.contains('lightbox__stage')) close(); });
    window.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        // keep focus inside the viewer
        const focusables = $$('button', lightbox);
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    lightbox.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      touchX = null;
    }, { passive: true });
  }

  /* ---------- FAQ ---------- */
  $$('.qa').forEach((qa, i) => {
    const btn = $('button', qa);
    const panel = $('.qa__a', qa);
    panel.id = `faq-${i}`;
    btn.setAttribute('aria-controls', panel.id);
    btn.addEventListener('click', () => {
      const open = !qa.classList.contains('is-open');
      $$('.qa.is-open').forEach((other) => {
        other.classList.remove('is-open');
        $('button', other).setAttribute('aria-expanded', 'false');
      });
      qa.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Map (loaded only when it scrolls near) ---------- */
  const map = $('[data-map]');
  if (map) {
    const src = `https://www.google.com/maps?q=${encodeURIComponent(CONFIG.mapQuery)}&z=13&output=embed`;
    if ('IntersectionObserver' in window) {
      const mo = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        map.src = src;
        mo.disconnect();
      }, { rootMargin: '600px 0px' });
      mo.observe(map);
    } else {
      map.src = src;
    }
  }

  /* ---------- Booking form → WhatsApp ---------- */
  const form = $('[data-form]');
  if (form) {
    const hint = $('[data-form-hint]', form);
    const defaultHint = hint ? hint.textContent : '';
    const dateInput = form.elements.date;
    const guests = form.elements.guests;
    const rideSelect = form.elements.ride;

    // No past dates
    const today = new Date();
    const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    dateInput.min = iso(today);

    $$('[data-step]', form).forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = clamp((parseInt(guests.value, 10) || 1) + Number(btn.dataset.step), Number(guests.min), Number(guests.max));
        guests.value = next;
      });
    });

    // "Enquire price" on a ride card preselects that ride
    $$('[data-ride]').forEach((link) => {
      link.addEventListener('click', () => {
        const option = Array.from(rideSelect.options).find((o) => o.textContent === link.dataset.ride);
        if (option) rideSelect.value = option.value;
        syncTime();
      });
    });
    // A sunset ride implies a sunset slot
    const syncTime = () => { if (rideSelect.value === 'Sunset Ride') form.elements.time.value = 'Sunset'; };
    rideSelect.addEventListener('change', syncTime);

    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field) field.classList.remove('is-invalid');
      if (hint) { hint.textContent = defaultHint; hint.classList.remove('is-error'); }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const required = [form.elements.name, dateInput, guests];
      const invalid = required.filter((input) => !input.checkValidity());
      $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
      if (invalid.length) {
        invalid.forEach((input) => input.closest('.field').classList.add('is-invalid'));
        if (hint) { hint.textContent = 'Please add your name, a date and the number of guests.'; hint.classList.add('is-error'); }
        invalid[0].focus();
        return;
      }
      const date = new Date(`${dateInput.value}T00:00:00`);
      const niceDate = date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
      const note = form.elements.note.value.trim();
      const lines = [
        `Hello ${CONFIG.businessName}! I would like to enquire about a boat ride.`,
        '',
        `Name: ${form.elements.name.value.trim()}`,
        `Ride: ${rideSelect.value}`,
        `Date: ${niceDate}`,
        `Preferred time: ${form.elements.time.value}`,
        `Guests: ${guests.value}`
      ];
      if (note) lines.push(`Note: ${note}`);
      lines.push('', 'Please share the price and available slots.');
      window.open(waLink(lines.join('\n')), '_blank', 'noopener');
      if (hint) hint.textContent = 'Opening WhatsApp with your enquiry…';
    });
  }
})();
