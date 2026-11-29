/* ==========================================================
   دوره جامع طراحی رابط کاربری با فیگما - اسکریپت صفحه
   ========================================================== */

// ---------- ابزارهای کمکی ----------
const fa = n => Number(n).toLocaleString('fa-IR');
const toman = n => `${fa(n)} تومان`;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const randomImg = (w, h) => `https://picsum.photos/seed/${Math.random().toString(36).slice(2, 9)}/${w}/${h}`;
const avatar = i => `https://i.pravatar.cc/120?img=${i}`;

// ---------- داده ها ----------
const INSTRUCTOR_IMG = 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg';
const SOCIALS = [
  { name: 'GitHub', icon: 'fa-brands fa-github', url: 'https://github.com/hamedmoody' },
  { name: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', url: 'https://www.linkedin.com/in/hamedmoody' },
  { name: 'Instagram', icon: 'fa-brands fa-instagram', url: 'https://www.instagram.com/hamedmoody' },
  { name: 'Telegram', icon: 'fa-brands fa-telegram', url: 'https://t.me/hamedmoody' },
  { name: 'X', icon: 'fa-brands fa-x-twitter', url: 'https://x.com/hamedmoody' }
];

const PROJECTS = [
  { title: 'داشبورد مدیریتی - حالت تاریک', img: 'https://www.daneshjooyar.com/wp-content/uploads/2026/10/Social-Media-Dark.png' },
  { title: 'لندینگ پیج - بنفش تیره', img: 'https://www.daneshjooyar.com/wp-content/uploads/2026/08/landing-page-dark-violet-thumbnail.png' },
  { title: 'لندینگ پیج - نارنجی روشن', img: 'https://www.daneshjooyar.com/wp-content/uploads/2025/10/landing-page-light-orange-thumbnail.png' },
  { title: 'پست شبکه اجتماعی - حالت روشن', img: 'https://www.daneshjooyar.com/wp-content/uploads/2026/10/Social-Media-Light.png' },
  { title: 'اپلیکیشن آب و هوا', img: 'https://www.daneshjooyar.com/wp-content/uploads/2025/10/Wheather-App-Figma-Course.png' },
  { title: 'داشبورد آنالیتیکس', img: 'https://www.daneshjooyar.com/wp-content/uploads/2025/10/Dashboard-Mockup.png' },
  { title: 'موکاپ اپلیکیشن iOS', img: 'https://www.daneshjooyar.com/wp-content/uploads/2021/04/Ios-App-Mockup.png' }
];

const REVIEW_NAMES = ['سارا احمدی', 'علی رضایی', 'مریم حسینی', 'امیرحسین کاظمی', 'نگار موسوی', 'پویا صادقی', 'فاطمه نوری', 'محمدرضا جعفری'];
const REVIEW_ROLES = ['دانشجوی گرافیک', 'طراح UI/UX', 'برنامه‌نویس فرانت‌اند', 'دانش‌آموز پایه دوازدهم', 'طراح محصول', 'کارآفرین دیجیتال', 'دانشجوی معماری', 'طراح گرافیک آزاد'];
const REVIEW_TEXTS = [
  'مثال‌های دوره کاملاً به‌روز بود و بعد از چند جلسه می‌توانستم یک صفحه اپلیکیشن واقعی را طراحی کنم.',
  'از صفر شروع کردم و الان سیستم طراحی خودم را در فیگما دارم. توضیحات مدرس خیلی روان و کاربردی بود.',
  'بخش Auto Layout و کامپوننت‌ها دیدگاه من را درباره طراحی ریسپانسیو کاملاً عوض کرد.',
  'پروژه‌های عملی دوره باعث شد پورتفولیوی خوبی برای کار گرفتن داشته باشم.',
  'تمرین‌ها و بازخوردها خیلی به من کمک کرد تا اشتباهاتم را سریع‌تر پیدا کنم.',
  'برای یک دانش‌آموز مثل من خیلی مفید بود؛ همه چیز ساده توضیح داده شده بود.',
  'حس کردم دوره با نیاز بازار همخوان است و ابزارهای واقعی حرفه‌ای را یاد گرفتم.',
  'قیمت دوره با محتوایی که دریافت کردم کاملاً منطقی بود. پیشنهاد می‌کنم حتماً ببینید.'
];

const COURSE_TITLES = [
  'طراحی UI با فیگما از صفر تا صد', 'طراحی وب‌سایت حرفه‌ای', 'اصول UX برای مبتدیان',
  'طراحی اپلیکیشن موبایل', 'ساخت سیستم طراحی (Design System)', 'پروتوتایپ تعاملی در فیگما',
  'طراحی داشبورد و دیتا ویژوال', 'اصول تایپوگرافی و رنگ در رابط کاربری'
];
const TEACHERS = [
  { name: 'حامد مودی', img: INSTRUCTOR_IMG },
  { name: 'نیلوفر کریمی', img: avatar(47) },
  { name: 'رضا اکبری', img: avatar(12) },
  { name: 'سپیده تقوی', img: avatar(32) }
];

const SKILL_GROUPS = [
  { title: 'پایه‌های طراحی', icon: 'fa-pen-ruler', skills: [
    { name: 'کار با ابزارهای فیگما', icon: 'fa-mouse-pointer', level: 95 },
    { name: 'Auto Layout و ریسپانسیو', icon: 'fa-table-columns', level: 90 },
    { name: 'کامپوننت و Variant', icon: 'fa-cubes', level: 88 }
  ]},
  { title: 'طراحی بصری', icon: 'fa-palette', skills: [
    { name: 'تایپوگرافی', icon: 'fa-font', level: 85 },
    { name: 'سیستم رنگ و تم', icon: 'fa-swatchbook', level: 92 },
    { name: 'گرید و چیدمان', icon: 'fa-border-all', level: 87 }
  ]},
  { title: 'تجربه کاربری (UX)', icon: 'fa-user-check', skills: [
    { name: 'تحقیق کاربر', icon: 'fa-magnifying-glass', level: 80 },
    { name: 'پروتوتایپ تعاملی', icon: 'fa-bolt', level: 90 },
    { name: 'تست و بازخورد', icon: 'fa-comments', level: 78 }
  ]}
];

const CYCLE = [
  { title: 'دیدن ویدئو', text: 'اولین قدم تماشای ویدئو است. هر بخش را با دقت ببینید و تکنیک‌ها را همان‌طور که نشان داده می‌شود دنبال کنید.' },
  { title: 'انجام تمرین', text: 'بلافاصله ویدئو را در فیگما تکرار کنید. تمرین کوتاه باعث می‌شود مهارت از حافظه به دست شما منتقل شود.' },
  { title: 'انجام پروژه', text: 'یک پروژه کامل مثل صفحه اپلیکیشن یا وب‌سایت بسازید. اینجا است که دانسته‌ها به یک محصول تبدیل می‌شوند.' },
  { title: 'رفع مشکل', text: 'به خطاها و ایرادهای طرح خود نگاه کنید، علتش را پیدا کنید و دوباره بسازید. خطاها بهترین معلم‌های شما هستند.' },
  { title: 'ارزیابی', text: 'طرح خود را با معیارهای دوره بسنجید، نقاط قوت و ضعف را یادداشت کنید و چرخه را از اول تکرار کنید.' }
];

// ---------- تم با افکت موج ریپل ----------
const body = document.body;
if (localStorage.getItem('theme') === 'dark') body.classList.add('dark');
const themeBtn = document.getElementById('themeToggle');
const updateThemeIcon = () => {
  themeBtn.innerHTML = body.classList.contains('dark')
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
};
updateThemeIcon();

let themeBusy = false;
themeBtn.addEventListener('click', e => {
  if (themeBusy) return;
  themeBusy = true;
  const x = e.clientX || innerWidth - 40;
  const y = e.clientY || 36;
  const toDark = !body.classList.contains('dark');
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const ripple = document.createElement('div');
  ripple.className = 'theme-ripple';
  ripple.style.left = x + 'px';
  ripple.style.top = y + 'px';
  ripple.style.background = toDark ? '#14100d' : '#fff8f2';
  body.appendChild(ripple);

  const anim = ripple.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
      { transform: `translate(-50%, -50%) scale(${radius / 10})`, opacity: 1 }
    ],
    { duration: 900, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }
  );
  anim.onfinish = () => {
    body.classList.toggle('dark', toDark);
    localStorage.setItem('theme', toDark ? 'dark' : 'light');
    updateThemeIcon();
    ripple.remove();
    themeBusy = false;
  };
});

