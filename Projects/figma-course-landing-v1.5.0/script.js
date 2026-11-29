/* Moodi Learn — Figma course landing page | v1.5.0 */
(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const faNumber = new Intl.NumberFormat('fa-IR');
  const formatToman = (value) => `${faNumber.format(value)} تومان`;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // ---------- Icons ----------
  function renderIcons() {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons({ attrs: { 'stroke-width': 1.8 } });
    }
  }
  renderIcons();

  // ---------- Theme + true click-origin circular reveal ----------
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  let storedTheme = null;
  try { storedTheme = localStorage.getItem('moodi-theme'); } catch (_) { /* storage may be blocked */ }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  if (storedTheme === 'dark' || (!storedTheme && prefersDark)) root.classList.add('dark');
  updateThemeButton();

  function updateThemeButton() {
    const dark = root.classList.contains('dark');
    themeToggle.innerHTML = dark ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
    themeToggle.setAttribute('aria-label', dark ? 'تغییر تم به حالت روشن' : 'تغییر تم به حالت تاریک');
    renderIcons();
  }

  function persistTheme(willBeDark) {
    root.classList.toggle('dark', willBeDark);
    try { localStorage.setItem('moodi-theme', willBeDark ? 'dark' : 'light'); } catch (_) { /* storage may be blocked */ }
    updateThemeButton();
    const currentAccent = (() => { try { return localStorage.getItem('moodi-accent') || 'orange'; } catch (_) { return 'orange'; } })();
    const palette = accentPalettes[currentAccent] || accentPalettes.orange;
    root.style.setProperty('--accent-soft', willBeDark ? palette.darkSoft : palette.soft);
  }

  function switchTheme(event) {
    const willBeDark = !root.classList.contains('dark');
    const x = event?.clientX ?? window.innerWidth - 38;
    const y = event?.clientY ?? 38;
    root.style.setProperty('--theme-ripple-x', `${x}px`);
    root.style.setProperty('--theme-ripple-y', `${y}px`);

    // View Transitions preserve the full page snapshot while the new theme is
    // revealed from the clicked point. No blank color layer is placed over it.
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const transition = document.startViewTransition(() => persistTheme(willBeDark));
      const clearRippleOrigin = () => {
        root.style.removeProperty('--theme-ripple-x');
        root.style.removeProperty('--theme-ripple-y');
      };
      transition.finished.then(clearRippleOrigin, clearRippleOrigin);
    } else {
      root.classList.add('theme-colors-transition');
      persistTheme(willBeDark);
      window.setTimeout(() => root.classList.remove('theme-colors-transition'), 520);
      window.setTimeout(() => {
        root.style.removeProperty('--theme-ripple-x');
        root.style.removeProperty('--theme-ripple-y');
      }, 540);
    }
  }
  themeToggle.addEventListener('click', switchTheme);

  // ---------- Accent color selector ----------
  const accentPicker = $('#accentPicker');
  const accentToggle = $('#accentToggle');
  const accentPanel = $('#accentPanel');
  const accentSwatches = $$('.accent-swatch', accentPicker);
  const accentPalettes = {
    orange: { main: '#f2763d', deep: '#df5c26', soft: '#fff0e8', darkSoft: '#38251d' },
    blue: { main: '#4778e6', deep: '#315fc7', soft: '#eaf0ff', darkSoft: '#202e4b' },
    violet: { main: '#8962d8', deep: '#7048bf', soft: '#f1ebff', darkSoft: '#302442' },
    green: { main: '#239b79', deep: '#167b5f', soft: '#e5f6f0', darkSoft: '#1e382f' },
    rose: { main: '#df5f83', deep: '#c84268', soft: '#ffedf2', darkSoft: '#40232d' }
  };

  function setAccent(name) {
    const palette = accentPalettes[name] || accentPalettes.orange;
    root.style.setProperty('--accent', palette.main);
    root.style.setProperty('--accent-deep', palette.deep);
    root.style.setProperty('--accent-soft', root.classList.contains('dark') ? palette.darkSoft : palette.soft);
    accentSwatches.forEach((swatch) => swatch.setAttribute('aria-pressed', String(swatch.dataset.accent === name)));
    try { localStorage.setItem('moodi-accent', name); } catch (_) { /* storage may be blocked */ }
  }
  let storedAccent = 'orange';
  try { storedAccent = localStorage.getItem('moodi-accent') || 'orange'; } catch (_) { /* storage may be blocked */ }
  setAccent(storedAccent);
  accentToggle.addEventListener('click', () => {
    const isOpen = accentPicker.classList.toggle('is-open');
    accentToggle.setAttribute('aria-expanded', String(isOpen));
    accentPanel.setAttribute('aria-hidden', String(!isOpen));
  });
  accentSwatches.forEach((swatch) => swatch.addEventListener('click', () => setAccent(swatch.dataset.accent)));
  document.addEventListener('click', (event) => {
    if (!accentPicker.contains(event.target)) {
      accentPicker.classList.remove('is-open');
      accentToggle.setAttribute('aria-expanded', 'false');
      accentPanel.setAttribute('aria-hidden', 'true');
    }
  });

  // ---------- Mobile slide-out navigation ----------
  const mobileMenuToggle = $('#mobileMenuToggle');
  const mobileNavBackdrop = $('#mobileNavBackdrop');
  const mainNav = $('#mainNav');
  function setMobileMenu(open) {
    mainNav.classList.toggle('is-open', open);
    mobileNavBackdrop.classList.toggle('is-visible', open);
    mobileMenuToggle.setAttribute('aria-expanded', String(open));
    mobileMenuToggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    mainNav.setAttribute('aria-hidden', String(!open && window.innerWidth <= 800));
    mobileMenuToggle.innerHTML = open ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
    document.body.classList.toggle('mobile-menu-open', open);
    renderIcons();
  }
  mobileMenuToggle.addEventListener('click', () => setMobileMenu(!mainNav.classList.contains('is-open')));
  mobileNavBackdrop.addEventListener('click', () => setMobileMenu(false));
  $$('.nav-link', mainNav).forEach((link) => link.addEventListener('click', () => setMobileMenu(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mainNav.classList.contains('is-open')) setMobileMenu(false);
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 800) {
      mainNav.classList.remove('is-open');
      mobileNavBackdrop.classList.remove('is-visible');
      mobileMenuToggle.setAttribute('aria-expanded', 'false');
      mobileMenuToggle.innerHTML = '<i data-lucide="menu"></i>';
      mainNav.setAttribute('aria-hidden', 'false');
      document.body.classList.remove('mobile-menu-open');
      renderIcons();
    } else if (!mainNav.classList.contains('is-open')) {
      mainNav.setAttribute('aria-hidden', 'true');
    }
  }, { passive: true });
  if (window.innerWidth <= 800) mainNav.setAttribute('aria-hidden', 'true');

  // ---------- Page scroll progress, sticky navigation and back-to-top ----------
  const progressBar = $('#pageProgress');
  const backToTop = $('#backToTop');
  const navLinks = $$('.nav-link');
  const trackedSections = ['overview', 'teacher', 'projects', 'skills', 'learningLoop', 'reviews', 'pricing', 'courses']
    .map((id) => document.getElementById(id)).filter(Boolean);

  function onScroll() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${progress}%`;
    backToTop.classList.toggle('visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-24% 0px -62% 0px', threshold: 0 });
    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  // ---------- Skills: animate progress bars when the section enters viewport ----------
  const skillRows = $$('.skill-row');
  let skillsAnimated = false;
  function animateSkills() {
    if (skillsAnimated) return;
    skillsAnimated = true;
    skillRows.forEach((row, index) => {
      const value = clamp(Number(row.dataset.value) || 0, 0, 100);
      const bar = $('.skill-track span', row);
      const label = $('.skill-meta strong', row);
      window.setTimeout(() => {
        bar.style.width = `${value}%`;
        const start = performance.now();
        const duration = 1200;
        function count(now) {
          const ratio = clamp((now - start) / duration, 0, 1);
          label.textContent = `${faNumber.format(Math.round(value * (1 - Math.pow(1 - ratio, 3))))}٪`;
          if (ratio < 1) requestAnimationFrame(count);
        }
        requestAnimationFrame(count);
      }, index * 90);
    });
  }
  const skillsSection = $('#skills');
  if ('IntersectionObserver' in window && skillsSection) {
    const skillObserver = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        animateSkills();
        skillObserver.disconnect();
      }
    }, { threshold: 0.2 });
    skillObserver.observe(skillsSection);
  } else {
    animateSkills();
  }



  // ---------- v1.5.0: scroll-driven five-step learning loop ----------
  const learningLoop = $('#learningLoop');
  if (learningLoop) {
    const loopProgressRing = $('#learningLoopProgress', learningLoop);
    const loopSteps = $$('.learning-loop-step', learningLoop);
    const loopStories = $$('.learning-loop-story', learningLoop);
    const loopStageCount = $('#learningLoopStageCount', learningLoop);
    const loopCenterCount = $('#learningLoopCenterCount', learningLoop);
    const loopStageTotal = loopSteps.length;
    const loopRadius = 178;
    const loopCircumference = 2 * Math.PI * loopRadius;
    let activeLoopStage = -1;
    let loopFrame = 0;

    if (loopProgressRing) {
      loopProgressRing.style.strokeDasharray = `${loopCircumference}`;
      loopProgressRing.style.strokeDashoffset = `${loopCircumference}`;
    }

    function renderLearningLoop() {
      loopFrame = 0;
      if (!loopProgressRing || !loopStageTotal) return;

      const sectionRect = learningLoop.getBoundingClientRect();
      const stickyOffset = Number.parseFloat(getComputedStyle(learningLoop).getPropertyValue('--loop-header-height')) || 82;
      const travelDistance = Math.max(1, learningLoop.offsetHeight - window.innerHeight + stickyOffset);
      const progress = clamp((stickyOffset - sectionRect.top) / travelDistance, 0, 1);
      const stageIndex = Math.min(loopStageTotal - 1, Math.floor(progress * loopStageTotal));

      loopProgressRing.style.strokeDashoffset = `${loopCircumference * (1 - progress)}`;
      loopProgressRing.setAttribute('aria-valuenow', String(Math.round(progress * 100)));

      if (stageIndex !== activeLoopStage) {
        activeLoopStage = stageIndex;
        loopSteps.forEach((step, index) => {
          const isActive = index === stageIndex;
          step.classList.toggle('is-active', isActive);
          step.classList.toggle('is-complete', index < stageIndex);
          if (isActive) step.setAttribute('aria-current', 'step');
          else step.removeAttribute('aria-current');
        });

        loopStories.forEach((story, index) => {
          const isActive = index === stageIndex;
          story.hidden = !isActive;
          story.classList.toggle('is-active', isActive);
        });

        const current = faNumber.format(stageIndex + 1);
        const total = faNumber.format(loopStageTotal);
        if (loopStageCount) loopStageCount.textContent = `مرحله ${current} از ${total}`;
        if (loopCenterCount) loopCenterCount.innerHTML = `${current} <i>/</i> ${total}`;
      }
    }

    function requestLearningLoopUpdate() {
      if (loopFrame) return;
      loopFrame = requestAnimationFrame(renderLearningLoop);
    }

    window.addEventListener('scroll', requestLearningLoopUpdate, { passive: true });
    window.addEventListener('resize', requestLearningLoopUpdate, { passive: true });
    requestLearningLoopUpdate();
  }


  // ---------- 3D project carousel: unlimited multi-slide live dragging ----------
  const projectStage = $('#projectStage');
  const projectCards = $$('.project-card', projectStage);
  const projectPagination = $('#projectPagination');
  const projectPrev = $('#projectPrev');
  const projectNext = $('#projectNext');
  let activeProject = 0;
  let projectDragStartX = null;
  let projectDragDelta = 0;
  let projectDragMoved = false;
  let projectPointerId = null;
  let projectDragStartActive = 0;

  projectCards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'project-dot';
    dot.setAttribute('aria-label', `رفتن به پروژه ${faNumber.format(index + 1)}`);
    dot.addEventListener('click', () => setProject(index));
    projectPagination.appendChild(dot);
  });
  const projectDots = $$('.project-dot', projectPagination);

  // Return the shortest signed distance on a circular track. The modulo
  // normalization also supports drag positions several full rotations away.
  function wrapProjectDistance(distance, count) {
    return ((distance + count / 2) % count + count) % count - count / 2;
  }

  function renderProjects(position = activeProject) {
    const count = projectCards.length;
    const nearestIndex = ((Math.round(position) % count) + count) % count;

    projectCards.forEach((card, i) => {
      // `position` is continuous while dragging, so every pixel moves the
      // carousel and long drags can pass any number of slides.
      const distance = wrapProjectDistance(i - position, count);
      const abs = Math.abs(distance);
      const shift = distance * 34;
      const rotate = distance * -12;
      const depth = abs * -95;
      const scale = Math.max(.68, 1 - abs * .105);
      card.style.transform = `translate(-50%, -50%) translateX(${shift}%) translateZ(${depth}px) rotateY(${rotate}deg) scale(${scale})`;
      card.style.opacity = abs > 3 ? '0' : String(1 - abs * .17);
      card.style.filter = abs > 1 ? `blur(${Math.min(abs * .55, 1.6)}px)` : 'none';
      card.style.zIndex = String(100 - Math.round(abs * 10));
      card.classList.toggle('active', i === nearestIndex);
      card.setAttribute('aria-hidden', i === nearestIndex ? 'false' : 'true');
      card.tabIndex = i === nearestIndex ? 0 : -1;
    });
    projectDots.forEach((dot, i) => dot.classList.toggle('active', i === nearestIndex));
  }

  function setProject(index) {
    const count = projectCards.length;
    activeProject = ((index % count) + count) % count;
    renderProjects(activeProject);
  }
  projectPrev.addEventListener('click', () => setProject(activeProject - 1));
  projectNext.addEventListener('click', () => setProject(activeProject + 1));
  projectCards.forEach((card, index) => card.addEventListener('click', () => {
    if (!projectDragMoved) setProject(index);
  }));

  // Approximate pointer distance for one slide. This remains a unit scale,
  // not a cap: e.g. a 3.4x distance advances about three or four slides.
  function getProjectDragThreshold() {
    return Math.max(58, projectStage.getBoundingClientRect().width * .12);
  }

  projectStage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    projectDragStartX = event.clientX;
    projectPointerId = event.pointerId;
    projectDragStartActive = activeProject;
    projectDragDelta = 0;
    projectDragMoved = false;
    projectStage.classList.add('is-dragging');
    projectStage.setPointerCapture?.(event.pointerId);
  });

  projectStage.addEventListener('pointermove', (event) => {
    if (projectDragStartX === null || event.pointerId !== projectPointerId) return;
    const delta = event.clientX - projectDragStartX;
    if (Math.abs(delta) > 4) projectDragMoved = true;
    projectDragDelta = delta;
    const slidesProgress = -delta / getProjectDragThreshold();
    renderProjects(projectDragStartActive + slidesProgress);
  });

  function finishProjectDrag(event) {
    if (projectDragStartX === null || (event && event.pointerId !== projectPointerId)) return;
    const delta = projectDragDelta;
    const threshold = getProjectDragThreshold();
    const startIndex = projectDragStartActive;
    projectDragStartX = null;
    projectPointerId = null;
    projectStage.classList.remove('is-dragging');

    // Snap to the closest slide after releasing; no one-slide restriction.
    const slidesToMove = Math.round(-delta / threshold);
    setProject(startIndex + slidesToMove);
    if (projectDragMoved) window.setTimeout(() => { projectDragMoved = false; }, 180);
  }

  projectStage.addEventListener('pointerup', finishProjectDrag);
  projectStage.addEventListener('pointercancel', finishProjectDrag);
  projectStage.addEventListener('lostpointercapture', () => {
    if (projectDragStartX !== null) finishProjectDrag({ pointerId: projectPointerId });
  });
  projectStage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') setProject(activeProject + 1);
    if (event.key === 'ArrowRight') setProject(activeProject - 1);
  });
  setProject(0);

  // ---------- Student review slider: looping arrows + live pointer dragging ----------
  const reviewData = [
    { name: 'نگار رضایی', role: 'دانشجوی طراحی گرافیک', avatar: 47, text: 'برای من که تازه وارد دنیای UI شده بودم، ترتیب آموزش‌ها خیلی کمک‌کننده بود. کم‌کم با منطق چیدمان و ساخت کامپوننت‌ها آشنا شدم.' },
    { name: 'آرمان محمدی', role: 'دانشجوی مهندسی نرم‌افزار', avatar: 12, text: 'چیزی که دوست داشتم این بود که فقط ابزار معرفی نمی‌شد؛ درباره دلیل انتخاب فاصله‌ها، رنگ‌ها و ساختار صفحه هم توضیح داده می‌شد.' },
    { name: 'سارا احمدی', role: 'علاقه‌مند به طراحی محصول', avatar: 44, text: 'مثال‌های پروژه‌ای باعث شد تمرین کردن برام ساده‌تر بشه. الان می‌تونم برای ایده‌هام وایرفریم و نمونه اولیه بسازم.' },
    { name: 'پارسا کریمی', role: 'توسعه‌دهنده فرانت‌اند', avatar: 33, text: 'نگاه مدرس به ارتباط طراحی و پیاده‌سازی وب برام جذاب بود. حالا موقع طراحی، محدودیت‌ها و جزئیات اجرا رو هم بهتر در نظر می‌گیرم.' },
    { name: 'مریم حیدری', role: 'دانشجوی فناوری اطلاعات', avatar: 49, text: 'آموزش‌ها مرحله‌به‌مرحله بود و از شلوغی بی‌دلیل دوری می‌کرد. تمرین‌ها کمک کرد چیزهایی که یاد گرفتم تثبیت بشه.' },
    { name: 'علی موسوی', role: 'طراح رابط کاربری', avatar: 68, text: 'بخش Auto Layout و کامپوننت‌ها برای من کاربردی بود. حالا فایل‌های فیگما رو مرتب‌تر و قابل توسعه‌تر می‌سازم.' },
    { name: 'الهام مرادی', role: 'هنرجوی طراحی دیجیتال', avatar: 5, text: 'از صفر شروع کردم و در طول مسیر کم‌کم اعتمادبه‌نفس گرفتم. ساخت یک صفحه کامل به‌عنوان تمرین نهایی خیلی خوب بود.' },
    { name: 'محمد امینی', role: 'دانشجوی کامپیوتر', avatar: 14, text: 'توضیحات ساده و مثال‌های قابل لمس باعث شد مفاهیم طراحی برام قابل فهم‌تر بشه. برای شروع مسیر UI انتخاب خوبی به نظر می‌رسه.' }
  ];
  const reviewSlider = $('#reviewSlider');
  const reviewViewport = $('.review-viewport', reviewSlider);
  const reviewTrack = $('#reviewTrack');
  const reviewDotsWrap = $('#reviewDots');
  const reviewPrev = $('#reviewPrev');
  const reviewNext = $('#reviewNext');
  let activeReview = 0;
  let reviewVisible = getReviewVisible();
  let reviewTimer = null;
  let reviewDragStartX = null;
  let reviewDragOffset = 0;
  let reviewDragMoved = false;
  let reviewPointerId = null;

  reviewData.forEach((review) => {
    const article = document.createElement('article');
    article.className = 'review-card';
    const avatar = `https://i.pravatar.cc/100?img=${review.avatar}`;
    article.innerHTML = `
      <div class="review-card-top">
        <div class="review-person">
          <img class="review-avatar" src="${avatar}" alt="تصویر نمایشی ${review.name}" loading="lazy">
          <span><strong>${review.name}</strong><small>${review.role}</small></span>
        </div>
        <span class="review-rating" aria-label="امتیاز پنج از پنج">★★★★★</span>
      </div>
      <p>${review.text}</p><div class="review-quote">”</div>`;
    reviewTrack.appendChild(article);
  });

  function getReviewVisible() {
    if (window.innerWidth <= 520) return 1;
    if (window.innerWidth <= 800) return 2;
    return 3;
  }
  function getReviewMaxStart() {
    return Math.max(0, reviewData.length - reviewVisible);
  }
  function getReviewStep() {
    const card = $('.review-card', reviewTrack);
    if (!card) return 0;
    const trackStyle = getComputedStyle(reviewTrack);
    const gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;
    return card.getBoundingClientRect().width + gap;
  }
  function buildReviewDots() {
    reviewDotsWrap.innerHTML = '';
    const maxStart = getReviewMaxStart();
    activeReview = clamp(activeReview, 0, maxStart);
    for (let i = 0; i <= maxStart; i += 1) {
      const dot = document.createElement('button');
      dot.className = `review-dot${i === activeReview ? ' active' : ''}`;
      dot.type = 'button';
      dot.setAttribute('aria-label', `دیدگاه ${faNumber.format(i + 1)}`);
      dot.addEventListener('click', () => { setReview(i); restartReviewTimer(); });
      reviewDotsWrap.appendChild(dot);
    }
  }
  function setReview(index, wrap = false) {
    const maxStart = getReviewMaxStart();
    activeReview = wrap
      ? ((index % (maxStart + 1)) + (maxStart + 1)) % (maxStart + 1)
      : clamp(index, 0, maxStart);
    reviewDragOffset = 0;
    reviewTrack.style.transition = '';
    // The first item sits on the right in RTL; positive translation aligns later items.
    reviewTrack.style.transform = `translateX(${activeReview * getReviewStep()}px)`;
    $$('.review-dot', reviewDotsWrap).forEach((dot, i) => dot.classList.toggle('active', i === activeReview));
  }
  reviewPrev.addEventListener('click', () => { setReview(activeReview - 1, true); restartReviewTimer(); });
  reviewNext.addEventListener('click', () => { setReview(activeReview + 1, true); restartReviewTimer(); });

  reviewViewport.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    reviewDragStartX = event.clientX;
    reviewPointerId = event.pointerId;
    reviewDragOffset = 0;
    reviewDragMoved = false;
    reviewViewport.classList.add('is-dragging');
    reviewViewport.setPointerCapture?.(event.pointerId);
    if (reviewTimer) clearInterval(reviewTimer);
  });
  reviewViewport.addEventListener('pointermove', (event) => {
    if (reviewDragStartX === null || event.pointerId !== reviewPointerId) return;
    const delta = event.clientX - reviewDragStartX;
    if (Math.abs(delta) > 4) reviewDragMoved = true;
    reviewDragOffset = delta;
    reviewTrack.style.transition = 'none';
    const step = getReviewStep();
    const maxOffset = getReviewMaxStart() * step;
    // Keep the track within its real content bounds so cards never disappear into empty space.
    const liveOffset = clamp(activeReview * step - delta, 0, maxOffset);
    reviewTrack.style.transform = `translateX(${liveOffset}px)`;
  });
  function finishReviewDrag(event) {
    if (reviewDragStartX === null || (event && event.pointerId !== reviewPointerId)) return;
    const delta = reviewDragOffset;
    const threshold = Math.max(38, getReviewStep() * .18);
    reviewDragStartX = null;
    reviewPointerId = null;
    reviewViewport.classList.remove('is-dragging');
    if (Math.abs(delta) >= threshold) setReview(activeReview + (delta < 0 ? 1 : -1), true);
    else setReview(activeReview);
    restartReviewTimer();
    if (reviewDragMoved) window.setTimeout(() => { reviewDragMoved = false; }, 140);
  }
  reviewViewport.addEventListener('pointerup', finishReviewDrag);
  reviewViewport.addEventListener('pointercancel', finishReviewDrag);
  reviewViewport.addEventListener('lostpointercapture', () => {
    if (reviewDragStartX !== null) finishReviewDrag({ pointerId: reviewPointerId });
  });
  reviewViewport.addEventListener('click', (event) => {
    if (reviewDragMoved) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  function restartReviewTimer() {
    if (reviewTimer) clearInterval(reviewTimer);
    reviewTimer = window.setInterval(() => setReview(activeReview + 1, true), 7000);
  }
  buildReviewDots();
  requestAnimationFrame(() => setReview(0));
  restartReviewTimer();
  window.addEventListener('resize', () => {
    const nextVisible = getReviewVisible();
    if (nextVisible !== reviewVisible) {
      reviewVisible = nextVisible;
      buildReviewDots();
    }
    setReview(activeReview);
  }, { passive: true });

  // ---------- Pricing and payment method selection ----------
  const pricing = {
    original: 3490000,
    final: 1990000,
    installments: 3
  };
  const saving = pricing.original - pricing.final;
  const discount = Math.round((saving / pricing.original) * 100);
  $('#oldPrice').textContent = formatToman(pricing.original);
  $('#finalPrice').textContent = faNumber.format(pricing.final);
  $('#savingAmount').textContent = formatToman(saving);
  $('#payableAmount').textContent = formatToman(pricing.final);
  $('#discountPercent').textContent = `${faNumber.format(discount)}٪ تخفیف ویژه`;
  $('#installmentAmount').textContent = formatToman(Math.ceil(pricing.final / pricing.installments));

  let selectedPayment = 'gateway';
  const paymentOptions = $$('.payment-option');
  const installmentInfo = $('#installmentInfo');
  paymentOptions.forEach((option) => {
    option.addEventListener('click', () => {
      selectedPayment = option.dataset.method;
      paymentOptions.forEach((item) => {
        const selected = item === option;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-checked', String(selected));
      });
      installmentInfo.hidden = selectedPayment !== 'installment';
    });
  });

  // ---------- Persistent 24-hour promotional countdown (resets on each page load) ----------
  const deadline = Date.now() + (24 * 60 * 60 * 1000);
  const countdownFields = { hours: $('#hours'), minutes: $('#minutes'), seconds: $('#seconds') };
  function updateCountdown() {
    const remaining = Math.max(0, deadline - Date.now());
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    countdownFields.hours.textContent = faNumber.format(hours).padStart(2, '۰');
    countdownFields.minutes.textContent = faNumber.format(minutes).padStart(2, '۰');
    countdownFields.seconds.textContent = faNumber.format(seconds).padStart(2, '۰');
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // ---------- Purchase confirmation modal (payment gateway is intentionally not connected) ----------
  const purchaseModal = $('#purchaseModal');
  const purchaseButton = $('#purchaseButton');
  const modalClose = $('#modalClose');
  const cancelPurchase = $('#cancelPurchase');
  const confirmPurchase = $('#confirmPurchase');
  const toast = $('#toast');
  let toastTimeout = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('show'), 3400);
  }
  function openPurchaseModal() {
    $('#modalPrice').textContent = formatToman(pricing.final);
    const descriptions = {
      gateway: 'روش پرداخت شما درگاه پرداخت مستقیم است. بعد از تأیید، در نسخه واقعی به درگاه متصل می‌شوید.',
      card: 'روش پرداخت شما کارت به کارت است. پس از تأیید، اطلاعات واریز و ثبت رسید در نسخه واقعی نمایش داده می‌شود.',
      installment: `پرداخت شما در ${faNumber.format(pricing.installments)} قسط حدوداً ${formatToman(Math.ceil(pricing.final / pricing.installments))} تنظیم شده است.`
    };
    $('#modalDescription').textContent = descriptions[selectedPayment];
    purchaseModal.classList.add('is-open');
    purchaseModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    confirmPurchase.focus();
  }
  function closePurchaseModal() {
    purchaseModal.classList.remove('is-open');
    purchaseModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    purchaseButton.focus();
  }
  purchaseButton.addEventListener('click', openPurchaseModal);
  modalClose.addEventListener('click', closePurchaseModal);
  cancelPurchase.addEventListener('click', closePurchaseModal);
  purchaseModal.addEventListener('click', (event) => { if (event.target === purchaseModal) closePurchaseModal(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && purchaseModal.classList.contains('is-open')) closePurchaseModal(); });
  confirmPurchase.addEventListener('click', () => {
    closePurchaseModal();
    const messages = {
      gateway: 'تأیید شد؛ اتصال درگاه پرداخت باید در بک‌اند سایت انجام شود.',
      card: 'تأیید شد؛ برای فعال‌سازی کارت به کارت، شماره کارت و فرآیند ثبت رسید را وارد کنید.',
      installment: 'روش اقساطی انتخاب شد؛ برای نهایی‌سازی، شرایط و فرآیند اقساط را در بک‌اند تنظیم کنید.'
    };
    showToast(messages[selectedPayment]);
  });

  // ---------- Other courses: randomly select 4 sample cards and 4 course images ----------
  const courseData = [
    { title: 'طراحی سایت با HTML و CSS', price: 1890000, off: 35, rating: '۴.۸' },
    { title: 'آموزش جامع JavaScript کاربردی', price: 2490000, off: 40, rating: '۴.۹' },
    { title: 'طراحی رابط کاربری اپلیکیشن موبایل', price: 2190000, off: 30, rating: '۴.۷' },
    { title: 'آموزش پروژه‌محور Vue.js', price: 2790000, off: 25, rating: '۴.۹' },
    { title: 'ساخت قالب اختصاصی وردپرس', price: 1990000, off: 32, rating: '۴.۸' },
    { title: 'مبانی طراحی تجربه کاربری UX', price: 1590000, off: 20, rating: '۴.۶' },
    { title: 'طراحی داشبوردهای حرفه‌ای', price: 1790000, off: 28, rating: '۴.۸' },
    { title: 'آموزش PHP برای توسعه وب', price: 2290000, off: 35, rating: '۴.۹' }
  ];
  const courseImages = [
    'https://images.unsplash.com/photo-1559028006-448665bd7c7f?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=720&q=82',
    'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=720&q=82'
  ];
  function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  const courseGrid = $('#otherCoursesGrid');
  const selectedCourses = shuffle(courseData).slice(0, 4);
  const selectedImages = shuffle(courseImages);
  selectedCourses.forEach((course, index) => {
    const finalPrice = Math.round(course.price * (1 - course.off / 100));
    const card = document.createElement('article');
    card.className = 'course-card';
    card.innerHTML = `
      <div class="course-image"><img src="${selectedImages[index]}" alt="تصویر نمونه دوره ${course.title}" loading="lazy"><span class="course-discount">${faNumber.format(course.off)}٪ تخفیف</span></div>
      <div class="course-body">
        <h3>${course.title}</h3>
        <div class="course-instructor"><img src="https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg" alt="حامد مودی" loading="lazy"><span>حامد مودی</span></div>
        <div class="course-meta"><span><i data-lucide="star"></i> ${course.rating}</span><span>دوره آموزشی</span></div>
        <div class="course-price"><del>${formatToman(course.price)}</del><strong>${faNumber.format(finalPrice)} <small>تومان</small></strong></div>
      </div>`;
    courseGrid.appendChild(card);
  });
  renderIcons();

  // ---------- Newsletter demo ----------
  $('#currentYear').textContent = faNumber.format(new Date().getFullYear());
  $('#newsletterForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const emailInput = $('#newsletterEmail');
    if (!emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }
    $('#newsletterMessage').textContent = 'ایمیل شما در این پیش‌نمایش ثبت شد؛ برای ذخیره واقعی به سرویس خبرنامه متصل شوید.';
    emailInput.value = '';
    showToast('از عضویت شما سپاسگزاریم! (نمایشی)');
  });

  // ---------- Smooth anchor handling for sticky header ----------
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
