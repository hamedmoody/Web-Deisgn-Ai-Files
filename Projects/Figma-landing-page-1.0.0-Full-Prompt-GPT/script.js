/* Figma Landing Page — v1.0.0
 * Edit COURSE_CONFIG, course catalog and login/payment endpoints below before production.
 */
(() => {
  'use strict';

  const COURSE_CONFIG = {
    originalPrice: 3900000,
    finalPrice: 2490000,
    installmentCount: 3,
    // Connect these to your real checkout endpoints before publishing.
    paymentUrls: {
      gateway: '',
      card: '',
      installment: ''
    },
    loginUrl: 'https://www.daneshjooyar.com/'
  };

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const faNumber = (value) => new Intl.NumberFormat('fa-IR').format(value);
  const money = (value) => `${faNumber(Math.round(value))} تومان`;
  const padFa = (value) => faNumber(String(value).padStart(2, '0'));

  // ---------------------------------------------------------------------------
  // Theme: a circular ripple expands from the point where the user clicks.
  // ---------------------------------------------------------------------------
  const themeToggle = $('#themeToggle');
  const root = document.documentElement;
  const savedTheme = safeStorageGet('figma-course-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') root.dataset.theme = savedTheme;

  themeToggle?.addEventListener('click', (event) => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const ripple = document.createElement('div');
    ripple.className = 'theme-ripple';
    const diameter = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) * 2.5);
    const x = Number.isFinite(event.clientX) ? event.clientX : window.innerWidth / 2;
    const y = Number.isFinite(event.clientY) ? event.clientY : 70;
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${x - diameter / 2}px`;
    ripple.style.top = `${y - diameter / 2}px`;
    ripple.style.background = nextTheme === 'dark' ? '#121315' : '#fffaf6';
    document.body.appendChild(ripple);
    ripple.addEventListener('animationend', () => {
      root.dataset.theme = nextTheme;
      safeStorageSet('figma-course-theme', nextTheme);
      ripple.remove();
    }, { once: true });
  });

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeStorageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (_) { /* Storage can be disabled. */ }
  }

  // ---------------------------------------------------------------------------
  // Primary color picker.
  // ---------------------------------------------------------------------------
  const palettes = {
    orange: { primary: '#f97316', strong: '#ea6508', soft: '#fff0e5', rgb: '249, 115, 22' },
    violet: { primary: '#8055e8', strong: '#6c3ed7', soft: '#f0eaff', rgb: '128, 85, 232' },
    blue: { primary: '#2878d0', strong: '#1766bd', soft: '#e8f2ff', rgb: '40, 120, 208' },
    green: { primary: '#159b75', strong: '#0e805f', soft: '#e5f7f0', rgb: '21, 155, 117' },
    rose: { primary: '#df557b', strong: '#c83e66', soft: '#ffedf2', rgb: '223, 85, 123' }
  };
  const palette = $('#themePalette');
  const paletteTrigger = $('#paletteTrigger');
  const savedColor = safeStorageGet('figma-course-color');

  function setPalette(name) {
    const color = palettes[name] || palettes.orange;
    root.style.setProperty('--primary', color.primary);
    root.style.setProperty('--primary-strong', color.strong);
    root.style.setProperty('--primary-soft', color.soft);
    root.style.setProperty('--primary-rgb', color.rgb);
    $$('.swatch').forEach((swatch) => swatch.classList.toggle('active', swatch.dataset.color === name));
    safeStorageSet('figma-course-color', name);
  }
  if (savedColor && palettes[savedColor]) setPalette(savedColor);
  paletteTrigger?.addEventListener('click', () => {
    const isOpen = palette.classList.toggle('open');
    paletteTrigger.setAttribute('aria-expanded', String(isOpen));
  });
  $$('.swatch').forEach((swatch) => swatch.addEventListener('click', () => setPalette(swatch.dataset.color)));
  document.addEventListener('click', (event) => {
    if (palette && !palette.contains(event.target)) {
      palette.classList.remove('open');
      paletteTrigger?.setAttribute('aria-expanded', 'false');
    }
  });

  // ---------------------------------------------------------------------------
  // Responsive navigation + current section indicator.
  // ---------------------------------------------------------------------------
  const mobileMenuButton = $('#mobileMenuButton');
  const mainNav = $('.main-nav');
  mobileMenuButton?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    mobileMenuButton.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-link').forEach((link) => link.addEventListener('click', () => {
    mainNav?.classList.remove('open');
    mobileMenuButton?.setAttribute('aria-expanded', 'false');
  }));

  const navSections = ['overview', 'instructor', 'projects', 'skills', 'learning', 'reviews', 'purchase']
    .map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        $$('.nav-link').forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  // ---------------------------------------------------------------------------
  // Entrance animations + scroll-triggered skill bars.
  // ---------------------------------------------------------------------------
  const revealItems = $$('.reveal');
  const skillRows = $$('.skill-row');
  skillRows.forEach((row) => row.style.setProperty('--level', clamp(Number(row.dataset.level) || 0, 0, 100)));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));

    const skillObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    skillRows.forEach((row) => skillObserver.observe(row));
  } else {
    revealItems.forEach((item) => item.classList.add('in-view'));
    skillRows.forEach((row) => row.classList.add('is-visible'));
  }

  // ---------------------------------------------------------------------------
  // Shared drag helpers: supports pointer, touch and mouse, including multi-card
  // movement while the pointer remains held down.
  // ---------------------------------------------------------------------------
  function makeDraggable(stage, getPosition, setPosition, distanceForOneSlide, onStart, onEnd) {
    if (!stage) return;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startPosition = 0;
    let hasMoved = false;

    stage.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      pointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      startPosition = getPosition();
      hasMoved = false;
      stage.classList.add('is-dragging');
      onStart?.();
      try { stage.setPointerCapture(pointerId); } catch (_) { /* Optional browser capability. */ }
    });

    stage.addEventListener('pointermove', (event) => {
      if (pointerId === null || event.pointerId !== pointerId) return;
      const dx = startX - event.clientX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) hasMoved = true;
      if (Math.abs(dx) > Math.abs(dy) * 0.8) {
        setPosition(startPosition + dx / Math.max(1, distanceForOneSlide()));
      }
    });

    const finish = (event) => {
      if (pointerId === null || (event && event.pointerId !== undefined && event.pointerId !== pointerId)) return;
      pointerId = null;
      stage.classList.remove('is-dragging');
      onEnd?.(hasMoved);
    };
    stage.addEventListener('pointerup', finish);
    stage.addEventListener('pointercancel', finish);
    stage.addEventListener('lostpointercapture', finish);
  }

  function modulo(value, length) {
    return ((value % length) + length) % length;
  }
  function shortestOffset(index, position, length) {
    let offset = index - position;
    while (offset > length / 2) offset -= length;
    while (offset < -length / 2) offset += length;
    return offset;
  }

  // ---------------------------------------------------------------------------
  // 3D project slider.
  // ---------------------------------------------------------------------------
  const projectStage = $('#projectStage');
  const projectCards = $$('.project-card', $('#projectCards'));
  const projectPagination = $('#projectPagination');
  const projectCounter = $('#projectCounter');
  let projectPosition = 0;
  let projectWasDragged = false;

  function renderProjectSlider() {
    const width = projectStage?.clientWidth || 900;
    const step = clamp(width * 0.38, 170, 380);
    projectCards.forEach((card, index) => {
      const offset = shortestOffset(index, projectPosition, projectCards.length);
      const abs = Math.abs(offset);
      const translateX = offset * step;
      const translateZ = abs < 0.01 ? 78 : Math.max(-260, 5 - abs * 82);
      const rotateY = offset * -17;
      const scale = Math.max(.64, 1 - abs * .13);
      card.style.transform = `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      card.style.opacity = abs > 3 ? '0' : String(Math.max(.08, 1 - abs * .23));
      card.style.filter = abs > 1.1 ? 'saturate(.72) brightness(.88)' : 'none';
      card.style.zIndex = String(100 - Math.round(abs * 10));
      card.style.pointerEvents = abs < .45 ? 'auto' : 'none';
    });
    const activeIndex = modulo(Math.round(projectPosition), projectCards.length);
    projectCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(projectCards.length).padStart(2, '0')}`;
    $$('.slider-dot', projectPagination).forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
  }
  function settleProjectPosition() {
    projectPosition = modulo(Math.round(projectPosition), projectCards.length);
    renderProjectSlider();
  }
  projectCards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'slider-dot';
    dot.setAttribute('aria-label', `رفتن به پروژه ${faNumber(index + 1)}`);
    dot.addEventListener('click', () => { projectPosition = index; renderProjectSlider(); });
    projectPagination?.appendChild(dot);
  });
  $('#projectPrev')?.addEventListener('click', () => { projectPosition -= 1; settleProjectPosition(); });
  $('#projectNext')?.addEventListener('click', () => { projectPosition += 1; settleProjectPosition(); });
  makeDraggable(projectStage, () => projectPosition, (next) => { projectPosition = next; renderProjectSlider(); }, () => clamp(projectStage.clientWidth * .38, 170, 380), null, (moved) => {
    projectWasDragged = moved;
    settleProjectPosition();
  });
  projectStage?.addEventListener('click', (event) => {
    if (projectWasDragged) { event.preventDefault(); event.stopPropagation(); projectWasDragged = false; }
  }, true);
  renderProjectSlider();
  window.addEventListener('resize', renderProjectSlider, { passive: true });

  // ---------------------------------------------------------------------------
  // Learning storytelling: the sticky section fills its circular track as the
  // visitor scrolls. Node and arrow clicks scroll to the matching story beat.
  // ---------------------------------------------------------------------------
  const learningData = [
    { title: '۱. دیدن ویدئو', icon: '▶', text: 'هر مبحث را با دقت ببین و نکته‌های مهم را یادداشت کن. ویدئو نقطه‌ی شروع توست، اما یادگیری واقعی با تمرین ادامه پیدا می‌کند.' },
    { title: '۲. انجام تمرین', icon: '✎', text: 'بعد از هر آموزش، دست به کار شو. تمرین‌های کوتاه کمک می‌کنند ابزارها و مفاهیم را از حالت تئوری به مهارت قابل استفاده تبدیل کنی.' },
    { title: '۳. انجام پروژه', icon: '◇', text: 'آنچه یاد گرفته‌ای در یک مسئله‌ی واقعی به کار ببر. پروژه باعث می‌شود اجزای مختلف طراحی را کنار هم قرار بدهی و یک خروجی کامل بسازی.' },
    { title: '۴. رفع مشکل', icon: '⚙', text: 'اشتباه‌ها بخشی از مسیرند. نتیجه را بررسی کن، ایرادها را پیدا کن و با جست‌وجو، آزمون و اصلاح به راه‌حل بهتر برس.' },
    { title: '۵. ارزیابی', icon: '✓', text: 'خروجی را با معیارهای مشخص بررسی کن؛ خوانایی، نظم، سازگاری و تجربه‌ی کاربری را بسنج و بعد چرخه را با موضوع بعدی تکرار کن.' }
  ];
  const learningSection = $('#learning');
  const learningScrollSpace = $('.learning-scroll-space', learningSection);
  const cycleNodes = $$('.cycle-node', learningSection);
  const cycleGraphic = $('#cycleGraphic');
  const cycleProgress = $('#cycleProgress');
  const cycleCircumference = 2 * Math.PI * 158;
  cycleProgress?.style.setProperty('stroke-dasharray', String(cycleCircumference));
  let activeLearningStep = 0;
  let learningScrollProgress = 0;
  let learningRaf = 0;

  function placeCycleNodes() {
    if (!cycleGraphic) return;
    const size = cycleGraphic.clientWidth;
    const center = size / 2;
    const radius = size * 0.34;
    cycleNodes.forEach((node, index) => {
      const angle = (-90 + index * 72) * Math.PI / 180;
      node.style.left = `${center + Math.cos(angle) * radius}px`;
      node.style.top = `${center + Math.sin(angle) * radius}px`;
    });
  }

  function setLearningStep(step, progressOverride) {
    activeLearningStep = clamp(step, 0, learningData.length - 1);
    const data = learningData[activeLearningStep];
    $('#learningStepCount').textContent = padFa(activeLearningStep + 1);
    $('#learningDetailIcon').textContent = data.icon;
    $('#learningDetailTitle').textContent = data.title;
    $('#learningDetailText').textContent = data.text;
    $('#cycleCenterNumber').textContent = padFa(activeLearningStep + 1);
    $('#cycleCenterLabel').textContent = `از ${faNumber(5)} مرحله`;
    const progressPercent = progressOverride === undefined ? Math.round((activeLearningStep / 4) * 100) : Math.round(progressOverride * 100);
    $('#learningPercent').textContent = `${faNumber(progressPercent)}٪`;
    $('#learningProgressBar').style.width = `${progressPercent}%`;
    cycleNodes.forEach((node, index) => {
      node.classList.toggle('active', index === activeLearningStep);
      node.classList.toggle('done', index < activeLearningStep);
      node.setAttribute('aria-current', index === activeLearningStep ? 'step' : 'false');
    });
    $('#learningPrev').disabled = activeLearningStep === 0;
    $('#learningNext').disabled = activeLearningStep === learningData.length - 1;
  }

  function updateLearningFromScroll() {
    learningRaf = 0;
    if (!learningScrollSpace) return;
    const rect = learningScrollSpace.getBoundingClientRect();
    const maxScroll = Math.max(1, learningScrollSpace.offsetHeight - window.innerHeight);
    learningScrollProgress = clamp(-rect.top / maxScroll, 0, 1);
    const step = Math.min(4, Math.floor(learningScrollProgress * 5));
    setLearningStep(step, learningScrollProgress);
    if (cycleProgress) cycleProgress.style.strokeDashoffset = String(cycleCircumference * (1 - learningScrollProgress));
  }
  function requestLearningUpdate() {
    if (!learningRaf) learningRaf = window.requestAnimationFrame(updateLearningFromScroll);
  }
  window.addEventListener('scroll', requestLearningUpdate, { passive: true });
  window.addEventListener('resize', () => { placeCycleNodes(); requestLearningUpdate(); }, { passive: true });
  placeCycleNodes();

  function jumpToLearningStep(step) {
    const targetStep = clamp(step, 0, 4);
    const rect = learningScrollSpace.getBoundingClientRect();
    const maxScroll = Math.max(1, learningScrollSpace.offsetHeight - window.innerHeight);
    const top = window.scrollY + rect.top + maxScroll * (targetStep / 5 + .012);
    window.scrollTo({ top, behavior: 'smooth' });
  }
  cycleNodes.forEach((node) => node.addEventListener('click', () => jumpToLearningStep(Number(node.dataset.step))));
  $('#learningPrev')?.addEventListener('click', () => jumpToLearningStep(activeLearningStep - 1));
  $('#learningNext')?.addEventListener('click', () => jumpToLearningStep(activeLearningStep + 1));
  setLearningStep(0, 0);
  requestLearningUpdate();

  // ---------------------------------------------------------------------------
  // Sample review content. These are deliberately labelled as demo testimonials.
  // ---------------------------------------------------------------------------
  const reviews = [
    { name: 'نگار محمدی', role: 'دانشجوی طراحی گرافیک', rating: 5, avatar: 32, text: 'ساختار مرحله‌به‌مرحله‌ی آموزش برای من که تازه شروع کرده بودم خیلی قابل فهم بود. مثال‌ها کمک کرد ابزارها را در یک کار واقعی به کار ببرم.' },
    { name: 'علی رضایی', role: 'علاقه‌مند به طراحی محصول', rating: 5, avatar: 12, text: 'چیزی که برایم ارزشمند بود توجه به منطق طراحی بود، نه فقط معرفی ابزارها. حالا بهتر می‌دانم چرا یک چیدمان یا کامپوننت را انتخاب می‌کنم.' },
    { name: 'سارا احمدی', role: 'دانشجوی مهندسی کامپیوتر', rating: 4, avatar: 44, text: 'تمرین‌ها باعث شد مطالب در ذهنم بماند. دوست داشتم نمونه‌های بیشتری از حالت‌های موبایل و دسکتاپ را هم کنار هم ببینم.' },
    { name: 'مهدی کریمی', role: 'توسعه‌دهنده وب', rating: 5, avatar: 15, text: 'برای من که برنامه‌نویسی می‌کردم، یادگیری ساختار فایل و کامپوننت‌ها در فیگما کاربردی بود و ارتباط طراحی و توسعه را بهتر فهمیدم.' },
    { name: 'ترانه موسوی', role: 'دانشجوی هنر', rating: 5, avatar: 47, text: 'بیان ساده و پروژه‌محور بودن آموزش را دوست داشتم. مسیر از مفاهیم پایه شروع می‌شود و قدم‌به‌قدم به طراحی‌های کامل‌تر می‌رسد.' },
    { name: 'امیرحسین نادری', role: 'طراح رابط کاربری جونیور', rating: 4, avatar: 13, text: 'مرور اصول و نظم دادن به فایل‌های فیگما برایم مفید بود. بعد از تمرین‌ها با اعتماد بیشتری سراغ طراحی صفحه‌های جدید رفتم.' },
    { name: 'الهام جعفری', role: 'دانشجوی فناوری اطلاعات', rating: 5, avatar: 49, text: 'مثال‌های کاربردی کمک می‌کند کاربرد هر ابزار را در بستر یک پروژه ببینی. برای شروع مسیر UI انتخاب آموزشی خوبی است.' },
    { name: 'پارسا حیدری', role: 'علاقه‌مند به طراحی اپلیکیشن', rating: 5, avatar: 14, text: 'ترکیب آموزش ابزار، اصول رابط کاربری و تمرین برای من جذاب بود. حالا می‌توانم ایده‌هایم را منظم‌تر به طرح اولیه تبدیل کنم.' }
  ];
  const reviewStage = $('#reviewStage');
  const reviewPagination = $('#reviewPagination');
  let reviewPosition = 0;
  let reviewWasDragged = false;
  const reviewCards = [];

  function buildReviews() {
    reviews.forEach((review, index) => {
      const card = document.createElement('article');
      card.className = 'review-card';
      const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
      card.innerHTML = `
        <div class="review-quote">“</div>
        <div class="review-card-top">
          <img class="review-avatar" src="https://i.pravatar.cc/100?img=${review.avatar}" alt="تصویر نمونه ${review.name}" loading="lazy">
          <div class="review-person"><strong>${review.name}</strong><small>${review.role}</small></div>
          <div class="review-stars" aria-label="${review.rating} از ۵ ستاره">${stars}</div>
        </div>
        <p>${review.text}</p>`;
      reviewStage.appendChild(card);
      reviewCards.push(card);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'slider-dot';
      dot.setAttribute('aria-label', `دیدگاه ${faNumber(index + 1)}`);
      dot.addEventListener('click', () => { reviewPosition = index; renderReviewSlider(); });
      reviewPagination.appendChild(dot);
    });
  }
  function renderReviewSlider() {
    const width = reviewStage?.clientWidth || 900;
    const stepDistance = clamp(width * .82, 230, 370);
    reviewCards.forEach((card, index) => {
      const offset = shortestOffset(index, reviewPosition, reviewCards.length);
      const abs = Math.abs(offset);
      const translateX = offset * stepDistance;
      const translateZ = abs < .01 ? 30 : 0;
      const scale = Math.max(.77, 1 - abs * .09);
      card.style.transform = `translate(-50%, -50%) translateX(${translateX}px) translateZ(${translateZ}px) scale(${scale})`;
      card.style.opacity = abs > 1.65 ? '0' : String(Math.max(.12, 1 - abs * .3));
      card.style.filter = abs > .7 ? 'saturate(.75)' : 'none';
      card.style.zIndex = String(100 - Math.round(abs * 10));
      card.style.pointerEvents = abs < .45 ? 'auto' : 'none';
    });
    const active = modulo(Math.round(reviewPosition), reviewCards.length);
    $$('.slider-dot', reviewPagination).forEach((dot, index) => dot.classList.toggle('active', index === active));
  }
  function settleReviewPosition() {
    reviewPosition = modulo(Math.round(reviewPosition), reviewCards.length);
    renderReviewSlider();
  }
  buildReviews();
  $('#reviewPrev')?.addEventListener('click', () => { reviewPosition -= 1; settleReviewPosition(); });
  $('#reviewNext')?.addEventListener('click', () => { reviewPosition += 1; settleReviewPosition(); });
  makeDraggable(reviewStage, () => reviewPosition, (next) => { reviewPosition = next; renderReviewSlider(); }, () => clamp(reviewStage.clientWidth * .82, 230, 370), null, (moved) => {
    reviewWasDragged = moved;
    settleReviewPosition();
  });
  reviewStage?.addEventListener('click', (event) => {
    if (reviewWasDragged) { event.preventDefault(); event.stopPropagation(); reviewWasDragged = false; }
  }, true);
  renderReviewSlider();
  window.addEventListener('resize', renderReviewSlider, { passive: true });

  // ---------------------------------------------------------------------------
  // Price, payment options, 24-hour rolling deadline and purchase confirmation.
  // ---------------------------------------------------------------------------
  const discountPercent = Math.max(0, Math.round((1 - COURSE_CONFIG.finalPrice / COURSE_CONFIG.originalPrice) * 100));
  const savings = COURSE_CONFIG.originalPrice - COURSE_CONFIG.finalPrice;
  const installmentAmount = COURSE_CONFIG.finalPrice / COURSE_CONFIG.installmentCount;
  $('#originalPrice').textContent = money(COURSE_CONFIG.originalPrice);
  $('#finalPrice').textContent = faNumber(COURSE_CONFIG.finalPrice);
  $('#discountBadge').textContent = `٪${faNumber(discountPercent)} تخفیف`;
  $('#savingAmount').textContent = money(savings);
  $('#installmentTag').textContent = `هر قسط ${faNumber(installmentAmount)} تومان`;

  const paymentLabels = {
    gateway: 'پرداخت مستقیم از درگاه بانکی',
    card: 'کارت به کارت',
    installment: `پرداخت اقساطی در ${faNumber(COURSE_CONFIG.installmentCount)} قسط ${faNumber(installmentAmount)} تومانی`
  };
  $$('input[name="payment"]').forEach((input) => {
    input.addEventListener('change', () => {
      $$('.payment-option').forEach((option) => option.classList.toggle('selected', $('input', option).checked));
    });
  });

  let countdownDeadline = Date.now() + 24 * 60 * 60 * 1000;
  function updateCountdown() {
    let remaining = countdownDeadline - Date.now();
    if (remaining <= 0) {
      countdownDeadline = Date.now() + 24 * 60 * 60 * 1000;
      remaining = countdownDeadline - Date.now();
    }
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    $('#countHours').textContent = padFa(hours);
    $('#countMinutes').textContent = padFa(minutes);
    $('#countSeconds').textContent = padFa(seconds);
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const confirmModal = $('#confirmModal');
  const loginModal = $('#loginModal');
  const toast = $('#toast');
  let toastTimer = 0;
  function showModal(modal) {
    modal?.classList.add('open');
    modal?.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModals() {
    $$('.modal-backdrop').forEach((modal) => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    });
    document.body.style.overflow = '';
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 4200);
  }
  $('#buyButton')?.addEventListener('click', () => {
    const selected = $('input[name="payment"]:checked')?.value || 'gateway';
    $('#confirmMessage').textContent = `روش انتخابی: ${paymentLabels[selected]}. مبلغ قابل پرداخت ${money(COURSE_CONFIG.finalPrice)} است. آیا برای ادامه‌ی خرید مطمئنی؟`;
    $('#confirmPurchase').dataset.payment = selected;
    showModal(confirmModal);
  });
  $('#confirmPurchase')?.addEventListener('click', () => {
    const method = $('#confirmPurchase').dataset.payment || 'gateway';
    closeModals();
    const targetUrl = COURSE_CONFIG.paymentUrls[method];
    if (targetUrl) {
      window.location.href = targetUrl;
    } else {
      showToast('این نسخه نمایشی است و هنوز به سامانه پرداخت واقعی متصل نشده؛ آدرس پرداخت را در script.js وارد کنید.');
    }
  });
  $('#loginButton')?.addEventListener('click', () => showModal(loginModal));
  $$('.modal-backdrop').forEach((modal) => {
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModals(); });
  });
  $$('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModals));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModals(); });

  // ---------------------------------------------------------------------------
  // Related course cards. The list and visual thumbnails are shuffled per load.
  // Replace sample values with the instructor's actual course catalog.
  // ---------------------------------------------------------------------------
  const otherCourses = [
    { title: 'دوره جامع طراحی سایت با PHP', old: 6900000, price: 4900000, discount: 29, rating: '۴.۹', image: 'photo-1498050108023-c5249f4df085' },
    { title: 'آموزش جامع وردپرس و طراحی سایت', old: 4200000, price: 3150000, discount: 25, rating: '۴.۸', image: 'photo-1460925895917-afdab827c52f' },
    { title: 'مسیر یادگیری طراحی رابط کاربری', old: 2500000, price: 1750000, discount: 30, rating: '۴.۹', image: 'photo-1559028012-481c04fa702d' },
    { title: 'کار با ابزارهای هوش مصنوعی در طراحی', old: 1800000, price: 1290000, discount: 28, rating: '۴.۷', image: 'photo-1516321318423-f06f85e504b3' },
    { title: 'مبانی طراحی وب برای ورود به بازار کار', old: 2100000, price: 1490000, discount: 29, rating: '۴.۸', image: 'photo-1467232004584-a241de8bcf5d' },
    { title: 'ساخت رابط‌های کاربری مدرن', old: 3200000, price: 2240000, discount: 30, rating: '۴.۹', image: 'photo-1551650975-87deedd944c3' }
  ];
  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const courseGrid = $('#courseGrid');
  const randomCourseImages = shuffle(otherCourses.map((course) => course.image));
  shuffle(otherCourses).slice(0, 4).forEach((course, index) => {
    const card = document.createElement('article');
    card.className = 'course-card';
    const imageUrl = `https://images.unsplash.com/${randomCourseImages[index]}?auto=format&fit=crop&w=720&q=82`;
    card.innerHTML = `
      <div class="course-thumb"><img src="${imageUrl}" alt="تصویر نمونه دوره ${course.title}" loading="lazy"><span class="course-discount">${faNumber(course.discount)}٪ تخفیف</span></div>
      <div class="course-card-body">
        <h3>${course.title}</h3>
        <div class="course-teacher"><img src="https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg" alt="مدرس دوره" loading="lazy"><span>حامد مودی</span></div>
        <div class="course-card-meta"><span class="course-rating">★ ${course.rating}</span><span class="course-prices"><del>${faNumber(course.old)} تومان</del><strong>${faNumber(course.price)} تومان</strong></span></div>
      </div>`;
    courseGrid.appendChild(card);
  });

  // ---------------------------------------------------------------------------
  // Newsletter demo form.
  // ---------------------------------------------------------------------------
  $('#newsletterForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = $('#newsletterEmail').value.trim();
    if (!email) return;
    showToast('ایمیل دریافت شد؛ برای فعال‌سازی خبرنامه، فرم را به سرویس ایمیل متصل کنید.');
    event.target.reset();
  });

  // A small convenience: update image alt fallback when remote logos fail.
  $$('img').forEach((img) => {
    img.addEventListener('error', () => {
      img.classList.add('image-unavailable');
    }, { once: true });
  });
})();