// ---------- انتخابگر رنگ اصلی ----------
const PALETTE = ['#ff7a1a', '#2563eb', '#16a34a', '#7c3aed', '#e11d48', '#0d9488', '#f59e0b', '#0ea5e9'];
const cpPanel = document.getElementById('cpPanel');
const cpCustom = document.getElementById('cpCustom');
const cpToggle = document.getElementById('cpToggle');

function setPrimary(color) {
  document.documentElement.style.setProperty('--primary', color);
  localStorage.setItem('primary', color);
  cpCustom.value = color;
  document.querySelectorAll('.swatch').forEach(s => s.classList.toggle('active', s.dataset.color === color));
}
PALETTE.forEach(c => {
  const s = document.createElement('button');
  s.className = 'swatch';
  s.style.background = c;
  s.dataset.color = c;
  s.setAttribute('aria-label', 'رنگ ' + c);
  s.addEventListener('click', () => setPrimary(c));
  cpPanel.insertBefore(s, cpCustom);
});
cpCustom.addEventListener('input', e => setPrimary(e.target.value));
cpToggle.addEventListener('click', () => cpPanel.classList.toggle('open'));
document.addEventListener('click', e => {
  if (!document.getElementById('colorPicker').contains(e.target)) cpPanel.classList.remove('open');
});
const savedColor = localStorage.getItem('primary');
if (savedColor) setPrimary(savedColor); else setPrimary('#ff7a1a');

