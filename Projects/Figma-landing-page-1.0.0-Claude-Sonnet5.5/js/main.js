/* Figma-landing-page v1.0.0 — main.js */
(() => {
  'use strict';

  /* ================= تنظیمات قابل ویرایش ================= */
  const CONFIG = {
    price: 4900000,          // قیمت اصلی (تومان)
    discountPercent: 40,     // درصد تخفیف
    installments: 4,         // تعداد اقساط
    instructorName: 'حامد مودی',
    instructorImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
    // لینک پرداخت هر روش؛ تا زمانی که '#' باشد فقط پیام نمایش داده می‌شود
    checkout: { gateway: '#', card: '#', installment: '#' }
  };

  /* ================= ابزارها ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FA = '۰۱۲۳۴۵۶۷۸۹';
  const faD = s => String(s).replace(/\d/g, d => FA[d]);
  const fmt = n => Number(n).toLocaleString('fa-IR');
  const pad2 = n => faD(String(n).padStart(2, '0'));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const rand = (a, b) => Math.random() * (b - a) + a;
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  /* ================= تولید تصویر (SVG تصادفی) ================= */
  const svgUri = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

  function makeAvatar(hue) {
    const h2 = (hue + 40) % 360;
    return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 85% 62%)"/><stop offset="1" stop-color="hsl(${h2} 85% 48%)"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#g)"/>
      <circle cx="60" cy="46" r="20" fill="rgba(255,255,255,.92)"/>
      <path d="M20 112c3-24 20-36 40-36s37 12 40 36z" fill="rgba(255,255,255,.92)"/></svg>`);
  }

  function makeCover(hue) {
    const h2 = (hue + rand(30, 80)) % 360;
    let shapes = '';
    for (let i = 0; i < 4; i++) {
      shapes += `<rect x="${randInt(60, 360)}" y="${randInt(80, 260)}" width="${randInt(60, 150)}" height="${randInt(40, 90)}" rx="14" fill="rgba(255,255,255,${rand(.14, .3).toFixed(2)})"/>`;
    }
    return svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 80% 58%)"/><stop offset="1" stop-color="hsl(${h2} 80% 42%)"/></linearGradient></defs>
      <rect width="640" height="400" fill="url(#g)"/>
      <circle cx="${randInt(80, 560)}" cy="${randInt(40, 360)}" r="${randInt(70, 150)}" fill="rgba(255,255,255,.12)"/>
      <rect x="150" y="70" width="340" height="260" rx="22" fill="rgba(255,255,255,.9)"/>
      <rect x="150" y="70" width="340" height="40" rx="22" fill="rgba(0,0,0,.08)"/>
      <circle cx="176" cy="90" r="6" fill="hsl(${hue} 80% 55%)"/><circle cx="196" cy="90" r="6" fill="hsl(${h2} 80% 55%)"/>
      <rect x="176" y="136" width="130" height="14" rx="7" fill="hsl(${hue} 30% 70%)"/>
      <rect x="176" y="164" width="288" height="10" rx="5" fill="hsl(${hue} 20% 85%)"/>
      <rect x="176" y="184" width="240" height="10" rx="5" fill="hsl(${hue} 20% 85%)"/>
      <rect x="176" y="224" width="86" height="76" rx="14" fill="hsl(${hue} 80% 62%)"/>
      <rect x="276" y="224" width="86" height="76" rx="14" fill="hsl(${h2} 80% 62%)"/>
      <rect x="376" y="224" width="88" height="76" rx="14" fill="hsl(${hue} 30% 80%)"/>
      ${shapes}</svg>`);
  }

  const starSvg = '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.400 6.100 20.500l1.200-6.500L2.500 9.400l6.600-.9z"/></svg>';

  /* ================= تم روشن/تیره با افکت قطره آب ================= */
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    store.set('theme', t);
    $('#themeBtn').setAttribute('aria-pressed', String(t === 'dark'));
  }

  function toggleTheme(ev) {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const rect = ev.currentTarget.getBoundingClientRect();
    const x = ev.clientX || rect.left + rect.width / 2;
    const y = ev.clientY || rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const duration = 900;

    if (reduced) { applyTheme(next); return; }

    if (document.startViewTransition) {
      const vt = document.startViewTransition(() => applyTheme(next));
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
      return;
    }

    // جایگزین برای مرورگرهای بدون View Transition
    const fill = document.createElement('div');
    fill.className = 'ripple-fill';
    fill.style.background = next === 'dark' ? '#17120f' : '#fffaf6';
    document.body.appendChild(fill);
    const ring = document.createElement('div');
    ring.className = 'ripple-ring';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    ring.style.setProperty('--s', (radius * 2) / 20);
    document.body.appendChild(ring);
    const anim = fill.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      applyTheme(next);
      fill.animate({ opacity: [1, 0] }, { duration: 250 }).onfinish = () => fill.remove();
      ring.remove();
    };
  }

  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#themeBtn').setAttribute('aria-pressed', String(root.getAttribute('data-theme') === 'dark'));

  /* ================= انتخابگر رنگ اصلی ================= */
  const COLORS = ['#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#eab308'];

  function setPrimary(hex, persist = true) {
    root.style.setProperty('--primary', hex);
    const n = parseInt(hex.slice(1), 16);
    const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    root.style.setProperty('--on-primary', lum > 0.68 ? '#1b140e' : '#ffffff');
    $$('.swatch').forEach(s => s.classList.toggle('on', s.dataset.c.toLowerCase() === hex.toLowerCase()));
    $('#customColor').value = hex;
    if (persist) store.set('primary', hex);
  }

  (function initPicker() {
    const sw = $('#swatches');
    COLORS.forEach(c => {
      const b = document.createElement('button');
      b.className = 'swatch';
      b.style.setProperty('--c', c);
      b.dataset.c = c;
      b.setAttribute('aria-label', 'رنگ ' + c);
      b.addEventListener('click', () => setPrimary(c));
      sw.appendChild(b);
    });
    const picker = $('#picker'), btn = $('#pickerBtn');
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const open = picker.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', e => {
      if (!picker.contains(e.target)) { picker.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    $('#customColor').addEventListener('input', e => setPrimary(e.target.value));
    const saved = store.get('primary');
    setPrimary(/^#[0-9a-f]{6}$/i.test(saved || '') ? saved : COLORS[0], false);
  })();

  /* ================= نوار بالا و اسکرول‌اسپای ================= */
  (function initNav() {
    const nav = $('#nav'), links = $$('#navLinks a'), ind = $('#navInd');
    const secs = links.map(a => $(a.getAttribute('href')));
    let current = -1;

    function moveInd(a) {
      if (!a || getComputedStyle(ind).display === 'none') return;
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = `translateX(${a.offsetLeft}px)`;
    }
    function spy() {
      nav.classList.toggle('scrolled', scrollY > 10);
      const y = scrollY + innerHeight * 0.32;
      let idx = 0;
      secs.forEach((s, i) => { if (s && s.offsetTop <= y) idx = i; });
      if (idx !== current) {
        current = idx;
        links.forEach((a, i) => a.classList.toggle('active', i === idx));
        moveInd(links[idx]);
      }
    }
    addEventListener('scroll', spy, { passive: true });
    addEventListener('resize', () => { moveInd(links[current]); });
    spy();
    setTimeout(() => moveInd(links[current]), 400);
    document.fonts && document.fonts.ready.then(() => moveInd(links[current]));

    const burger = $('#burger');
    burger.addEventListener('click', e => {
      e.stopPropagation();
      const o = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(o));
    });
    links.forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
    document.addEventListener('click', e => { if (!nav.contains(e.target)) nav.classList.remove('open'); });
  })();

  /* ================= نمایش تدریجی هنگام اسکرول ================= */
  (function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(e => io.observe(e));
  })();

  /* ================= اسلایدر سه‌بعدی (قابل درگ) ================= */
  function Carousel(rootEl, opt) {
    const o = Object.assign({ spread: .62, rotate: 42, depth: 170, scaleDrop: .1, visible: 3, fade: .3 }, opt);
    const stage = $('.carousel__stage', rootEl);
    const slides = [...stage.children];
    const n = slides.length;
    const dotsEl = $('[data-dots]', rootEl);
    let pos = 0, target = 0, w = 0, raf = null;
    let dragging = false, moved = 0, startX = 0, startPos = 0, samples = [];

    const dots = slides.map((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'اسلاید ' + faD(i + 1));
      b.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(b);
      return b;
    });

    const wrap = d => d - n * Math.round(d / n);
    const measure = () => { w = slides[0].offsetWidth; };

    function render() {
      slides.forEach((s, i) => {
        const d = wrap(i - pos);
        const a = Math.abs(d);
        // سایت راست‌به‌چپ است؛ اسلاید بعدی سمت چپ قرار می‌گیرد
        const x = -d * w * o.spread;
        const z = -Math.min(a, o.visible) * o.depth;
        const ry = clamp(d, -1, 1) * o.rotate;
        const sc = 1 - Math.min(a, o.visible) * o.scaleDrop;
        const edge = clamp((o.visible + .5 - a) * 2, 0, 1);
        const op = Math.max(0, 1 - Math.max(0, a - 1) * o.fade) * edge;
        s.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${ry}deg) scale(${sc})`;
        s.style.opacity = op.toFixed(3);
        s.style.zIndex = 100 - Math.round(a * 10);
        s.style.pointerEvents = op < .05 ? 'none' : '';
        s.classList.toggle('is-active', a < .5);
      });
      const cur = ((Math.round(pos) % n) + n) % n;
      dots.forEach((b, i) => b.classList.toggle('on', i === cur));
    }

    function tick() {
      if (dragging) { raf = null; return; }
      const diff = target - pos;
      if (Math.abs(diff) < .0008) { pos = target; render(); raf = null; return; }
      pos += diff * (reduced ? 1 : .13);
      render();
      raf = requestAnimationFrame(tick);
    }
    const run = () => { if (!raf) raf = requestAnimationFrame(tick); };

    function goTo(i) {
      const base = Math.round(pos);
      const cur = ((base % n) + n) % n;
      target = base + wrap(i - cur);
      run();
    }
    const step = k => { target = Math.round(pos) + k; run(); };

    stage.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; moved = 0; startX = e.clientX; startPos = pos;
      samples = [{ t: performance.now(), x: e.clientX }];
      stage.classList.add('dragging');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      pos = startPos + dx / (w * o.spread);   // تا زمانی که رها نشده، حرکت پیوسته است
      const t = performance.now();
      samples.push({ t, x: e.clientX });
      samples = samples.filter(s => t - s.t < 120);
      render();
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('dragging');
      let v = 0;
      if (samples.length > 1) {
        const a = samples[0], b = samples[samples.length - 1];
        if (b.t > a.t) v = (b.x - a.x) / (b.t - a.t) / (w * o.spread);  // اسلاید در میلی‌ثانیه
      }
      target = Math.round(pos + clamp(v * 260, -n, n));
      run();
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('click', e => {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); return; }
      const s = e.target.closest('.slide');
      if (s && !s.classList.contains('is-active')) goTo(slides.indexOf(s));
    }, true);
    stage.addEventListener('dragstart', e => e.preventDefault());

    $('[data-prev]', rootEl).addEventListener('click', () => step(-1));
    $('[data-next]', rootEl).addEventListener('click', () => step(1));
    rootEl.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { step(1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { step(-1); e.preventDefault(); }
    });

    addEventListener('resize', () => { measure(); render(); });
    measure(); render();
    // محاسبه مجدد پس از بارگذاری کامل فونت/تصاویر
    addEventListener('load', () => { measure(); render(); });
  }

  /* ================= نظرات (۸ دیدگاه تصادفی) ================= */
  (function initReviews() {
    const data = [
      ['سارا احمدی', 'دانشجوی مهندسی کامپیوتر', 5, 'قبل از دوره فقط چند ابزار رو سطحی می‌شناختم، ولی الان می‌تونم یک اپلیکیشن کامل رو از صفر طراحی کنم. تمرین‌ها و پروژه‌ها واقعاً کاربردی بودن.'],
      ['محمدرضا رضایی', 'برنامه‌نویس فرانت‌اند', 5, 'به عنوان کسی که کد می‌زد، همیشه توی طراحی ضعف داشتم. این دوره دیدم رو نسبت به فاصله‌گذاری، رنگ و تایپوگرافی کاملاً عوض کرد.'],
      ['نیلوفر کریمی', 'دانش‌آموز دوازدهم', 4, 'توضیحات خیلی ساده و قدم‌به‌قدم بود و حتی من که تازه شروع کرده بودم بدون مشکل پیش رفتم. دوست داشتم تمرین‌های بیشتری هم داشته باشه.'],
      ['علی حسینی', 'توسعه‌دهنده اندروید', 5, 'بخش Auto Layout و کامپوننت‌ها عالی بود. سرعت طراحی‌م چند برابر شد و تحویل کار به تیم توسعه خیلی راحت‌تر شده.'],
      ['مهسا صادقی', 'فریلنسر و طراح وب', 5, 'با پروژه‌های دوره تونستم نمونه‌کار قوی بسازم و دو تا پروژه جدید هم گرفتم. مثال‌ها به‌روز و دقیقاً مطابق نیاز بازاره.'],
      ['پارسا موسوی', 'مدیر محصول', 4, 'برای اینکه با تیم طراحی بهتر هماهنگ بشم دوره رو دیدم و خیلی کمک کرد. زبان مدرس روان و حرفه‌ایه و مفاهیم UX رو خوب جا انداخت.'],
      ['الهام نجفی', 'طراح گرافیک', 5, 'انتقال از طراحی گرافیک به رابط کاربری برام ترسناک بود، اما چرخه یادگیری دوره کمکم کرد قدم‌به‌قدم و مطمئن جلو برم.'],
      ['امیرحسین کاظمی', 'بنیان‌گذار استارتاپ', 5, 'محصول خودمون رو با کمک همین دوره طراحی کردیم و بازخورد کاربران خیلی بهتر از قبل شد. پیشنهادش می‌کنم به همه‌ی تیم‌های کوچک.']
    ];
    const stage = $('#reviewsStage');
    shuffle(data).forEach(([name, role, rate, text]) => {
      const el = document.createElement('article');
      el.className = 'slide rcard card';
      el.dir = 'rtl';
      const stars = Array.from({ length: 5 }, (_, i) => `<span class="${i < rate ? '' : 'off'}">${starSvg}</span>`).join('');
      el.innerHTML = `<div class="stars" role="img" aria-label="امتیاز ${faD(rate)} از ۵">${stars}</div>
        <p></p>
        <footer><img alt="" width="54" height="54"><div><strong></strong><span></span></div></footer>`;
      $('p', el).textContent = '«' + text + '»';
      $('strong', el).textContent = name;
      $('span', el).textContent = role;
      $('img', el).src = makeAvatar(randInt(0, 359));
      $('img', el).alt = name;
      stage.appendChild(el);
    });
    Carousel($('#reviewsCarousel'), { spread: 1.06, rotate: 0, depth: 110, scaleDrop: .08, visible: 2, fade: .5 });
  })();

  Carousel($('#projectsCarousel'), { spread: .6, rotate: 44, depth: 190, scaleDrop: .1, visible: 3, fade: .28 });

  /* ================= مهارت‌ها ================= */
  (function initSkills() {
    const dv = (n, v) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${n}/${n}-${v}.svg`;
    const groups = [
      ['طراحی و رابط کاربری', [
        ['فیگما', dv('figma', 'original'), 95, 'F'],
        ['فتوشاپ', dv('photoshop', 'plain'), 85, 'Ps'],
        ['ایلاستریتور', dv('illustrator', 'plain'), 80, 'Ai'],
        ['ادوبی XD', dv('xd', 'plain'), 85, 'Xd']
      ]],
      ['توسعه فرانت‌اند', [
        ['HTML5', dv('html5', 'plain'), 90, 'H'],
        ['CSS3', dv('css3', 'plain'), 90, 'C'],
        ['جاوااسکریپت', dv('javascript', 'plain'), 80, 'JS'],
        ['ری‌اکت', dv('react', 'original'), 75, 'R'],
        ['Tailwind CSS', dv('tailwindcss', 'original'), 80, 'T']
      ]],
      ['ابزارهای همکاری', [
        ['Git', dv('git', 'plain'), 75, 'G'],
        ['GitHub', dv('github', 'original'), 80, 'GH'],
        ['VS Code', dv('vscode', 'plain'), 85, 'VS']
      ]]
    ];
    const grid = $('#skillsGrid');
    groups.forEach(([title, items]) => {
      const g = document.createElement('div');
      g.className = 'skill-group card reveal';
      g.innerHTML = `<h3></h3>`;
      $('h3', g).textContent = title;
      items.forEach(([name, icon, pct, fb]) => {
        const s = document.createElement('div');
        s.className = 'skill';
        s.dataset.pct = pct;
        s.innerHTML = `<div class="skill__row"><img alt="" width="28" height="28" loading="lazy"><span></span><b class="skill__pct">٪۰</b></div><div class="bar"><i></i></div>`;
        const img = $('img', s);
        img.src = icon;
        img.onerror = () => { const f = document.createElement('span'); f.className = 'skill__fb'; f.textContent = fb; img.replaceWith(f); };
        $('.skill__row span', s).textContent = name;
        g.appendChild(s);
      });
      grid.appendChild(g);
    });

    const fill = el => {
      const pct = +el.dataset.pct, label = $('.skill__pct', el), bar = $('.bar i', el);
      bar.style.width = pct + '%';
      if (reduced) { label.textContent = '٪' + faD(pct); return; }
      const t0 = performance.now(), dur = 1400;
      (function f(t) {
        const p = clamp((t - t0) / dur, 0, 1);
        label.textContent = '٪' + faD(Math.round(pct * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(f);
      })(t0);
    };
    const els = $$('.skill', grid);
    if (!('IntersectionObserver' in window)) { els.forEach(fill); return; }
    const io = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting) { fill(en.target); io.unobserve(en.target); } });
    }, { threshold: .6 });
    els.forEach(e => io.observe(e));
  })();

  /* ================= چرخه یادگیری (storytelling با اسکرول) ================= */
  (function initCycle() {
    const sec = $('#cycle'), prog = $('#cycProg'), gNodes = $('#cycNodes');
    const panels = $$('.cyc-panel'), titleEl = $('#cycTitle'), countEl = $('#cycCount');
    const titles = ['دیدن ویدئو', 'انجام تمرین', 'انجام پروژه', 'رفع مشکل', 'ارزیابی'];
    const NS = 'http://www.w3.org/2000/svg';
    const C = 2 * Math.PI * 150, cx = 230, cy = 230, R = 150;
    prog.style.strokeDasharray = C;
    prog.style.strokeDashoffset = C;

    const nodes = titles.map((t, i) => {
      const ang = (-90 + i * 72) * Math.PI / 180;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'cyc-node');
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', cx + R * Math.cos(ang));
      c.setAttribute('cy', cy + R * Math.sin(ang));
      c.setAttribute('r', 30);
      const tx = document.createElementNS(NS, 'text');
      tx.setAttribute('x', cx + R * Math.cos(ang));
      tx.setAttribute('y', cy + R * Math.sin(ang));
      tx.textContent = faD(i + 1);
      g.append(c, tx);
      gNodes.appendChild(g);
      return g;
    });

    let last = -1, ticking = false;
    function update() {
      ticking = false;
      const r = sec.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = clamp(-r.top / total, 0, 1);
      prog.style.strokeDashoffset = C * (1 - p);
      const step = Math.min(4, Math.floor(p * 5));
      if (step === last) return;
      last = step;
      nodes.forEach((n, i) => { n.classList.toggle('is-done', i < step); n.classList.toggle('is-active', i === step); });
      panels.forEach((pn, i) => pn.classList.toggle('is-active', i === step));
      titleEl.textContent = titles[step];
      countEl.textContent = `مرحله ${faD(step + 1)} از ۵`;
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
  })();

  /* ================= قیمت و فروش ================= */
  (function initPricing() {
    const final = Math.round(CONFIG.price * (100 - CONFIG.discountPercent) / 100);
    const inst = Math.round(final / CONFIG.installments / 1000) * 1000;
    $('#priceOld').textContent = fmt(CONFIG.price) + ' تومان';
    $('#priceFinal').textContent = fmt(final);
    $('#discBadge').textContent = faD(CONFIG.discountPercent) + '٪ تخفیف';
    $('#instText').textContent = `${faD(CONFIG.installments)} قسط ماهانه — هر قسط ${fmt(inst)} تومان`;

    const methodName = { gateway: 'درگاه پرداخت مستقیم', card: 'کارت به کارت', installment: 'پرداخت اقساطی' };
    const method = () => $('input[name="pay"]:checked').value;
    const amountToday = m => (m === 'installment' ? inst : final);
    const refreshToday = () => { $('#payToday').textContent = fmt(amountToday(method())) + ' تومان'; };
    $$('input[name="pay"]').forEach(r => r.addEventListener('change', refreshToday));
    refreshToday();

    // شمارش معکوس؛ همیشه ۲۴ ساعت بعد از ورود کاربر
    const dateFmt = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    let deadline = Date.now() + 24 * 3600 * 1000;
    const setDate = () => { $('#cdDate').textContent = dateFmt.format(deadline); };
    setDate();
    function cd() {
      let ms = deadline - Date.now();
      if (ms <= 0) { deadline = Date.now() + 24 * 3600 * 1000; ms = deadline - Date.now(); setDate(); }
      const s = Math.floor(ms / 1000);
      $('#cdH').textContent = pad2(Math.floor(s / 3600));
      $('#cdM').textContent = pad2(Math.floor((s % 3600) / 60));
      $('#cdS').textContent = pad2(s % 60);
    }
    cd();
    setInterval(cd, 1000);

    const dlg = $('#confirmDlg');
    $('#buyBtn').addEventListener('click', () => {
      const m = method();
      $('#confirmText').textContent = `روش پرداخت: ${methodName[m]} — مبلغ قابل پرداخت: ${fmt(amountToday(m))} تومان`;
      dlg.showModal();
    });
    $('#confirmNo').addEventListener('click', () => dlg.close());
    $('#confirmYes').addEventListener('click', () => {
      const m = method();
      dlg.close();
      const url = CONFIG.checkout[m];
      if (url && url !== '#') { location.href = url; return; }
      toast('در حال انتقال به مرحله پرداخت...');
    });
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  })();

  /* ================= سایر دوره‌های مدرس ================= */
  (function initCourses() {
    const titles = [
      'طراحی تجربه کاربری (UX) از صفر', 'دوره جامع HTML و CSS', 'جاوااسکریپت مدرن برای طراحان', 'ری‌اکت برای طراحان رابط کاربری',
      'ساخت سیستم طراحی (Design System)', 'انیمیشن در رابط کاربری', 'تیلویند سی‌اس‌اس کاربردی', 'طراحی اپلیکیشن موبایل',
      'پروتوتایپ پیشرفته در فیگما', 'اصول رنگ و تایپوگرافی', 'طراحی ریسپانسیو و Auto Layout', 'ساخت پورتفولیو و ورود به بازار کار'
    ];
    const grid = $('#coursesGrid');
    shuffle(titles).slice(0, 8).forEach(t => {
      const price = randInt(18, 70) * 50000;
      const disc = randInt(2, 10) * 5;
      const fin = Math.round(price * (100 - disc) / 100 / 1000) * 1000;
      const rate = (rand(4.2, 5)).toFixed(1);
      const el = document.createElement('article');
      el.className = 'course card reveal';
      el.innerHTML = `<img class="course__cover" alt="" width="640" height="400" loading="lazy">
        <div class="course__body">
          <h3></h3>
          <div class="course__teacher"><img alt="" width="34" height="34" loading="lazy"><span></span></div>
          <div class="course__meta"><span class="course__rate">${starSvg}<span></span></span></div>
          <div class="course__price"><del></del><span class="badge"></span><strong></strong></div>
        </div>`;
      const cover = $('.course__cover', el);
      cover.src = makeCover(randInt(0, 359));
      cover.alt = t;
      $('h3', el).textContent = t;
      const av = $('.course__teacher img', el);
      av.src = CONFIG.instructorImg;
      av.onerror = () => { av.src = makeAvatar(randInt(0, 359)); };
      $('.course__teacher span', el).textContent = CONFIG.instructorName;
      $('.course__rate span', el).textContent = faD(rate.replace('.', '٫'));
      $('del', el).textContent = fmt(price);
      $('.badge', el).textContent = faD(disc) + '٪';
      $('strong', el).textContent = fmt(fin) + ' تومان';
      grid.appendChild(el);
    });
    // کارت‌های تازه ساخته‌شده را به ناظر نمایش اضافه می‌کنیم
    const els = $$('.course', grid);
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .1 });
    els.forEach(e => io.observe(e));
  })();

  // کارت‌های مهارت که با JS ساخته شده‌اند هم باید نمایش داده شوند
  (function revealDynamic() {
    const els = $$('.skill-group');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .1 });
    els.forEach(e => io.observe(e));
  })();

  /* ================= ورود / ثبت‌نام و خبرنامه ================= */
  (function initForms() {
    const dlg = $('#loginDlg');
    $('#loginBtn').addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    $('#loginForm').addEventListener('submit', e => {
      e.preventDefault();
      dlg.close();
      toast('کد تأیید برای شما ارسال شد.');
      e.target.reset();
    });
    $('#newsForm').addEventListener('submit', e => {
      e.preventDefault();
      toast('عضویت شما در خبرنامه ثبت شد.');
      e.target.reset();
    });
  })();
})();
