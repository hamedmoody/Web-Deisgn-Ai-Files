(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.main-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  const year = document.querySelector('#year');
  const themeButton = document.querySelector('#theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  if (year) year.textContent = new Date().getFullYear();

  // Theme selection: use the saved preference, or the operating system on first visit.
  const getPreferredTheme = () => {
    try {
      const savedTheme = localStorage.getItem('hamed-moodi-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    } catch (error) {
      // Storage may be disabled; the site still works for this session.
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const applyTheme = (theme, shouldSave = false) => {
    const normalizedTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = normalizedTheme;
    const isDark = normalizedTheme === 'dark';

    if (themeButton) {
      themeButton.setAttribute('aria-pressed', String(isDark));
      themeButton.setAttribute('aria-label', isDark ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک');
      themeButton.setAttribute('title', isDark ? 'فعال کردن حالت روشن' : 'فعال کردن حالت تاریک');
    }

    if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#0d1020' : '#f6f8ff');

    if (shouldSave) {
      try {
        localStorage.setItem('hamed-moodi-theme', normalizedTheme);
      } catch (error) {
        // Keep the selected theme active even when persistence is unavailable.
      }
    }
  };

  applyTheme(document.documentElement.dataset.theme || getPreferredTheme());

  if (themeButton) {
    themeButton.addEventListener('click', (event) => {
      const root = document.documentElement;
      const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Use the browser View Transitions API to reveal the next theme as a ripple
      // that expands from the exact click position. Keyboard activation starts
      // from the center of the theme button instead.
      if (reduceMotion || typeof document.startViewTransition !== 'function') {
        applyTheme(nextTheme, true);
        return;
      }

      const buttonRect = themeButton.getBoundingClientRect();
      const isKeyboardActivation = event.detail === 0;
      const originX = isKeyboardActivation ? buttonRect.left + buttonRect.width / 2 : event.clientX;
      const originY = isKeyboardActivation ? buttonRect.top + buttonRect.height / 2 : event.clientY;
      const farthestX = Math.max(originX, window.innerWidth - originX);
      const farthestY = Math.max(originY, window.innerHeight - originY);
      const radius = Math.ceil(Math.hypot(farthestX, farthestY));

      root.style.setProperty('--theme-ripple-x', `${originX}px`);
      root.style.setProperty('--theme-ripple-y', `${originY}px`);
      root.style.setProperty('--theme-ripple-radius', `${radius}px`);
      root.classList.add('theme-transitioning');

      const cleanup = () => {
        root.classList.remove('theme-transitioning');
        root.style.removeProperty('--theme-ripple-x');
        root.style.removeProperty('--theme-ripple-y');
        root.style.removeProperty('--theme-ripple-radius');
      };

      try {
        const transition = document.startViewTransition(() => {
          applyTheme(nextTheme, true);
        });
        transition.finished.then(cleanup, cleanup);
      } catch (error) {
        cleanup();
        applyTheme(nextTheme, true);
      }
    });
  }

  // Display all visible digits in Persian while keeping URLs and tel: links unchanged.
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const toPersianDigits = (value) => value.replace(/[0-9]/g, (digit) => persianDigits[Number(digit)]);
  const textWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let textNode;
  while ((textNode = textWalker.nextNode())) {
    if (textNode.parentElement && textNode.parentElement.closest('script, style, noscript')) continue;
    textNode.nodeValue = toPersianDigits(textNode.nodeValue);
  }

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'باز کردن منو' : 'بستن منو');
      navigation.classList.toggle('open', !isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'باز کردن منو');
      });
    });

    document.addEventListener('click', (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'باز کردن منو');
      }
    });
  }

  // Always return to the actual document top (the sticky header is not the scroll target).
  document.querySelectorAll('.back-top, .brand[href="#top"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  // Reveal sections as they enter the viewport.
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  // Highlight the navigation item for the section currently in view.
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => sectionObserver.observe(section));
  }
})();