// ---------- اوربیت شبکه های اجتماعی ----------
const socialHTML = (cls) => SOCIALS.map(s =>
  `<a class="${cls}" href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}" title="${s.name}"><i class="${s.icon}"></i></a>`
).join('');

const orbit = document.getElementById('orbitRing');
orbit.innerHTML = SOCIALS.map((s, i) => {
  const deg = (360 / SOCIALS.length) * i;
  return `<a class="orbit-icon" href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}" title="${s.name}" style="--deg:${deg}deg"><i class="${s.icon}"></i></a>`;
}).join('');
document.getElementById('footerSocial').innerHTML = socialHTML('');

// ---------- اسلایدر کشیدنی ----------
/**
 * makeCarousel: اسلایدر چرخشی بی‌نهایت که با کشیدن موس جابجا می‌شود.
 * offset یک عدد اعشاری است؛ هنگام کشیدن ادامه می‌یابد و می‌تواند از چند اسلاید بگذرد.
 */
function makeCarousel(root, track, count, opts) {
  let offset = 0;
  let step = 1;
  let dragging = false;
  let startX = 0;
  let startOffset = 0;
  let raf = null;
  const cards = [...track.children];

  function layout() {
    const w = root.clientWidth;
    if (opts.mode === '3d') {
      const cw = Math.min(w * 0.62, 460);
      track.style.setProperty('--cw', cw + 'px');
      step = cw * 0.7;
    } else {
      const cw = Math.min(w * 0.8, 340);
      track.style.setProperty('--cw', cw + 'px');
      step = cw + 24;
      const maxH = Math.max(...cards.map(c => c.offsetHeight));
      root.style.height = (maxH + 10) + 'px';
    }
    paint();
  }

  function paint() {
    cards.forEach((card, i) => {
      let d = i - offset;
      d = ((d % count) + count) % count;
      if (d > count / 2) d -= count;
      const a = Math.abs(d);
      if (opts.mode === '3d') {
        const tx = d * step;
        const tz = -a * 140;
        const ry = -d * 28;
        const sc = 1 - Math.min(a, 3) * 0.08;
        card.style.transform = `translate(-50%, -50%) translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc})`;
        card.style.opacity = a > 3 ? 0 : 1 - a * 0.2;
      } else {
        const sc = 1 - Math.min(a, 2) * 0.06;
        card.style.transform = `translate(-50%, 0) translateX(${d * step}px) scale(${sc})`;
        card.style.opacity = a > 2.5 ? 0 : 1 - a * 0.25;
      }
      card.style.zIndex = String(100 - Math.round(a * 10));
    });
    if (opts.onChange) opts.onChange(((Math.round(offset) % count) + count) % count);
  }

  function animateTo(target) {
    const from = offset;
    const start = performance.now();
    const dur = 560;
    cancelAnimationFrame(raf);
    const tick = now => {
      const k = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      offset = from + (target - from) * e;
      paint();
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  function goTo(index) {
    const cur = Math.round(offset);
    let diff = (((index - cur) % count) + count) % count;
    if (diff > count / 2) diff -= count;
    animateTo(cur + diff);
  }

  root.addEventListener('pointerdown', e => {
    dragging = true;
    startX = e.clientX;
    startOffset = offset;
    cancelAnimationFrame(raf);
    root.setPointerCapture(e.pointerId);
    root.classList.add('dragging');
  });
  root.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    offset = startOffset - dx / step;
    paint();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    root.classList.remove('dragging');
    animateTo(Math.round(offset));
  };
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);
  root.addEventListener('dragstart', e => e.preventDefault());

  window.addEventListener('resize', layout);
  layout();
  return { goTo, layout };
}

