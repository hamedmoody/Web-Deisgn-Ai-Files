/* Moodi Learn — Figma course landing page | v1.0 */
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

  // ---------- Theme + click-origin water ripple ----------
  const root = document.documentElement;
  const themeToggle = $('#themeToggle');
  const themeColor = (dark) => dark ? '#151514' : '#f8f7f4';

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

  function switchTheme(event) {
    const willBeDark = !root.classList.contains('dark');
    const x = event?.clientX ?? window.innerWidth - 40;
    const y = event?.clientY ?? 40;
    const maxDistance = Math.max(
      Math.hypot(x, y),
      Math.hypot(window.innerWidth - x, y),
      Math.hypot(x, window.innerHeight - y),
      Math.hypot(window.innerWidth - x, window.innerHeight - y)
    );
    const ripple = document.createElement('span');
    ripple.className = 'theme-ripple';
    ripple.style.setProperty('--ripple-x', `${x}px`);
    ripple.style.setProperty('--ripple-y', `${y}px`);
    ripple.style.setProperty('--ripple-color', themeColor(willBeDark));
    ripple.style.setProperty('--ripple-scale', String((maxDistance * 2.2) / 10));
    document.body.appendChild(ripple);

    const finish = () => {
      root.classList.toggle('dark', willBeDark);
      try { localStorage.setItem('moodi-theme', willBeDark ? 'dark' : 'light'); } catch (_) { /* storage may be blocked */ }
      updateThemeButton();
      ripple.remove();
    };
    ripple.addEventListener('animationend', finish, { once: true });
    // Fallback in case CSS animations are disabled by user preferences.
    window.setTimeout(() => { if (ripple.isConnected) finish(); }, 850);
  }
  themeToggle.addEventListener('click', switchTheme);

  // ---------- Page scroll progress, sticky navigation and back-to-top ----------
  const progressBar = $('#pageProgress');
  const backToTop = $('#backToTop');
  const navLinks = $$('.nav-link');
  const trackedSections = ['overview', 'teacher', 'projects', 'skills', 'reviews', 'pricing', 'courses']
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

  // ---------- 3D project carousel: buttons, dots, pointer drag and keyboard ----------
  const projectStage = $('#projectStage');
  const projectCards = $$('.project-card', projectStage);
  const projectPagination = $('#projectPagination');
  const projectPrev = $('#projectPrev');
  const projectNext = $('#projectNext');
  let activeProject = 0;
  let dragStartX = null;
  let dragMoved = false;

  projectCards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'project-dot';
    dot.setAttribute('aria-label', `رفتن به پروژه ${faNumber.format(index + 1)}`);
    dot.addEventListener('click', () => setProject(index));
    projectPagination.appendChild(dot);
  });
  const projectDots = $$('.project-dot', projectPagination);

  function setProject(index) {
    const count = projectCards.length;
    activeProject = (index + count) % count;
    projectCards.forEach((card, i) => {
      let distance = i - activeProject;
      if (distance > count / 2) distance -= count;
      if (distance < -count / 2) distance += count;
      const abs = Math.abs(distance);
      const shift = distance * 34;
      const rotate = distance * -12;
      const depth = abs * -95;
      const scale = Math.max(.68, 1 - abs * .105);
      card.style.transform = `translateX(${shift}%) translateZ(${depth}px) rotateY(${rotate}deg) scale(${scale})`;
      card.style.opacity = abs > 3 ? '0' : String(1 - abs * .17);
      card.style.filter = abs > 1 ? `blur(${Math.min(abs * .55, 1.6)}px)` : 'none';
      card.style.zIndex = String(10 - abs);
      card.classList.toggle('active', distance === 0);
      card.setAttribute('aria-hidden', distance === 0 ? 'false' : 'true');
      card.tabIndex = distance === 0 ? 0 : -1;
    });
    projectDots.forEach((dot, i) => dot.classList.toggle('active', i === activeProject));
  }
  projectPrev.addEventListener('click', () => setProject(activeProject - 1));
  projectNext.addEventListener('click', () => setProject(activeProject + 1));
  projectCards.forEach((card, index) => card.addEventListener('click', () => {
    if (!dragMoved) setProject(index);
  }));
  projectStage.addEventListener('pointerdown', (event) => {
    dragStartX = event.clientX;
    dragMoved = false;
    projectStage.classList.add('is-dragging');
  });
  projectStage.addEventListener('pointerup', (event) => {
    if (dragStartX === null) return;
    const delta = event.clientX - dragStartX;
    if (Math.abs(delta) > 35) {
      dragMoved = true;
      // The carousel follows the physical drag direction.
      setProject(activeProject + (delta > 0 ? -1 : 1));
    }
    dragStartX = null;
    projectStage.classList.remove('is-dragging');
    window.setTimeout(() => { dragMoved = false; }, 60);
  });
  projectStage.addEventListener('pointercancel', () => {
    dragStartX = null;
    projectStage.classList.remove('is-dragging');
  });
  projectStage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') setProject(activeProject + 1);
    if (event.key === 'ArrowRight') setProject(activeProject - 1);
  });
  setProject(0);

  // ---------- Student review slider: eight illustrative, fictional demo comments ----------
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
  const reviewTrack = $('#reviewTrack');
  const reviewDotsWrap = $('#reviewDots');
  const reviewPrev = $('#reviewPrev');
  const reviewNext = $('#reviewNext');
  let activeReview = 0;
  let reviewVisible = getReviewVisible();
  let reviewTimer = null;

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
  function buildReviewDots() {
    reviewDotsWrap.innerHTML = '';
    const maxStart = Math.max(0, reviewData.length - reviewVisible);
    activeReview = clamp(activeReview, 0, maxStart);
    for (let i = 0; i <= maxStart; i += 1) {
      const dot = document.createElement('button');
      dot.className = `review-dot${i === activeReview ? ' active' : ''}`;
      dot.type = 'button';
      dot.setAttribute('aria-label', `دیدگاه ${faNumber.format(i + 1)}`);
      dot.addEventListener('click', () => setReview(i));
      reviewDotsWrap.appendChild(dot);
    }
  }
  function setReview(index) {
    const maxStart = Math.max(0, reviewData.length - reviewVisible);
    activeReview = clamp(index, 0, maxStart);
    const card = $('.review-card', reviewTrack);
    if (!card) return;
    const gap = parseFloat(getComputedStyle(card).marginLeft) || 0;
    const step = card.getBoundingClientRect().width + gap;
    reviewTrack.style.transform = `translateX(${activeReview * step}px)`;
    $$('.review-dot', reviewDotsWrap).forEach((dot, i) => dot.classList.toggle('active', i === activeReview));
  }
  reviewPrev.addEventListener('click', () => { setReview(activeReview - 1); restartReviewTimer(); });
  reviewNext.addEventListener('click', () => { setReview(activeReview >= reviewData.length - reviewVisible ? 0 : activeReview + 1); restartReviewTimer(); });
  function restartReviewTimer() {
    if (reviewTimer) clearInterval(reviewTimer);
    reviewTimer = window.setInterval(() => {
      const maxStart = Math.max(0, reviewData.length - reviewVisible);
      setReview(activeReview >= maxStart ? 0 : activeReview + 1);
    }, 7000);
  }
  buildReviewDots();
  requestAnimationFrame(() => setReview(0));
  restartReviewTimer();
  window.addEventListener('resize', () => {
    const nextVisible = getReviewVisible();
    if (nextVisible !== reviewVisible) {
      reviewVisible = nextVisible;
      buildReviewDots();
      setReview(activeReview);
    } else {
      setReview(activeReview);
    }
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
