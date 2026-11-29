/* =========================================================
   Figma Landing Page — script.js  (v1.0.0)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- helpers ---------- */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const faNum = (n) => Number(n).toLocaleString('fa-IR');

  const root = document.documentElement;

  function hexToRgb(hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function shade(hex, percent) {
    const { r, g, b } = hexToRgb(hex);
    const f = (v) => Math.round(clamp(v + (percent / 100) * 255, 0, 255));
    return '#' + [f(r), f(g), f(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* =========================================================
     1) تم دارک / لایت با افکت موج آب
     ========================================================= */
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) root.dataset.theme = savedTheme;

  $('#themeToggle').addEventListener('click', (e) => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const bg = next === 'dark' ? '#080d1a' : '#ffffff';
    const x = e.clientX, y = e.clientY;

    const ripple = document.createElement('span');
    ripple.className = 'theme-ripple';
    ripple.style.background = bg;
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.width = '0px';
    ripple.style.height = '0px';
    document.body.appendChild(ripple);

    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.5;

    ripple.animate(
      [{ width: '0px', height: '0px' }, { width: radius * 2 + 'px', height: radius * 2 + 'px' }],
      { duration: 680, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
    );

    setTimeout(() => {
      root.dataset.theme = next;
      localStorage.setItem('theme', next);
    }, 340);

    setTimeout(() => {
      ripple.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, fill: 'forwards' })
        .onfinish = () => ripple.remove();
    }, 660);
  });

  /* =========================================================
     2) انتخابگر رنگ اصلی
     ========================================================= */
  const swatches = $$('.cp-swatch');

  function setAccent(hex, save) {
    root.style.setProperty('--accent', hex);
    const { r, g, b } = hexToRgb(hex);
    root.style.setProperty('--accent-rgb', `${r},${g},${b}`);
    root.style.setProperty('--accent-dark', shade(hex, -16));
    swatches.forEach((s) => s.classList.toggle('active', s.dataset.color === hex));
    if (save) localStorage.setItem('accent', hex);
  }

  setAccent(localStorage.getItem('accent') || '#f97316', false);

  swatches.forEach((s) => s.addEventListener('click', () => setAccent(s.dataset.color, true)));

  const cp = $('#colorPicker');
  $('#cpToggle').addEventListener('click', (e) => {
    e.stopPropagation();
    cp.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!cp.contains(e.target)) cp.classList.remove('open');
  });

  /* =========================================================
     3) نوار بالا: پیشرفت اسکرول، لینک فعال، منو موبایل
     ========================================================= */
  const navToggle = $('#navToggle');
  const navLinksEl = $('#navLinks');
  navToggle.addEventListener('click', () => navLinksEl.classList.toggle('open'));
  $$('.nav-link').forEach((a) =>
    a.addEventListener('click', () => navLinksEl.classList.remove('open'))
  );

  const sections = $$('section[id]');
  const progressBar = $('#scrollProgress');

  function onScrollUI() {
    const docH = document.documentElement.scrollHeight - innerHeight;
    const p = docH > 0 ? (scrollY / docH) * 100 : 0;
    progressBar.style.width = p + '%';

    const y = scrollY + 140;
    let current = sections[0] ? sections[0].id : 'hero';
    sections.forEach((sec) => {
      if (sec.offsetTop <= y) current = sec.id;
    });
    $$('.nav-link').forEach((a) =>
      a.classList.toggle('active', a.getAttribute('href') === '#' + current)
    );
  }

  /* =========================================================
     4) اسلایدر سه‌بعدی نمونه‌کارها
     ========================================================= */
  const projectImages = [
    'https://www.daneshjooyar.com/wp-content/uploads/2026/10/Social-Media-Dark.png',
    'https://www.daneshjooyar.com/wp-content/uploads/2026/08/landing-page-dark-violet-thumbnail.png',
    'https://www.daneshjooyar.com/wp-content/uploads/2025/10/landing-page-light-orange-thumbnail.png',
    'https://www.daneshjooyar.com/wp-content/uploads/2026/10/Social-Media-Light.png',
    'https://www.daneshjooyar.com/wp-content/uploads/2025/10/Wheather-App-Figma-Course.png',
    'https://www.daneshjooyar.com/wp-content/uploads/2025/10/Dashboard-Mockup.png',
    'https://www.daneshjooyar.com/wp-content/uploads/2021/04/Ios-App-Mockup.png'
  ];

  const stage = $('#stage3d');
  const dots3d = $('#dots3d');

  projectImages.forEach((src, i) => {
    const slide = document.createElement('div');
    slide.className = 'slide3d';
    slide.innerHTML = `<img src="${src}" alt="نمونه پروژه ${i + 1}" loading="lazy" draggable="false">`;
    stage.appendChild(slide);
  });

  let pos3d = 0;
  let maxIndex = projectImages.length - 1;

  projectImages.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'sdot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'اسلاید ' + (i + 1));
    d.addEventListener('click', () => {
      pos3d = i;
      stage.classList.add('smooth');
      render3d();
      setTimeout(() => stage.classList.remove('smooth'), 600);
    });
    dots3d.appendChild(d);
  });

  function render3d() {
    const children = Array.from(stage.children);
    children.forEach((el, i) => {
      const off = i - pos3d;
      const abs = Math.abs(off);

      if (abs > 3.6) {
        el.style.opacity = '0';
        el.style.transform = 'translate(-50%,-50%) translate3d(0,0,-900px) scale(.4)';
        el.style.zIndex = '0';
        return;
      }

      const x = off * 52;
      const z = -abs * 195;
      const ry = off * -38;
      const sc = 1 - Math.min(abs, 3) * 0.07;
      const op = Math.max(0.07, 1 - abs * 0.3);

      el.style.transform =
        `translate(-50%,-50%) translate3d(${x}%,0,${z}px) rotateY(${ry}deg) scale(${sc})`;
      el.style.opacity = String(op);
      el.style.zIndex = String(100 - Math.round(abs * 10));
    });

    Array.from(dots3d.children).forEach((d, i) =>
      d.classList.toggle('active', Math.round(pos3d) === i)
    );
  }

  /* drag */
  let d3 = { active: false, startX: 0, startPos: 0, moved: false };

  stage.addEventListener('pointerdown', (e) => {
    d3.active = true;
    d3.moved = false;
    d3.startX = e.clientX;
    d3.startPos = pos3d;
    stage.classList.add('grabbing');
    stage.classList.remove('smooth');
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!d3.active) return;
    const dx = e.clientX - d3.startX;
    if (Math.abs(dx) > 4) d3.moved = true;
    const step = Math.max(160, stage.clientWidth * 0.42);
    pos3d = clamp(d3.startPos + (-dx) / step, -0.7, maxIndex + 0.7);
    render3d();
  });

  function endDrag3d() {
    if (!d3.active) return;
    d3.active = false;
    stage.classList.remove('grabbing');
    stage.classList.add('smooth');
    pos3d = clamp(Math.round(pos3d), 0, maxIndex);
    render3d();
    setTimeout(() => stage.classList.remove('smooth'), 600);
  }
  stage.addEventListener('pointerup', endDrag3d);
  stage.addEventListener('pointercancel', endDrag3d);
  stage.addEventListener('pointerleave', () => { if (d3.active) endDrag3d(); });

  $('#next3d').addEventListener('click', () => {
    pos3d = clamp(Math.round(pos3d) + 1, 0, maxIndex);
    stage.classList.add('smooth');
    render3d();
    setTimeout(() => stage.classList.remove('smooth'), 600);
  });
  $('#prev3d').addEventListener('click', () => {
    pos3d = clamp(Math.round(pos3d) - 1, 0, maxIndex);
    stage.classList.add('smooth');
    render3d();
    setTimeout(() => stage.classList.remove('smooth'), 600);
  });

  render3d();

  /* =========================================================
     5) اسلایدر نظرات
     ========================================================= */
  const reviews = [
    { name: 'سارا محمدی', role: 'دانشجوی گرافیک', rate: 5, img: 12,
      text: 'قبل از این دوره چند بار فیگما رو باز کرده بودم و بی‌خیال شدم. اینجا بالاخره فهمیدم باید از کجا شروع کنم و چطور تمرین کنم.' },
    { name: 'علی رضایی', role: 'برنامه‌نویس فرانت‌اند', rate: 5, img: 33,
      text: 'به عنوان توسعه‌دهنده، همیشه با طراح‌ها مشکل داشتم. حالا خودم می‌تونم طرح‌ها رو درست بخونم و حتی اصلاح کنم. ارزشش رو داشت.' },
    { name: 'نگار کریمی', role: 'طراح تازه‌کار', rate: 4, img: 45,
      text: 'بخش پروژه‌محور دوره عالیه. اولین نمونه‌کار واقعی‌مو همین‌جا ساختم و تونستم فریلنس بگیرم.' },
    { name: 'محمد حسینی', role: 'صاحب کسب‌وکار کوچک', rate: 5, img: 51,
      text: 'برای سایت خودم می‌خواستم و فکر نمی‌کردم بتونم خودم طراحی کنم. الان طرح اولیه سایتم رو خودم زدم.' },
    { name: 'الهام نوری', role: 'دانشجوی معماری', rate: 5, img: 26,
      text: 'آموزش‌ها بدون حاشیه و مستقیم‌ان. هر ویدئو یه نکته کاربردی داره که همون روز می‌تونی استفاده کنی.' },
    { name: 'رضا شریفی', role: 'طراح UI', rate: 4, img: 60,
      text: 'بخش سیستم دیزاین و کامپوننت‌ها برام خیلی کاربردی بود. روش کارم رو منظم‌تر کرد.' },
    { name: 'مریم اکبری', role: 'مدیر محصول', rate: 5, img: 20,
      text: 'حتی برای کسی که طراح نیست هم مفیده. حالا بهتر می‌تونم با تیم طراحی حرف بزنم.' },
    { name: 'امیر قاسمی', role: 'دانش‌آموز', rate: 5, img: 15,
      text: 'فکر می‌کردم سخته ولی مسیر دوره خیلی روونه. تمرین‌ها قدم‌به‌قدم جلو می‌برن.' }
  ];

  const track = $('#ttrack');
  const tdots = $('#tdots');

  reviews.forEach((r) => {
    const card = document.createElement('article');
    card.className = 'tcard';
    card.innerHTML = `
      <div class="tcard-head">
        <img src="https://i.pravatar.cc/120?img=${r.img}" alt="${r.name}" loading="lazy" draggable="false">
        <div>
          <div class="tcard-name">${r.name}</div>
          <div class="tcard-role">${r.role}</div>
        </div>
      </div>
      <div class="stars" aria-label="امتیاز ${r.rate} از ۵">${'★'.repeat(r.rate)}${'☆'.repeat(5 - r.rate)}</div>
      <p>${r.text}</p>`;
    track.appendChild(card);
  });

  let tpos = 0;
  let tMax = 0;

  function visibleCards() {
    const wrap = $('#tslider').clientWidth;
    const cardW = track.children[0].getBoundingClientRect().width + 20;
    return Math.max(1, Math.floor(wrap / cardW));
  }
  function buildDotsT() {
    tdots.innerHTML = '';
    for (let i = 0; i <= tMax; i++) {
      const d = document.createElement('button');
      d.className = 'sdot' + (i === Math.round(tpos) ? ' active' : '');
      d.setAttribute('aria-label', 'صفحه ' + (i + 1));
      d.addEventListener('click', () => {
        tpos = i;
        renderT();
      });
      tdots.appendChild(d);
    }
  }
  function renderT() {
    if (!track.children.length) return;
    const gap = 20;
    const cardW = track.children[0].getBoundingClientRect().width;
    const step = cardW + gap;
    tMax = Math.max(0, track.children.length - visibleCards());
    tpos = clamp(tpos, 0, tMax);
    track.style.transform = `translate3d(${-tpos * step}px,0,0)`;
    Array.from(tdots.children).forEach((d, i) =>
      d.classList.toggle('active', i === Math.round(tpos))
    );
  }

  let dT = { active: false, startX: 0, startPos: 0, moved: false };

  track.addEventListener('pointerdown', (e) => {
    dT.active = true;
    dT.moved = false;
    dT.startX = e.clientX;
    dT.startPos = tpos;
    track.classList.add('grabbing');
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (!dT.active) return;
    const dx = e.clientX - dT.startX;
    if (Math.abs(dx) > 4) dT.moved = true;
    const cardW = track.children[0].getBoundingClientRect().width + 20;
    tpos = clamp(dT.startPos + (-dx) / cardW, -0.8, tMax + 0.8);
    const step = cardW;
    track.style.transform = `translate3d(${-tpos * step}px,0,0)`;
  });
  function endDragT() {
    if (!dT.active) return;
    dT.active = false;
    track.classList.remove('grabbing');
    tpos = clamp(Math.round(tpos), 0, tMax);
    renderT();
  }
  track.addEventListener('pointerup', endDragT);
  track.addEventListener('pointercancel', endDragT);
  track.addEventListener('pointerleave', () => { if (dT.active) endDragT(); });

  $('#tnext').addEventListener('click', () => { tpos = clamp(Math.round(tpos) + 1, 0, tMax); renderT(); });
  $('#tprev').addEventListener('click', () => { tpos = clamp(Math.round(tpos) - 1, 0, tMax); renderT(); });

  setTimeout(() => { buildDotsT(); renderT(); }, 60);

  /* =========================================================
     6) دوره‌های تصادفی مدرس
     ========================================================= */
  const coursePool = [
    { t: 'دوره جامع طراحی اپلیکیشن موبایل با فیگما', p: 1980000, d: 40, r: 4.9 },
    { t: 'مسترکلاس طراحی داشبورد و پنل مدیریت', p: 2450000, d: 35, r: 4.8 },
    { t: 'طراحی رابط کاربری فروشگاه اینترنتی', p: 1650000, d: 45, r: 4.7 },
    { t: 'اصول تایپوگرافی و رنگ در رابط کاربری', p: 1250000, d: 30, r: 4.8 },
    { t: 'پروتوتایپ تعاملی و انیمیشن در فیگما', p: 1750000, d: 40, r: 4.9 },
    { t: 'طراحی سیستم دیزاین و کتابخانه کامپوننت', p: 2150000, d: 25, r: 4.6 }
  ];

  const coursesGrid = $('#coursesGrid');
  const shuffled = [...coursePool].sort(() => Math.random() - 0.5).slice(0, 4);

  shuffled.forEach((c, i) => {
    const final = Math.round((c.p * (100 - c.d)) / 100);
    const seed = Math.random().toString(36).slice(2, 9);
    const card = document.createElement('article');
    card.className = 'course-card card';
    card.innerHTML = `
      <div class="course-thumb">
        <img src="https://picsum.photos/seed/${seed}/640/400" alt="${c.t}" loading="lazy">
        <span class="course-off">${faNum(c.d)}٪ تخفیف</span>
      </div>
      <div class="course-body">
        <h3 class="course-title">${c.t}</h3>
        <div class="course-teacher">
          <img src="https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg" alt="حامد مودی" loading="lazy">
          <span>حامد مودی</span>
        </div>
        <div class="course-rating">★ <span>${c.r.toLocaleString('fa-IR')}</span></div>
        <div class="course-price">
          <del>${faNum(c.p)}</del>
          <strong>${faNum(final)} تومان</strong>
        </div>
      </div>`;
    coursesGrid.appendChild(card);
  });

  /* =========================================================
     7) مهارت‌ها با نوار پیشرفت + IntersectionObserver
     ========================================================= */
  const I = {
    figma: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h4v6H8a3 3 0 0 1 0-6z"/><path d="M12 2h4a3 3 0 0 1 0 6h-4z"/><path d="M8 8h4v6H8a3 3 0 0 1 0-6z"/><circle cx="15" cy="11" r="3"/><path d="M8 14h4v3a3 3 0 1 1-4-3z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    color: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7s6 6.2 6 10.1a6 6 0 1 1-12 0c0-3.9 6-10.1 6-10.1z"/></svg>',
    type: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 5h14M12 5v14M9 19h6"/></svg>',
    proto: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg>',
    motion: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
    ux: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
    research: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    team: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.8 19a6.2 6.2 0 0 1 12.4 0"/><circle cx="17.5" cy="9" r="2.4"/><path d="M17 14.2a5 5 0 0 1 4.2 4.8"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6l-5 6 5 6M16 6l5 6-5 6"/></svg>',
    pen: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7-4-4-7 7-1 5z"/><path d="M15 8l1-1a2.8 2.8 0 0 1 4 4l-1 1"/></svg>'
  };

  const skillGroups = [
    {
      title: 'ابزارهای طراحی',
      items: [
        { n: 'فیگما (Figma)', p: 96, i: 'figma' },
        { n: 'کامپوننت و Auto Layout', p: 92, i: 'grid' },
        { n: 'پروتوتایپ تعاملی', p: 88, i: 'proto' },
        { n: 'انیمیشن و Smart Animate', p: 80, i: 'motion' }
      ]
    },
    {
      title: 'مهارت‌های طراحی',
      items: [
        { n: 'تایپوگرافی و سلسله‌مراتب', p: 94, i: 'type' },
        { n: 'تئوری رنگ و پالت', p: 90, i: 'color' },
        { n: 'طراحی سیستم دیزاین', p: 86, i: 'pen' },
        { n: 'طراحی واکنش‌گرا', p: 89, i: 'grid' }
      ]
    },
    {
      title: 'تجربه کاربری و همکاری',
      items: [
        { n: 'تفکر UX و User Flow', p: 87, i: 'ux' },
        { n: 'تحقیق و مصاحبه کاربر', p: 78, i: 'research' },
        { n: 'همکاری با تیم توسعه', p: 91, i: 'code' },
        { n: 'ارائه و دفاع از طرح', p: 84, i: 'chat' }
      ]
    }
  ];

  const skillsWrap = $('#skillsGrid');

  skillGroups.forEach((g) => {
    const box = document.createElement('div');
    box.className = 'skill-group card';
    box.innerHTML = `<h4>${g.title}</h4>`;
    g.items.forEach((s) => {
      const row = document.createElement('div');
      row.className = 'skill-item';
      row.innerHTML = `
        <div class="skill-top">
          <span class="skill-name">${I[s.i] || ''}<span>${s.n}</span></span>
          <span class="skill-pct" data-target="${s.p}">۰٪</span>
        </div>
        <div class="skill-bar"><div class="skill-fill" data-target="${s.p}"></div></div>`;
      box.appendChild(row);
    });
    skillsWrap.appendChild(box);
  });

  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        $$('.skill-fill', entry.target).forEach((fill) => {
          fill.style.width = fill.dataset.target + '%';
        });
        $$('.skill-pct', entry.target).forEach((pct) => {
          const target = +pct.dataset.target;
          let cur = 0;
          const timer = setInterval(() => {
            cur += Math.max(1, Math.round(target / 34));
            if (cur >= target) { cur = target; clearInterval(timer); }
            pct.textContent = faNum(cur) + '٪';
          }, 32);
        });
        skillObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.25 }
  );

  $$('.skill-group').forEach((g) => skillObserver.observe(g));

  /* =========================================================
     8) چرخه یادگیری (اسکرول محور)
     ========================================================= */
  const journey = $('#journey');
  const ringFill = $('#ringFill');
  const C = 2 * Math.PI * 120;
  ringFill.style.strokeDasharray = C;
  ringFill.style.strokeDashoffset = C;

  const cycleNodes = $$('.cycle-node');
  const jSteps = $$('.jstep');
  let currentStep = -1;

  function updateJourney() {
    const rect = journey.getBoundingClientRect();
    const total = journey.offsetHeight - innerHeight;
    if (total <= 0) return;

    const p = clamp(-rect.top / total, 0, 1);
    ringFill.style.strokeDashoffset = C * (1 - p);

    const idx = clamp(Math.floor(p * 5), 0, 4);
    if (idx !== currentStep) {
      currentStep = idx;
      cycleNodes.forEach((n, i) => n.classList.toggle('on', i <= idx));
      jSteps.forEach((s, i) => s.classList.toggle('active', i === idx));
    }
  }

  /* =========================================================
     9) شمارش معکوس (همیشه ۲۴ ساعت آینده)
     ========================================================= */
  let deadline = Date.now() + 24 * 60 * 60 * 1000;
  const cdH = $('#cd-h'), cdM = $('#cd-m'), cdS = $('#cd-s');

  function tickCountdown() {
    let diff = deadline - Date.now();
    if (diff <= 0) {
      deadline = Date.now() + 24 * 60 * 60 * 1000;
      diff = 24 * 60 * 60 * 1000;
    }
    const total = Math.floor(diff / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    cdH.textContent = String(h).padStart(2, '0');
    cdM.textContent = String(m).padStart(2, '0');
    cdS.textContent = String(s).padStart(2, '0');
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* =========================================================
     10) مودال خرید
     ========================================================= */
  const buyModal = $('#buyModal');

  function openModal() {
    buyModal.classList.add('show');
    buyModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    buyModal.classList.remove('show');
    buyModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  $('#buyBtn').addEventListener('click', openModal);
  $('#cancelBuy').addEventListener('click', closeModal);
  buyModal.addEventListener('click', (e) => { if (e.target === buyModal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  $('#confirmBuy').addEventListener('click', () => {
    closeModal();
    const method = document.querySelector('input[name="pay"]:checked').value;
    const label = method === 'installment' ? 'پرداخت اقساطی' : method === 'card' ? 'کارت به کارت' : 'درگاه پرداخت';
    toast('در حال انتقال به ' + label + ' …');
  });

  /* =========================================================
     11) خبرنامه
     ========================================================= */
  $('#newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    e.target.reset();
    toast('عضویت شما با موفقیت ثبت شد ✅');
  });

  /* =========================================================
     12) حلقه اسکرول + ریسایز
     ========================================================= */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollUI();
      updateJourney();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    onScrollUI();
    updateJourney();
    render3d();
    buildDotsT();
    renderT();
  });

  window.addEventListener('load', () => {
    onScrollUI();
    updateJourney();
    render3d();
    buildDotsT();
    renderT();
  });

  onScrollUI();
  updateJourney();
})();