function buildDots(container, count, onClick) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'اسلاید ' + fa(i + 1));
    b.addEventListener('click', () => onClick(i));
    container.appendChild(b);
  }
  return [...container.children];
}

// پروژه ها (سه بعدی)
const projectTrack = document.getElementById('projectTrack');
projectTrack.innerHTML = PROJECTS.map(p =>
  `<div class="slide"><img src="${p.img}" alt="${p.title}" draggable="false"><div class="slide-cap">${p.title}</div></div>`
).join('');
const projectDots = buildDots(document.getElementById('projectDots'), PROJECTS.length, i => projectCarousel.goTo(i));
const projectCarousel = makeCarousel(document.getElementById('projectCarousel'), projectTrack, PROJECTS.length, {
  mode: '3d',
  onChange: idx => projectDots.forEach((d, i) => d.classList.toggle('active', i === idx))
});

// نظرات (تخت، ۸ مورد تصادفی)
const names = shuffle(REVIEW_NAMES);
const roles = shuffle(REVIEW_ROLES);
const texts = shuffle(REVIEW_TEXTS);
const reviews = Array.from({ length: 8 }, (_, i) => {
  const rating = pick([4, 4.5, 5, 5]);
  const full = Math.floor(rating);
  const half = rating % 1 !== 0;
  const stars = '★'.repeat(full) + (half ? '☆' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  return { name: names[i], role: roles[i], text: texts[i], img: avatar(1 + Math.floor(Math.random() * 70)), stars, rating };
});
const reviewTrack = document.getElementById('reviewTrack');
reviewTrack.innerHTML = reviews.map(r => `
  <article class="slide card review">
    <div class="review-head">
      <img src="${r.img}" alt="${r.name}" draggable="false">
      <div><strong>${r.name}</strong><small>${r.role}</small></div>
    </div>
    <div class="stars" aria-label="امتیاز ${fa(r.rating)} از ۵">${r.stars} <span style="color:var(--muted);font-size:.85rem">(${fa(r.rating)})</span></div>
    <p class="text">${r.text}</p>
  </article>`).join('');
const reviewDots = buildDots(document.getElementById('reviewDots'), reviews.length, i => reviewCarousel.goTo(i));
const reviewCarousel = makeCarousel(document.getElementById('reviewCarousel'), reviewTrack, reviews.length, {
  mode: 'flat',
  onChange: idx => reviewDots.forEach((d, i) => d.classList.toggle('active', i === idx))
});

// ---------- پرداخت ----------
const payNote = document.getElementById('payNote');
const payNotes = {
  direct: 'پرداخت یک‌جا با کمترین مبلغ و دسترسی فوری به دوره.',
  card: 'مبلغ را به شماره کارت اعلام‌شده واریز و رسید را ثبت کنید تا دسترسی شما فعال شود.',
  installment: 'امکان پرداخت در ۴ قسط ماهانه؛ مبلغ هر قسط ۵۲۰,۰۰۰ تومان است.'
};
document.querySelectorAll('.pay-option input').forEach(input => {
  input.addEventListener('change', () => {
    document.querySelectorAll('.pay-option').forEach(l => l.classList.remove('active'));
    input.closest('.pay-option').classList.add('active');
    payNote.textContent = payNotes[input.value];
  });
});

// شمارش معکوس: همیشه تا ۲۴ ساعت آینده
const CD_KEY = 'promoEnd';
let promoEnd = Number(localStorage.getItem(CD_KEY));
const DAY = 24 * 3600 * 1000;
if (!promoEnd || promoEnd < Date.now() || promoEnd - Date.now() > DAY) {
  promoEnd = Date.now() + DAY;
  localStorage.setItem(CD_KEY, String(promoEnd));
}
function tickCountdown() {
  let diff = Math.max(0, promoEnd - Date.now());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('cdH').textContent = fa(String(h).padStart(2, '0'));
  document.getElementById('cdM').textContent = fa(String(m).padStart(2, '0'));
  document.getElementById('cdS').textContent = fa(String(s).padStart(2, '0'));
  if (diff <= 0) {
    promoEnd = Date.now() + DAY;
    localStorage.setItem(CD_KEY, String(promoEnd));
  }
}
tickCountdown();
setInterval(tickCountdown, 1000);

// تأیید خرید
const modal = document.getElementById('confirmModal');
document.getElementById('buyBtn').addEventListener('click', () => modal.classList.add('open'));
document.getElementById('confirmNo').addEventListener('click', () => modal.classList.remove('open'));
document.getElementById('confirmYes').addEventListener('click', () => {
  modal.classList.remove('open');
  alert('در حال انتقال به درگاه پرداخت...');
});
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

// ---------- سایر دوره ها (تصادفی، ۴ ستونه) ----------
const coursesGrid = document.getElementById('coursesGrid');
coursesGrid.innerHTML = shuffle(COURSE_TITLES).slice(0, 8).map(title => {
  const teacher = pick(TEACHERS);
  const base = Math.round((300000 + Math.random() * 1500000) / 10000) * 10000;
  const off = pick([0, 10, 15, 20, 25, 30]);
  const finalP = Math.round((base * (1 - off / 100)) / 10000) * 10000;
  const rating = (4 + Math.random()).toFixed(1);
  return `
    <article class="card course-card">
      <img src="${randomImg(600, 360)}" alt="${title}" loading="lazy" draggable="false">
      <div class="course-body">
        <h4>${title}</h4>
        <div class="teacher"><img src="${teacher.img}" alt="${teacher.name}" loading="lazy"><span>${teacher.name}</span></div>
        <div class="course-meta"><span>امتیاز دوره: ★ ${fa(rating)}</span>${off ? `<span class="off">${fa(off)}٪ تخفیف</span>` : ''}</div>
        <div class="course-price">
          ${off ? `<del>${toman(base)}</del>` : ''}
          <strong>${toman(off ? finalP : base)}</strong>
        </div>
      </div>
    </article>`;
}).join('');

// ---------- مهارت ها ----------
const skillsGrid = document.getElementById('skillsGrid');
skillsGrid.innerHTML = SKILL_GROUPS.map(g => `
  <div class="card skill-cat reveal">
    <h3><i class="fa-solid ${g.icon}"></i> ${g.title}</h3>
    ${g.skills.map(s => `
      <div class="skill-item">
        <div class="skill-head">
          <span class="skill-name"><i class="fa-solid ${s.icon}"></i>${s.name}</span>
          <span class="skill-pct" data-level="${s.level}">٠٪</span>
        </div>
        <div class="bar"><span data-fill="${s.level}"></span></div>
      </div>`).join('')}
  </div>`).join('');

const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const card = en.target;
    card.classList.add('in');
    card.querySelectorAll('[data-fill]').forEach(bar => { bar.style.width = bar.dataset.fill + '%'; });
    card.querySelectorAll('.skill-pct').forEach(label => {
      const target = Number(label.dataset.level);
      const start = performance.now();
      const tick = now => {
        const k = Math.min(1, (now - start) / 1400);
        label.textContent = fa(Math.round(target * k)) + '٪';
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    skillObserver.unobserve(card);
  });
}, { threshold: 0.35 });
document.querySelectorAll('.skill-cat').forEach(c => skillObserver.observe(c));

