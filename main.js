(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const mobile = () => innerWidth <= 800;

  /* Kütüphaneler yüklenmediyse siteyi yine de göster */
  if (!window.gsap || !window.ScrollTrigger) {
    $('#loader')?.remove();
    document.querySelectorAll('.statement .w').forEach(w => (w.style.opacity = 1));
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ========== SMOOTH SCROLL (Lenis) ========== */
  let lenis = null;
  if (false) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // loader bitene kadar
  }
  const scrollTo = (target, opt = {}) => {
    if (lenis) return lenis.scrollTo(target, { duration: 1.5, ...opt });
    if (typeof target === 'number') return window.scrollTo({ top: target, behavior: 'smooth' });
    const y = target.getBoundingClientRect().top + window.scrollY - (opt.offset || 0);
    window.scrollTo({ top: y, behavior: 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id); if (!el) return;
    e.preventDefault();
    scrollTo(id === '#top' ? 0 : el, { offset: id === '#deneyim' ? 0 : 0 });
  }));
  $('#to-top').addEventListener('click', () => scrollTo(0));

  /* ========== HAZIRLIK: metinleri böl ========== */
  // Hero & contact başlıkları -> harf harf
  $$('.split').forEach(el => {
    const txt = el.textContent;
    el.textContent = '';
    [...txt].forEach(ch => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? ' ' : ch;
      s.style.display = 'inline-block';
      s.className = 'ch';
      el.appendChild(s);
    });
  });
  // gradient kelimeler: harf başına sabit renk (ucuz)
  const stops = [[183, 156, 255], [255, 138, 216], [109, 255, 192]];
  $$('.split.grad').forEach(el => {
    const cs = $$('.ch', el);
    cs.forEach((c, i) => {
      const t = cs.length > 1 ? i / (cs.length - 1) * 2 : 0, k = Math.min(1, Math.floor(t)), f = t - k;
      const a = stops[k], b = stops[Math.min(2, k + 1)];
      c.style.color = `rgb(${a.map((v, n) => Math.round(v + (b[n] - v) * f)).join(',')})`;
    });
  });
  // Statement -> kelime kelime
  const st = $('#statement');
  const words = st.textContent.trim().split(/\s+/);
  st.textContent = '';
  words.forEach(w => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; st.appendChild(s); st.appendChild(document.createTextNode(' ')); });

  // Marquee içerikleri
  const techA = ['JAVA', 'PYTHON', 'REACT', 'SPRING BOOT', 'TYPESCRIPT', 'FASTAPI', 'POSTGRESQL', '.NET CORE'];
  const techB = ['YAPAY ZEKÂ', 'NEXT.JS', 'DOCKER', 'NODE.JS', 'SENSÖR FÜZYONU', 'AWS', 'TAILWIND', 'ELASTICSEARCH'];
  $$('.marquee-track').forEach((tr, i) => {
    const list = i === 0 ? techA : techB;
    const html = list.map(t => `<span>${t}</span>`).join('');
    tr.innerHTML = html + html + html + html; // 4 kopya -> kesintisiz döngü
  });

  /* ========== LOADER ========== */
  const loaderLines = [
    ['<b>›</b> boot <em>selin.dev</em> ...', 'ok'],
    ['<b>›</b> yapay_zeka.load() ...', 'ok'],
    ['<b>›</b> kahve.refill() ...', 'ok'],
    ['<b>›</b> yaratıcılık.compile() ...', 'ok'],
    ['<b>›</b> hazır ✦', '']
  ];
  const ll = $('#loader-lines');
  loaderLines.forEach(([t, s]) => { const d = document.createElement('div'); d.innerHTML = t + (s ? ` <b>[${s}]</b>` : ''); ll.appendChild(d); });

  const intro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.from('.nav', { y: -80, opacity: 0, duration: 1 }, 0)
      .from('.eyebrow', { y: 30, opacity: 0, duration: 1 }, 0.1)
      .from('.hero-name .ch', { yPercent: 115, rotate: 8, duration: 1.2, stagger: 0.045 }, 0.1)
      .from('.hero-role', { y: 30, opacity: 0, duration: 1 }, 0.55)
      .from('.hero-sub', { y: 30, opacity: 0, duration: 1 }, 0.65)
      .from('.hero-cta', { y: 30, opacity: 0, duration: 1 }, 0.75)
      .from('.avatar-img', { scale: 0.7, opacity: 0, filter: 'blur(20px)', duration: 1.6, ease: 'expo.out' }, 0.2)
      .from('.avatar-glow', { scale: 0.3, opacity: 0, duration: 2 }, 0.2)
      .from('.ring', { scale: 0.4, opacity: 0, duration: 1.8, stagger: 0.15 }, 0.3)
      .from('.chip, .float-snippet', { scale: 0, opacity: 0, duration: 0.9, stagger: 0.09, ease: 'back.out(2)' }, 0.9)
      .from('.scroll-hint', { opacity: 0, duration: 1 }, 1.6)
      .add(startRoleTyper, 0.8);
  };

  const runLoader = () => {
    const lines = $$('#loader-lines div');
    const pct = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        document.body.classList.toggle('has-cursor', fine);
        lenis?.start();
        ScrollTrigger.refresh();
      }
    });
    tl.to(lines, { opacity: 1, duration: 0.01, stagger: 0.28 }, 0.1)
      .to(pct, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate() { $('#loader-pct').textContent = Math.round(pct.v); $('#loader-fill').style.width = pct.v + '%'; } }, 0.1)
      .to('.loader-term', { opacity: 0, y: -20, duration: 0.4 }, '+=0.15')
      .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '>-0.05')
      .add(() => { $('#loader').remove(); }, '>')
      .add(intro, '<0.35');
    if (reduce) tl.progress(1);
  };

  /* ========== ROL YAZICI ========== */
  const roles = ['backend geliştirici', 'yapay zekâ meraklısı', 'freelance web geliştirici', 'problem çözücü', 'sensör & veri tutkunu'];
  function startRoleTyper() {
    const el = $('#role-text'); let i = 0, j = 0, del = false;
    (function tick() {
      const word = roles[i];
      el.textContent = word.slice(0, j);
      if (!del && j === word.length) { del = true; return setTimeout(tick, 1700); }
      if (del && j === 0) { del = false; i = (i + 1) % roles.length; }
      j += del ? -1 : 1;
      setTimeout(tick, del ? 28 : 65);
    })();
  }

  /* ========== ARKA PLAN: etkileşimli parçacık ağı ========== */
  (() => {
    const cv = $('#bg'), ctx = cv.getContext('2d');
    let W, H, dpr, pts = [];
    const mouse = { x: -999, y: -999 };
    const resize = () => {
      dpr = 1;
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      const n = Math.round(Math.min(45, innerWidth * innerHeight / 30000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35 * dpr, vy: (Math.random() - .5) * .35 * dpr, r: (Math.random() * 1.6 + .6) * dpr, c: Math.random() < .5 ? '183,156,255' : '109,255,192' }));
    };
    addEventListener('resize', resize); resize();
    addEventListener('pointermove', e => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
    addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    let running = true;
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) frame(); });
    const LINK = 150 * (window.devicePixelRatio > 1 ? 1.6 : 1);
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      const L = 140 * dpr;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        // fareden uzaklaşma / çekim
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, R = 170 * dpr;
        if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * .9; p.vx += dx / d * f * .35; p.vy += dy / d * f * .35; }
        p.vx *= .985; p.vy *= .985;
        p.x += p.vx + 0; p.y += p.vy;
        // minimum süzülme
        if (Math.abs(p.vx) < .08 * dpr) p.vx += (Math.random() - .5) * .02 * dpr;
        if (Math.abs(p.vy) < .08 * dpr) p.vy += (Math.random() - .5) * .02 * dpr;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.fillStyle = `rgba(${p.c},.75)`; ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dd = ax * ax + ay * ay;
          if (dd < L * L) { ctx.strokeStyle = `rgba(${p.c},${(1 - Math.sqrt(dd) / L) * .22})`; ctx.lineWidth = dpr * .8; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        // fareye bağlan
        if (d2 < (200 * dpr) ** 2) { ctx.strokeStyle = `rgba(109,255,192,${(1 - Math.sqrt(d2) / (200 * dpr)) * .5})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      requestAnimationFrame(() => requestAnimationFrame(frame));
    }
    if (!reduce) frame(); else { frame(); running = false; }
  })();

  /* ========== İMLEÇ ========== */
  if (fine) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('span', ring);
    const dx = gsap.quickTo(dot, 'x', { duration: 0.05 }), dy = gsap.quickTo(dot, 'y', { duration: 0.05 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor]');
      const h = e.target.closest('a,button,.chip,.tags.big span');
      ring.classList.remove('label', 'hover');
      if (t && t.dataset.cursor) { label.textContent = t.dataset.cursor; ring.classList.add('label'); }
      else if (h) ring.classList.add('hover');
    });
  }

  /* ========== MANYETİK BUTONLAR ========== */
  if (fine && !reduce) $$('.magnetic').forEach(el => {
    const xt = gsap.quickTo(el, 'x', { duration: .5, ease: 'power3' }), yt = gsap.quickTo(el, 'y', { duration: .5, ease: 'power3' });
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); xt((e.clientX - r.left - r.width / 2) * .35); yt((e.clientY - r.top - r.height / 2) * .35); });
    el.addEventListener('pointerleave', () => { xt(0); yt(0); });
  });

  /* ========== KARTLAR: tilt + spotlight ========== */
  $$('.tilt, .xcard, .pcard').forEach(card => {
    const tilt = card.classList.contains('tilt') && fine && !reduce;
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
      if (tilt) gsap.to(card, { rotateY: (x / r.width - .5) * 4, rotateX: -(y / r.height - .5) * 4, transformPerspective: 900, duration: .5, ease: 'power2.out' });
    });
    if (tilt) card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
  });

  /* ========== HERO: fare paralaksı ========== */
  if (fine && !reduce) {
    const items = $$('[data-depth]');
    const setters = items.map(el => ({ el, d: +el.dataset.depth, x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3' }) }));
    addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      setters.forEach(s => { s.x(nx * s.d * 1.6); s.y(ny * s.d * 1.6); });
    });
  }

  /* ========== AVATAR TIKLAMA: kod konfetisi ========== */
  $('.avatar-img').addEventListener('click', e => {
    const syms = ['</>', '{ }', '✦', 'AI', '( )', '=>', '01', '#', ';', '✧'];
    const r = e.currentTarget.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .45;
    for (let i = 0; i < 22; i++) {
      const s = document.createElement('span'); s.className = 'burst';
      s.textContent = syms[i % syms.length]; s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.color = ['#6dffc0', '#b79cff', '#ff8ad8'][i % 3];
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, dist = 140 + Math.random() * 220;
      gsap.fromTo(s, { scale: 0, rotate: 0 }, { x: Math.cos(a) * dist, y: Math.sin(a) * dist - 60, rotate: (Math.random() - .5) * 360, scale: 1 + Math.random(), duration: 1.1 + Math.random() * .6, ease: 'expo.out' });
      gsap.to(s, { opacity: 0, delay: .7, duration: .8, onComplete: () => s.remove() });
    }
    gsap.fromTo('.avatar-img', { scale: 1 }, { scale: 1.06, yoyo: true, repeat: 1, duration: .15 });
  });

  /* ========== SCROLL ANİMASYONLARI ========== */
  // ilerleme çubuğu
  gsap.to('.progress span', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });

  // arka plan orblar

  // nav: aşağı kaydırınca gizle
  let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { const y = s.scroll(); $('.nav').classList.toggle('hide', y > lastY && y > 300); lastY = y; } });


  // hero çıkarken
  gsap.to('.hero-copy', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-avatar', { yPercent: 14, scale: .92, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // marquee
  const mqs = $$('.marquee-row').map(row => {
    const tr = $('.marquee-track', row), dir = +row.dataset.dir;
    const tw = gsap.fromTo(tr, { xPercent: dir > 0 ? 0 : -25 }, { xPercent: dir > 0 ? -25 : 0, duration: 28, ease: 'none', repeat: -1 });
    return tw;
  });
  if (lenis) lenis.on('scroll', ({ velocity }) => {
    const v = Math.min(Math.abs(velocity) * .5, 7);
    mqs.forEach(tw => tw.timeScale(1 + v));
  });

  // statement: kelime kelime aydınlanır
  gsap.to('.statement .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  // terminal yazımı
  const termLines = [
    ['p', 'selin@portfolyo:~$ ', 'c', 'whoami'],
    ['o', 'Selin Uzunoğlu — bilgisayar mühendisi, bol meraklı'],
    ['p', 'selin@portfolyo:~$ ', 'c', 'cat ilgi_alanlari.txt'],
    ['o', 'backend · yapay zekâ · web · sensör füzyonu · siber güvenlik'],
    ['p', 'selin@portfolyo:~$ ', 'c', 'ls ./son_projeler'],
    ['o', 'emo_tagger/  cagri_kayit/  enerji_anomali/  nar_gida/'],
    ['p', 'selin@portfolyo:~$ ', 'c', 'echo $DURUM'],
    ['o', 'freelance projelere açığım ✦']
  ];
  let termDone = false;
  ScrollTrigger.create({
    trigger: '#terminal', start: 'top 75%', once: true, onEnter: async () => {
      if (termDone) return; termDone = true;
      const body = $('#term-body'); let html = '';
      const render = (extra = '') => { body.innerHTML = html + extra + '<span class="caret"></span>'; };
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      for (const l of termLines) {
        if (l[0] === 'p') {
          html += `<span class="p">${l[1]}</span>`;
          for (let k = 1; k <= l[3].length; k++) { render(`<span class="c">${l[3].slice(0, k)}</span>`); await sleep(reduce ? 0 : 38); }
          html += `<span class="c">${l[3]}</span>\n`; render(); await sleep(reduce ? 0 : 260);
        } else { html += `<span class="o">${l[1]}</span>\n`; render(); await sleep(reduce ? 0 : 320); }
      }
    }
  });

  // sayaçlar
  $$('[data-count]').forEach(el => {
    const end = +el.dataset.count, o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.v)) }) });
  });
  gsap.from('.stat', { y: 60, opacity: 0, stagger: .12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });
  gsap.from('.terminal', { y: 70, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.terminal', start: 'top 88%' } });

  /* ----- Deneyim: yatay kaydırma ----- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 801px)', () => {
    // Normal sayfa akışı: dikey kaydırma hiç bozulmaz, kartlar yatayda kendi içinde kayar
    const sc = $('.exp-scroller'), bar = $('.exp-progress span');
    const upd = () => { const m = sc.scrollWidth - sc.clientWidth; bar.style.transform = `scaleX(${m > 0 ? sc.scrollLeft / m : 0})`; };
    sc.addEventListener('scroll', upd, { passive: true }); upd();
    let drag = false, sx = 0, sl = 0, moved = false;
    sc.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = true; moved = false; sx = e.clientX; sl = sc.scrollLeft; sc.classList.add('grabbing'); });
    addEventListener('pointermove', e => { if (!drag) return; moved = true; sc.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { drag = false; sc.classList.remove('grabbing'); });
    gsap.from('.xcard', { y: 60, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.exp-scroller', start: 'top 85%' } });
  });
  mm.add('(max-width: 800px)', () => {
    $$('.xcard, .exp-intro, .exp-end').forEach(c => gsap.from(c, { y: 60, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%' } }));
  });

  /* ----- Projeler ----- */
  gsap.from('.projects .sec-title, .freelance .sec-title, .skills .sec-title', { y: 80, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.projects .sec-title', start: 'top 85%' } });
  $$('.pcard').forEach(c => {
    gsap.from(c, { y: 90, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', onEnter: () => c.classList.add('in') } });
  });
  // çağrı kaydı arama animasyonu
  (() => {
    const q = $('#call-q'), txt = ['+90 532 ...', 'ahmet yılmaz', 'şikayet #4821', 'dönüş yapılacak'];
    let i = 0, j = 0, del = false, started = false;
    const tick = () => {
      const w = txt[i]; q.textContent = w.slice(0, j);
      if (!del && j === w.length) { del = true; return setTimeout(tick, 1400); }
      if (del && j === 0) { del = false; i = (i + 1) % txt.length; }
      j += del ? -1 : 1; setTimeout(tick, del ? 30 : 70);
    };
    ScrollTrigger.create({ trigger: '.v-call', start: 'top 90%', once: true, onEnter: () => { if (!started) { started = true; tick(); } } });
  })();

  /* ----- Freelance ----- */
  gsap.from('.freelance .lead', { y: 40, opacity: 0, duration: 1, scrollTrigger: { trigger: '.freelance .lead', start: 'top 88%' } });
  gsap.from('.svc', { y: 90, opacity: 0, stagger: .15, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.services', start: 'top 85%' } });
  gsap.from('.sample', { y: 70, opacity: 0, stagger: .12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.samples', start: 'top 90%' } });
  gsap.from('.samples-head > *', { x: -40, opacity: 0, stagger: .15, duration: 1, scrollTrigger: { trigger: '.samples-head', start: 'top 90%' } });

  /* ----- Yetenekler ----- */
  gsap.from('.sk, .more-card', { y: 60, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.skill-grid', start: 'top 85%' } });
  gsap.from('.tags.big span', { scale: 0, opacity: 0, stagger: { each: .025, from: 'random' }, duration: .6, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.skill-grid', start: 'top 80%' } });

  /* ----- İletişim ----- */
  gsap.from('.contact-title .ch', { yPercent: 115, rotate: 6, stagger: .04, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.contact-title', start: 'top 85%' } });
  gsap.from('.contact .lead, .contact-actions, .loc', { y: 40, opacity: 0, stagger: .15, duration: 1, scrollTrigger: { trigger: '.contact .lead', start: 'top 92%' } });

  // e-posta kopyala
  $('#copy-mail').addEventListener('click', async e => {
    const b = $('span', e.currentTarget);
    try { await navigator.clipboard.writeText('selin.uzunoglu@outlook.com'); b.textContent = 'Kopyalandı ✓'; } catch { b.textContent = 'selin.uzunoglu@outlook.com'; }
    setTimeout(() => (b.textContent = 'E-postayı kopyala'), 2200);
  });

  // nav: aktif bölüm (pin'den sonra oluşturulmalı)
  // nav: aktif bölüm
  ['hakkimda', 'deneyim', 'projeler', 'freelance', 'iletisim'].forEach(id => {
    ScrollTrigger.create({ trigger: '#' + id, start: 'top 55%', end: 'bottom 55%', onToggle: s => { const a = $(`.nav-links a[data-sec="${id}"]`); a && a.classList.toggle('active', s.isActive); } });
  });

  /* ========== BAŞLAT ========== */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  runLoader();
})();
