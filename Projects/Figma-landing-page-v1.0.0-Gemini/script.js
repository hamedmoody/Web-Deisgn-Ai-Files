document.addEventListener('DOMContentLoaded', () => {
    /* ======================================================================
       1. Dark / Light Theme Toggle with Water-Drop Ripple Animation
       ====================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const rippleEl = document.getElementById('theme-ripple');
    const htmlEl = document.documentElement;

    themeToggleBtn.addEventListener('click', (e) => {
        const currentTheme = htmlEl.getAttribute('data-theme');
        const nextTheme = currentTheme === 'light' ? 'dark' : 'light';

        // Calculate click coordinates & maximum radius to cover viewport
        const rect = themeToggleBtn.getBoundingClientRect();
        const clickX = e.clientX || (rect.left + rect.width / 2);
        const clickY = e.clientY || (rect.top + rect.height / 2);

        const maxDistX = Math.max(clickX, window.innerWidth - clickX);
        const maxDistY = Math.max(clickY, window.innerHeight - clickY);
        const diameter = Math.hypot(maxDistX, maxDistY) * 2.1;

        rippleEl.style.left = `${clickX}px`;
        rippleEl.style.top = `${clickY}px`;
        rippleEl.style.width = `${diameter}px`;
        rippleEl.style.height = `${diameter}px`;
        rippleEl.style.backgroundColor = nextTheme === 'dark' ? '#0b1120' : '#f8fafc';

        rippleEl.classList.remove('animate');
        void rippleEl.offsetWidth; // Force reflow
        rippleEl.classList.add('animate');

        setTimeout(() => {
            htmlEl.setAttribute('data-theme', nextTheme);
            themeIcon.className = nextTheme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }, 180);
    });

    /* ======================================================================
       2. Floating Primary Color Picker (Bottom-Left)
       ====================================================================== */
    const pickerWidget = document.getElementById('color-picker-widget');
    const pickerToggle = document.getElementById('color-picker-toggle');
    const swatches = document.querySelectorAll('.swatch');

    pickerToggle.addEventListener('click', () => {
        pickerWidget.classList.toggle('open');
    });

    swatches.forEach((swatch) => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');

            const primary = swatch.dataset.primary;
            const hover = swatch.dataset.hover;
            const rgb = swatch.dataset.rgb;

            document.documentElement.style.setProperty('--primary', primary);
            document.documentElement.style.setProperty('--primary-hover', hover);
            document.documentElement.style.setProperty('--primary-rgb', rgb);
        });
    });

    /* ======================================================================
       3. Top Navbar ScrollSpy & Mobile Menu
       ====================================================================== */
    const navLinks = document.querySelectorAll('.nav-link');
    const trackedSections = Array.from(navLinks).map(link => {
        const id = link.getAttribute('data-section');
        return document.getElementById(id);
    }).filter(Boolean);

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinksContainer = document.getElementById('nav-links');

    mobileMenuBtn.addEventListener('click', () => {
        navLinksContainer.classList.toggle('open');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinksContainer.classList.remove('open');
        });
    });

    function updateActiveNav() {
        const scrollPos = window.scrollY + 160;
        let currentId = trackedSections[0]?.id;

        trackedSections.forEach(sec => {
            if (scrollPos >= sec.offsetTop) {
                currentId = sec.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-section') === currentId);
        });
    }

    /* ======================================================================
       4. Instructor Skills Progress Bars (Animate when scrolled into view)
       ====================================================================== */
    const skillsGrid = document.getElementById('skills-grid');
    let skillsAnimated = false;

    const skillsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !skillsAnimated) {
                skillsAnimated = true;
                const skillItems = document.querySelectorAll('.skill-item');
                skillItems.forEach(item => {
                    const target = parseInt(item.dataset.percent, 10);
                    const fill = item.querySelector('.progress-fill');
                    const label = item.querySelector('.skill-percent');

                    fill.style.width = `${target}%`;

                    let current = 0;
                    const stepTime = Math.max(12, Math.floor(1200 / target));
                    const timer = setInterval(() => {
                        current++;
                        label.textContent = `${current}%`;
                        if (current >= target) clearInterval(timer);
                    }, stepTime);
                });
            }
        });
    }, { threshold: 0.25 });

    if (skillsGrid) skillsObserver.observe(skillsGrid);

    /* ======================================================================
       5. Sticky Scrollytelling Learning Cycle ("طبق برنامه پیش برو")
       ====================================================================== */
    const roadmapWrapper = document.getElementById('roadmap');
    const progressRing = document.getElementById('cycle-progress-ring');
    const cycleNodes = document.querySelectorAll('.cycle-node');
    const storyCards = document.querySelectorAll('.story-card');
    const storyDots = document.querySelectorAll('.story-dot');
    const centerStepEl = document.getElementById('cycle-center-step');
    const centerTitleEl = document.getElementById('cycle-center-title');

    const stepTitles = [
        'دیدن ویدئو',
        'انجام تمرین',
        'انجام پروژه',
        'رفع مشکل',
        'ارزیابی'
    ];
    const persianDigits = ['۱', '۲', '۳', '۴', '۵'];
    const circumference = 2 * Math.PI * 140; // ~879.65
    let activeStepIndex = 0;

    function setCycleStep(index, progressFraction = null) {
        activeStepIndex = index;

        cycleNodes.forEach((node, idx) => {
            node.classList.toggle('active', idx === index);
            node.classList.toggle('passed', idx <= index);
        });

        storyCards.forEach((card, idx) => {
            card.classList.toggle('active', idx === index);
        });

        storyDots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === index);
        });

        centerStepEl.textContent = `مرحله ${persianDigits[index]} از ۵`;
        centerTitleEl.textContent = stepTitles[index];

        if (progressFraction !== null) {
            const offset = circumference * (1 - progressFraction);
            progressRing.style.strokeDashoffset = offset;
        } else {
            const frac = (index + 1) / 5;
            progressRing.style.strokeDashoffset = circumference * (1 - frac);
        }
    }

    // Allow clicking nodes/dots directly to jump scroll position
    function jumpToStep(index) {
        if (!roadmapWrapper) return;
        const rect = roadmapWrapper.getBoundingClientRect();
        const wrapperTop = window.scrollY + rect.top;
        const scrollableHeight = roadmapWrapper.offsetHeight - window.innerHeight;
        const targetScroll = wrapperTop + (scrollableHeight * ((index + 0.15) / 5));
        window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }

    cycleNodes.forEach((node, idx) => node.addEventListener('click', () => jumpToStep(idx)));
    storyDots.forEach((dot, idx) => dot.addEventListener('click', () => jumpToStep(idx)));

    function handleRoadmapScroll() {
        if (!roadmapWrapper) return;
        const rect = roadmapWrapper.getBoundingClientRect();
        const totalScrollable = roadmapWrapper.offsetHeight - window.innerHeight;
        if (totalScrollable <= 0) return;

        const scrolled = -rect.top;
        const progress = Math.min(1, Math.max(0, scrolled / totalScrollable));

        const stepIdx = Math.min(4, Math.floor(progress * 5));
        setCycleStep(stepIdx, progress);
    }

    window.addEventListener('scroll', () => {
        updateActiveNav();
        handleRoadmapScroll();
    }, { passive: true });

    setCycleStep(0, 0.05);

    /* ======================================================================
       6. 3D Draggable Sample Projects Slider (Continuous Multi-Slide Drag)
       ====================================================================== */
    const projectSlidesData = [
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2026/10/Social-Media-Dark.png',
            title: 'رابط کاربری اپلیکیشن شبکه اجتماعی (نسخه دارک)'
        },
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2026/08/landing-page-dark-violet-thumbnail.png',
            title: 'طراحی صفحه فرود مدرن با تم بنفش تیره'
        },
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2025/10/landing-page-light-orange-thumbnail.png',
            title: 'طراحی لندینگ پیج استارتاپی با تم روشن و نارنجی'
        },
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2026/10/Social-Media-Light.png',
            title: 'رابط کاربری اپلیکیشن شبکه اجتماعی (نسخه لایت)'
        },
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2025/10/Wheather-App-Figma-Course.png',
            title: 'طراحی اپلیکیشن هواشناسی و ویجت‌های تعاملی'
        },
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2025/10/Dashboard-Mockup.png',
            title: 'طراحی داشبورد مدیریتی و تحلیلی جامع'
        },
        {
            img: 'https://www.daneshjooyar.com/wp-content/uploads/2021/04/Ios-App-Mockup.png',
            title: 'طراحی رابط کاربری اپلیکیشن موبایل iOS'
        }
    ];

    const stageEl = document.getElementById('projects-stage');
    const captionEl = document.getElementById('proj-caption');
    const prevProjBtn = document.getElementById('proj-prev');
    const nextProjBtn = document.getElementById('proj-next');

    const totalSlides = projectSlidesData.length;
    let currentSlidePos = 0; // Continuous float position
    let targetSlidePos = 0;
    let isDragging3D = false;
    let startX3D = 0;
    let dragStartPos3D = 0;

    // Create DOM slides
    const slideElements = projectSlidesData.map((item, idx) => {
        const div = document.createElement('div');
        div.className = 'project-slide-3d';
        div.innerHTML = `<img src="${item.img}" alt="${item.title}" loading="lazy">`;
        div.addEventListener('click', () => {
            if (Math.abs(targetSlidePos - currentSlidePos) < 0.05) {
                // Allow clicking side slides to bring them to center
                let diff = idx - (((Math.round(targetSlidePos) % totalSlides) + totalSlides) % totalSlides);
                if (diff > totalSlides / 2) diff -= totalSlides;
                if (diff < -totalSlides / 2) diff += totalSlides;
                targetSlidePos += diff;
            }
        });
        stageEl.appendChild(div);
        return div;
    });

    function render3DSlider() {
        // Smooth damping when not dragging
        if (!isDragging3D) {
            currentSlidePos += (targetSlidePos - currentSlidePos) * 0.14;
        }

        const activeIdx = ((Math.round(currentSlidePos) % totalSlides) + totalSlides) % totalSlides;
        captionEl.textContent = projectSlidesData[activeIdx].title;

        slideElements.forEach((el, idx) => {
            // Circular shortest offset
            let offset = (idx - currentSlidePos) % totalSlides;
            if (offset > totalSlides / 2) offset -= totalSlides;
            if (offset < -totalSlides / 2) offset += totalSlides;

            const absOffset = Math.abs(offset);
            const translateX = offset * 270; // Horizontal spacing
            const translateZ = -absOffset * 170; // Depth push back
            const rotateY = offset * -22; // 3D tilt angle
            const scale = Math.max(0.62, 1 - absOffset * 0.14);
            const opacity = absOffset > 2.6 ? 0 : Math.max(0.25, 1 - absOffset * 0.28);
            const zIndex = Math.round(50 - absOffset * 10);

            el.style.transform = `translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
            el.style.opacity = opacity;
            el.style.zIndex = zIndex;
            el.classList.toggle('is-center', absOffset < 0.35);
        });

        requestAnimationFrame(render3DSlider);
    }

    // Mouse & Touch Drag Events (Continuous across multiple slides until release)
    const onPointerDown3D = (clientX) => {
        isDragging3D = true;
        startX3D = clientX;
        dragStartPos3D = currentSlidePos;
    };

    const onPointerMove3D = (clientX) => {
        if (!isDragging3D) return;
        const deltaX = clientX - startX3D;
        // Dragging sensitivity: 240px = 1 full slide; dragging further moves multiple slides smoothly
        currentSlidePos = dragStartPos3D - (deltaX / 240);
        targetSlidePos = currentSlidePos;
    };

    const onPointerUp3D = () => {
        if (!isDragging3D) return;
        isDragging3D = false;
        // Snap cleanly to nearest slide index upon release
        targetSlidePos = Math.round(currentSlidePos);
    };

    stageEl.addEventListener('mousedown', (e) => {
        e.preventDefault();
        onPointerDown3D(e.clientX);
    });
    window.addEventListener('mousemove', (e) => onPointerMove3D(e.clientX));
    window.addEventListener('mouseup', onPointerUp3D);

    stageEl.addEventListener('touchstart', (e) => onPointerDown3D(e.touches[0].clientX), { passive: true });
    stageEl.addEventListener('touchmove', (e) => onPointerMove3D(e.touches[0].clientX), { passive: true });
    stageEl.addEventListener('touchend', onPointerUp3D);

    prevProjBtn.addEventListener('click', () => { targetSlidePos -= 1; });
    nextProjBtn.addEventListener('click', () => { targetSlidePos += 1; });

    requestAnimationFrame(render3DSlider);

    /* ======================================================================
       7. Student Testimonials Draggable Slider (8 Random Reviews)
       ====================================================================== */
    const testimonialsPool = [
        {
            name: 'امیرحسین رضایی',
            role: 'دانشجوی مهندسی کامپیوتر',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            text: 'قبل از این دوره همیشه در انتخاب رنگ و فاصله‌گذاری المان‌ها مشکل داشتم. بخش Auto Layout و دیزاین سیستم این دوره دید من رو نسبت به طراحی UI کاملاً متحول کرد.'
        },
        {
            name: 'سارا محمدی',
            role: 'طراح گرافیک و فریلنسر',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
            text: 'بیان روان استاد مودی و پروژه‌های واقعی باعث شد همین حین دیدن دوره اولین پروژه طراحی اپلیکیشن خودم رو بگیرم و هزینه‌اش رو چند برابر برگردونم.'
        },
        {
            name: 'محمدرضا کریمی',
            role: 'توسعه‌دهنده فرانت‌اند',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/men/46.jpg',
            text: 'به عنوان برنامه‌نویس همیشه برای طراحی ظاهر سایت‌هام به مشکل می‌خوردم. الان خودم با فیگما طرح‌های مدرن می‌زنم و با سرعت بالا کدنویسی می‌کنم.'
        },
        {
            name: 'نگار حسینی',
            role: 'دانش‌آموز هنرستان شبکه و نرم‌افزار',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
            text: 'اصلاً فکر نمی‌کردم فیگما انقدر شیرین و قابل فهم باشه! آموزش‌ها از صفرِ صفر شروع میشه و پشتیبانی هم خیلی سریع فایل‌های تمرین رو بررسی می‌کنه.'
        },
        {
            name: 'علی اکبری',
            role: 'مدیر محصول استارتاپ',
            rating: 4,
            avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
            text: 'برای ساخت پروتوتایپ‌های تعاملی و ارائه ایده به سرمایه‌گذاران این دوره فوق‌العاده بود. بخش طراحی داشبورد و اپلیکیشن موبایل واقعاً بی‌نظیره.'
        },
        {
            name: 'زهرا موسوی',
            role: 'دانشجوی طراحی صنعتی',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/women/26.jpg',
            text: 'مثال‌های به‌روز و استاندارد باعث شد پورتفولیوی خیلی قوی در دریبل و لینکدین بسازم. کیفیت ویدئوها و نظم سرفصل‌ها عالیه.'
        },
        {
            name: 'پویا شریفی',
            role: 'برنامه‌نویس وردپرس و طراح وب',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/men/64.jpg',
            text: 'از وقتی قبل از طراحی سایت ابتدا وایرفریم و UI رو در فیگما می‌زنم، رضایت کارفرماهام چند برابر شده و اصلاً دوباره‌کاری ندارم.'
        },
        {
            name: 'فاطمه احمدی',
            role: 'علاقه‌مند به ورود به بازار کار UI/UX',
            rating: 5,
            avatar: 'https://randomuser.me/api/portraits/women/54.jpg',
            text: 'نکات ریز تایپوگرافی فارسی و استانداردهای طراحی ریسپانسیو که استاد مودی آموزش میدن رو هیچ جای دیگه به این کاملی پیدا نکردم.'
        }
    ];

    // Shuffle testimonials randomly on each load
    const shuffledTestimonials = [...testimonialsPool].sort(() => Math.random() - 0.5);

    const testiViewport = document.getElementById('testimonials-viewport');
    const testiTrack = document.getElementById('testimonials-track');
    const testiDotsContainer = document.getElementById('testi-dots');
    const testiPrevBtn = document.getElementById('testi-prev');
    const testiNextBtn = document.getElementById('testi-next');

    shuffledTestimonials.forEach((item, idx) => {
        const starsHtml = Array.from({ length: 5 }, (_, i) =>
            `<i class="fa-${i < item.rating ? 'solid' : 'regular'} fa-star"></i>`
        ).join('');

        const card = document.createElement('div');
        card.className = 'testimonial-card card-box';
        card.innerHTML = `
            <div>
                <div class="testi-header">
                    <img src="${item.avatar}" alt="${item.name}" class="testi-avatar">
                    <div class="testi-user">
                        <h4>${item.name}</h4>
                        <span>${item.role}</span>
                    </div>
                </div>
                <div class="testi-stars">${starsHtml}</div>
                <p class="testi-text">«${item.text}»</p>
            </div>
        `;
        testiTrack.appendChild(card);

        const dot = document.createElement('span');
        dot.className = `testi-dot ${idx === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => goToTestiSlide(idx));
        testiDotsContainer.appendChild(dot);
    });

    let testiIndex = 0;
    let isTestiDragging = false;
    let testiStartX = 0;
    let testiCurrentTranslate = 0;
    let testiPrevTranslate = 0;

    function getTestiCardStep() {
        const firstCard = testiTrack.querySelector('.testimonial-card');
        if (!firstCard) return 360;
        return firstCard.offsetWidth + 24; // width + gap
    }

    function getMaxTestiIndex() {
        const visibleCards = Math.max(1, Math.floor(testiViewport.offsetWidth / getTestiCardStep()));
        return Math.max(0, shuffledTestimonials.length - visibleCards);
    }

    function goToTestiSlide(index) {
        const maxIdx = getMaxTestiIndex();
        testiIndex = Math.max(0, Math.min(index, maxIdx));
        // In RTL, moving forward shifts track positively to the right (+X)
        testiCurrentTranslate = testiIndex * getTestiCardStep();
        testiPrevTranslate = testiCurrentTranslate;
        testiTrack.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
        testiTrack.style.transform = `translateX(${testiCurrentTranslate}px)`;

        document.querySelectorAll('.testi-dot').forEach((d, i) => {
            d.classList.toggle('active', i === testiIndex);
        });
    }

    const startTestiDrag = (clientX) => {
        isTestiDragging = true;
        testiStartX = clientX;
        testiTrack.style.transition = 'none';
    };

    const moveTestiDrag = (clientX) => {
        if (!isTestiDragging) return;
        const deltaX = clientX - testiStartX;
        // Continuous movement in RTL across multiple cards until mouse release
        testiCurrentTranslate = testiPrevTranslate + deltaX;
        const maxTranslate = getMaxTestiIndex() * getTestiCardStep();
        // Allow slight rubber-band overscroll
        const clamped = Math.max(-60, Math.min(maxTranslate + 60, testiCurrentTranslate));
        testiTrack.style.transform = `translateX(${clamped}px)`;
    };

    const endTestiDrag = () => {
        if (!isTestiDragging) return;
        isTestiDragging = false;
        const step = getTestiCardStep();
        const nearestIndex = Math.round(testiCurrentTranslate / step);
        goToTestiSlide(nearestIndex);
    };

    testiViewport.addEventListener('mousedown', (e) => {
        e.preventDefault();
        startTestiDrag(e.clientX);
    });
    window.addEventListener('mousemove', (e) => moveTestiDrag(e.clientX));
    window.addEventListener('mouseup', endTestiDrag);

    testiViewport.addEventListener('touchstart', (e) => startTestiDrag(e.touches[0].clientX), { passive: true });
    testiViewport.addEventListener('touchmove', (e) => moveTestiDrag(e.touches[0].clientX), { passive: true });
    testiViewport.addEventListener('touchend', endTestiDrag);

    testiPrevBtn.addEventListener('click', () => goToTestiSlide(testiIndex - 1));
    testiNextBtn.addEventListener('click', () => goToTestiSlide(testiIndex + 1));
    window.addEventListener('resize', () => goToTestiSlide(testiIndex));

    /* ======================================================================
       8. Pricing Payment Options, 24-Hour Rolling Countdown & Confirm Modal
       ====================================================================== */
    const paymentOptions = document.querySelectorAll('.payment-option');
    const installmentSummary = document.getElementById('installment-summary');
    const buyBtn = document.getElementById('buy-course-btn');
    const confirmModal = document.getElementById('confirm-modal');
    const modalPaymentDetail = document.getElementById('modal-payment-detail');
    const confirmYesBtn = document.getElementById('confirm-yes-btn');
    const confirmNoBtn = document.getElementById('confirm-no-btn');

    let selectedPaymentMode = 'gateway';

    paymentOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            paymentOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            const radio = opt.querySelector('input');
            radio.checked = true;
            selectedPaymentMode = radio.value;

            installmentSummary.style.display = selectedPaymentMode === 'installment' ? 'block' : 'none';
        });
    });

    buyBtn.addEventListener('click', () => {
        if (selectedPaymentMode === 'gateway') {
            modalPaymentDetail.textContent = 'روش انتخابی: پرداخت مستقیم (درگاه بانکی) به مبلغ ۱,۷۹۰,۰۰۰ تومان';
        } else if (selectedPaymentMode === 'card_to_card') {
            modalPaymentDetail.textContent = 'روش انتخابی: کارت به کارت به مبلغ ۱,۷۹۰,۰۰۰ تومان';
        } else {
            modalPaymentDetail.textContent = 'روش انتخابی: پرداخت اقساطی (قسط اول ۴۴۷,۵۰۰ تومان)';
        }
        confirmModal.classList.add('open');
    });

    confirmNoBtn.addEventListener('click', () => {
        confirmModal.classList.remove('open');
    });

    confirmYesBtn.addEventListener('click', () => {
        confirmYesBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> در حال اتصال به درگاه...';
        setTimeout(() => {
            confirmModal.classList.remove('open');
            confirmYesBtn.textContent = 'بله، انتقال به درگاه پرداخت';
            alert('درخواست ثبت‌نام شما با موفقیت ثبت شد! در حال انتقال به صفحه پرداخت...');
        }, 900);
    });

    // Always 24 hours ahead countdown timer
    const cdHours = document.getElementById('cd-hours');
    const cdMinutes = document.getElementById('cd-minutes');
    const cdSeconds = document.getElementById('cd-seconds');

    let targetDeadline = Date.now() + 24 * 60 * 60 * 1000;

    function updateCountdown() {
        let diff = targetDeadline - Date.now();
        if (diff <= 0) {
            targetDeadline = Date.now() + 24 * 60 * 60 * 1000;
            diff = targetDeadline - Date.now();
        }
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        cdHours.textContent = String(hours).padStart(2, '0');
        cdMinutes.textContent = String(minutes).padStart(2, '0');
        cdSeconds.textContent = String(seconds).padStart(2, '0');
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* ======================================================================
       9. Other Courses by Instructor (4 Columns, Randomized Data & Images)
       ====================================================================== */
    const otherCoursesPool = [
        {
            title: 'آموزش جامع دیزاین سیستم (Design System) در فیگما',
            teacher: 'حامد مودی',
            teacherImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
            originalPrice: '۱,۹۵۰,۰۰۰',
            discount: '۳۰٪',
            finalPrice: '۱,۳۶۵,۰۰۰',
            rating: '۴.۹',
            palette: ['#f97316', '#fb923c', 'Design System UI']
        },
        {
            title: 'طراحی رابط کاربری اپلیکیشن‌های موبایل (iOS & Android)',
            teacher: 'حامد مودی',
            teacherImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
            originalPrice: '۲,۲۰۰,۰۰۰',
            discount: '۳۵٪',
            finalPrice: '۱,۴۳۰,۰۰۰',
            rating: '۴.۸',
            palette: ['#2563eb', '#60a5fa', 'Mobile App UI']
        },
        {
            title: 'آموزش اصول تجربه کاربری (UX Research & Wireframing)',
            teacher: 'حامد مودی',
            teacherImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
            originalPrice: '۱,۸۰۰,۰۰۰',
            discount: '۲۵٪',
            finalPrice: '۱,۳۵۰,۰۰۰',
            rating: '۴.۹',
            palette: ['#7c3aed', '#a78bfa', 'UX Research']
        },
        {
            title: 'تبدیل طرح فیگما به کد با HTML5، CSS3 و Tailwind',
            teacher: 'حامد مودی',
            teacherImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
            originalPrice: '۲,۴۰۰,۰۰۰',
            discount: '۴۰٪',
            finalPrice: '۱,۴۴۰,۰۰۰',
            rating: '۵.۰',
            palette: ['#0d9488', '#2dd4bf', 'Figma to Code']
        },
        {
            title: 'پروتوتایپ‌سازی پیشرفته و انیمیشن‌سازی در فیگما',
            teacher: 'حامد مودی',
            teacherImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
            originalPrice: '۱,۵۰۰,۰۰۰',
            discount: '۲۰٪',
            finalPrice: '۱,۲۰۰,۰۰۰',
            rating: '۴.۷',
            palette: ['#e11d48', '#fb7185', 'Smart Animate']
        },
        {
            title: 'طراحی داشبوردهای مدیریتی و پنل‌های SaaS مدرن',
            teacher: 'حامد مودی',
            teacherImg: 'https://www.daneshjooyar.com/wp-content/uploads/2026/05/69feb91ad9f74.jpg',
            originalPrice: '۲,۱۰۰,۰۰۰',
            discount: '۳۰٪',
            finalPrice: '۱,۴۷۰,۰۰۰',
            rating: '۴.۹',
            palette: ['#059669', '#34d399', 'SaaS Dashboard']
        }
    ];

    // Generate clean dynamic SVG cover art for each randomized course
    function generateCourseCoverDataURI(c1, c2, label, seed) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="375" viewBox="0 0 600 375">
            <defs>
                <linearGradient id="g${seed}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${c1}"/>
                    <stop offset="100%" stop-color="${c2}"/>
                </linearGradient>
            </defs>
            <rect width="600" height="375" fill="url(#g${seed})"/>
            <circle cx="${120 + (seed * 53) % 350}" cy="${90 + (seed * 37) % 180}" r="110" fill="rgba(255,255,255,0.12)"/>
            <rect x="48" y="54" width="504" height="267" rx="22" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
            <rect x="78" y="88" width="130" height="22" rx="11" fill="rgba(255,255,255,0.85)"/>
            <rect x="78" y="130" width="290" height="16" rx="8" fill="rgba(255,255,255,0.55)"/>
            <rect x="78" y="160" width="220" height="16" rx="8" fill="rgba(255,255,255,0.4)"/>
            <rect x="78" y="215" width="140" height="44" rx="12" fill="#ffffff"/>
            <text x="300" y="295" font-family="sans-serif" font-size="22" font-weight="bold" fill="rgba(255,255,255,0.92)" text-anchor="middle">${label}</text>
        </svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }

    const coursesGrid = document.getElementById('other-courses-grid');
    const selected4Courses = [...otherCoursesPool].sort(() => Math.random() - 0.5).slice(0, 4);

    selected4Courses.forEach((course, idx) => {
        const coverSrc = generateCourseCoverDataURI(course.palette[0], course.palette[1], course.palette[2], idx + 1);
        const card = document.createElement('article');
        card.className = 'course-card card-box';
        card.innerHTML = `
            <div class="course-thumb">
                <img src="${coverSrc}" alt="${course.title}">
                <span class="course-discount-badge">${course.discount} تخفیف</span>
            </div>
            <div class="course-body">
                <h3 class="course-title">${course.title}</h3>
                <div>
                    <div class="course-meta">
                        <div class="course-teacher">
                            <img src="${course.teacherImg}" alt="${course.teacher}">
                            <span>${course.teacher}</span>
                        </div>
                        <div class="course-rating">
                            <i class="fa-solid fa-star"></i>
                            <span>${course.rating}</span>
                        </div>
                    </div>
                    <div class="course-footer-price">
                        <div class="course-prices">
                            <del>${course.originalPrice} تومان</del>
                            <strong>${course.finalPrice} تومان</strong>
                        </div>
                        <a href="#pricing" class="btn btn-outline btn-sm">مشاهده</a>
                    </div>
                </div>
            </div>
        `;
        coursesGrid.appendChild(card);
    });

    /* ======================================================================
       10. Auth Modal & Newsletter Form
       ====================================================================== */
    const authBtn = document.getElementById('auth-btn');
    const authModal = document.getElementById('auth-modal');
    const authCloseBtn = document.getElementById('auth-close-btn');
    const authForm = document.getElementById('auth-form');
    const authFeedback = document.getElementById('auth-feedback');

    authBtn.addEventListener('click', () => authModal.classList.add('open'));
    authCloseBtn.addEventListener('click', () => authModal.classList.remove('open'));

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        authFeedback.textContent = 'کد تایید ۵ رقمی به شماره موبایل شما ارسال شد.';
    });

    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterMsg = document.getElementById('newsletter-msg');

    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        newsletterMsg.textContent = 'عضویت شما در خبرنامه با موفقیت انجام شد!';
        newsletterForm.reset();
    });
});