// ---------- چرخه یادگیری (اسکرول محور) ----------
const cycleSection = document.getElementById('roadmap');
const cycleFill = document.getElementById('cycleFill');
const cycleNodes = document.getElementById('cycleNodes');
const storyWrap = document.getElementById('storyWrap');
const CIRC = 2 * Math.PI * 90;
cycleFill.style.strokeDasharray = CIRC;
cycleFill.style.strokeDashoffset = CIRC;

CYCLE.forEach((step, i) => {
  const a = (-90 + i * (360 / CYCLE.length)) * Math.PI / 180;
  const nx = 50 + 42 * Math.cos(a);
  const ny = 50 + 42 * Math.sin(a);
  const lx = 50 + 60 * Math.cos(a);
  const ly = 50 + 60 * Math.sin(a);
  cycleNodes.insertAdjacentHTML('beforeend', `
    <div class="cyc-node" data-i="${i}" style="left:${nx}%;top:${ny}%">${fa(i + 1)}</div>
    <div class="cyc-label" data-i="${i}" style="left:${lx}%;top:${ly}%">${step.title}</div>`);
  storyWrap.insertAdjacentHTML('beforeend', `
    <div class="story-pane" data-i="${i}">
      <div class="step-no">مرحله ${fa(i + 1)} از ${fa(CYCLE.length)}</div>
      <h3>${step.title}</h3>
      <p>${step.text}</p>
    </div>`);
});
cycleNodes.insertAdjacentHTML('beforeend', `<div class="cyc-core">چرخه یادگیری را هر بار تکرار کنید</div>`);
const nodes = [...cycleNodes.querySelectorAll('.cyc-node')];
const labels = [...cycleNodes.querySelectorAll('.cyc-label')];
const panes = [...storyWrap.querySelectorAll('.story-pane')];

function onCycleScroll() {
  const rect = cycleSection.getBoundingClientRect();
  const total = cycleSection.offsetHeight - innerHeight;
  const p = Math.min(1, Math.max(0, -rect.top / total));
  cycleFill.style.strokeDashoffset = CIRC * (1 - p);
  const idx = Math.min(CYCLE.length - 1, Math.floor(p * CYCLE.length));
  nodes.forEach((n, i) => n.classList.toggle('active', i <= idx));
  labels.forEach((l, i) => l.classList.toggle('active', i === idx));
  panes.forEach((pn, i) => pn.classList.toggle('active', i === idx));
}

// ---------- نوار بالا، پیشرفت صفحه و منوی فعال ----------
const progressBar = document.getElementById('progressBar');
const navLinks = [...document.querySelectorAll('#sectionNav a')];
const spyIds = ['hero', 'instructor', 'projects', 'reviews', 'pricing', 'courses', 'skills', 'roadmap'];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const id = en.target.id;
    const key = id === 'courses' || id === 'skills' ? 'pricing' : id;
    navLinks.forEach(a => a.classList.toggle('active', a.dataset.target === key));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
spyIds.forEach(id => spy.observe(document.getElementById(id)));

// ریوییل ساده برای بخش ها
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.card:not(.slide):not(.skill-cat), .section-title').forEach(el => {
  if (!el.classList.contains('reveal')) { el.classList.add('reveal'); revealObs.observe(el); }
});

window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
  progressBar.style.width = (p * 100) + '%';
  onCycleScroll();
}, { passive: true });
onCycleScroll();

// ---------- خبرنامه ----------
document.getElementById('newsletter').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('newsMsg').textContent = 'با تشکر! ایمیل شما در خبرنامه ثبت شد.';
  e.target.reset();
});
