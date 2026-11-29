/* Flow Activation Dashboard | Version 2.0.0 | 2026-11-08 */
(() => {
      const root = document.documentElement;
      const body = document.body;
      const toast = document.getElementById('toast');
      let toastTimer;
      const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
      };

      // Theme: use saved preference, otherwise start in the reference's dark style.
      const savedTheme = localStorage.getItem('flow-dashboard-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
      const themeBtn = document.getElementById('themeBtn');
      const themeIcon = document.getElementById('themeIcon');
      const updateThemeIcon = () => {
        const light = root.dataset.theme === 'light';
        themeIcon.innerHTML = light
          ? '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
          : '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.6 8.6 0 1 0 20.5 14.2Z"/>';
        document.querySelector('meta[name="theme-color"]').content = light ? '#f4f6f8' : '#101113';
      };
      updateThemeIcon();
      themeBtn.addEventListener('click', () => {
        root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('flow-dashboard-theme', root.dataset.theme);
        updateThemeIcon();
        showToast(root.dataset.theme === 'light' ? 'تم روشن فعال شد' : 'تم تیره فعال شد');
      });


      // Animate each headline metric from zero to its target over exactly 5 seconds.
      const countUpElements = document.querySelectorAll('[data-countup]');
      const countUpDuration = 5000;
      countUpElements.forEach((element) => {
        const target = Number(element.dataset.target);
        const decimals = Number(element.dataset.decimals || 0);
        const suffix = element.dataset.suffix || '';
        const formatter = new Intl.NumberFormat('fa-IR', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
          useGrouping: element.dataset.grouping === 'true'
        });
        const startedAt = performance.now();
        element.textContent = formatter.format(0) + suffix;

        const renderFrame = (now) => {
          const progress = Math.min((now - startedAt) / countUpDuration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          const currentValue = progress === 1 ? target : target * easedProgress;
          element.textContent = formatter.format(currentValue) + suffix;
          if (progress < 1) requestAnimationFrame(renderFrame);
        };
        requestAnimationFrame(renderFrame);
      });

      // Notification center: open/close, mark individual items as read, or mark all.
      const notificationWrap = document.getElementById('notificationWrap');
      const notificationBtn = document.getElementById('notificationBtn');
      const notificationPanel = document.getElementById('notificationPanel');
      const notificationBadge = document.getElementById('notificationBadge');
      const notificationSummary = document.getElementById('notificationSummary');
      const notificationItems = [...document.querySelectorAll('.notification-item')];
      const closeNotifications = () => {
        notificationPanel.hidden = true;
        notificationBtn.setAttribute('aria-expanded', 'false');
      };
      const updateNotificationCount = () => {
        const unreadCount = notificationItems.filter(item => item.classList.contains('unread')).length;
        notificationBadge.textContent = new Intl.NumberFormat('fa-IR').format(unreadCount);
        notificationBadge.hidden = unreadCount === 0;
        notificationSummary.textContent = unreadCount
          ? `${new Intl.NumberFormat('fa-IR').format(unreadCount)} اعلان خوانده‌نشده`
          : 'همه اعلان‌ها خوانده شده‌اند';
      };
      notificationBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        notificationPanel.hidden = !notificationPanel.hidden;
        notificationBtn.setAttribute('aria-expanded', String(!notificationPanel.hidden));
      });
      notificationItems.forEach((item) => item.addEventListener('click', () => {
        const wasUnread = item.classList.contains('unread');
        item.classList.remove('unread');
        updateNotificationCount();
        if (wasUnread) showToast('اعلان به‌عنوان خوانده‌شده علامت خورد');
      }));
      document.getElementById('markAllRead').addEventListener('click', () => {
        notificationItems.forEach(item => item.classList.remove('unread'));
        updateNotificationCount();
        showToast('همه اعلان‌ها خوانده شدند');
      });
      document.getElementById('closeNotifications').addEventListener('click', closeNotifications);
      document.addEventListener('click', (event) => {
        if (!notificationWrap.contains(event.target)) closeNotifications();
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeNotifications();
      });
      updateNotificationCount();

      // Pixel-style activation chart.
      const chart = document.getElementById('pixelChart');
      const values = [3,4,4,5,4,6,5,6,7,5,6,7,8,6,7,8,7,8,9,7,8,8,9,8,9,10,8,9,10,9];
      values.forEach((value) => {
        const col = document.createElement('div');
        col.className = 'pixel-column';
        for (let row = 0; row < 10; row++) {
          const cell = document.createElement('i');
          cell.className = 'pixel-cell' + (row >= 10 - value ? ' on' : '');
          col.appendChild(cell);
        }
        chart.appendChild(col);
      });

      // Search table rows by source name.
      const search = document.getElementById('globalSearch');
      const searchBox = document.getElementById('searchBox');
      const rows = [...document.querySelectorAll('#sourceTable tbody tr')];
      const filterRows = () => {
        const term = search.value.trim().toLocaleLowerCase('fa');
        rows.forEach(row => row.hidden = !row.textContent.toLocaleLowerCase('fa').includes(term));
      };
      search.addEventListener('input', filterRows);
      search.addEventListener('focus', () => searchBox.classList.add('expanded'));
      search.addEventListener('blur', () => { if (!search.value) searchBox.classList.remove('expanded'); });
      document.getElementById('clearSearch').addEventListener('click', () => {
        search.value = '';
        filterRows();
        searchBox.classList.remove('expanded');
        showToast('فیلتر جست‌وجو پاک شد');
      });

      // Responsive sidebar.
      const closeMenu = () => body.classList.remove('sidebar-open');
      document.getElementById('menuBtn').addEventListener('click', () => body.classList.toggle('sidebar-open'));
      document.getElementById('overlay').addEventListener('click', closeMenu);
      document.querySelectorAll('.nav-item').forEach(item => item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        closeMenu();
        const name = item.dataset.nav;
        if (name !== 'پیشخوان') showToast(`بخش «${name}» در نمونه نمایشی قرار دارد`);
      }));

      document.getElementById('exportBtn').addEventListener('click', () => {
        const tableRows = [['منبع جذب','کاربران','سهم از کل','نرخ فعال‌سازی','تغییرات']];
        rows.filter(row => !row.hidden).forEach(row => {
          const cells = [...row.querySelectorAll('td')].map(cell => cell.innerText.replace(/\s+/g,' ').trim());
          tableRows.push(cells);
        });
        const csv = '\uFEFF' + tableRows.map(row => row.map(value => `"${value.replace(/"/g,'""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'activation-sources.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
        showToast('فایل CSV آماده شد');
      });

      document.getElementById('createFlowBtn').addEventListener('click', () => showToast('فرم ایجاد مسیر جدید در نسخه نمایشی فعال نیست'));
      document.getElementById('helpBtn').addEventListener('click', () => showToast('مرکز راهنما در نسخه نمایشی در دسترس نیست'));
      document.querySelectorAll('[data-ai]').forEach(button => button.addEventListener('click', () => showToast(`درخواست «${button.dataset.ai}» ثبت شد`)));

      document.getElementById('periodSelect').addEventListener('change', (event) => {
        const label = event.target.value === '7' ? '۷ روز' : event.target.value === '90' ? '۹۰ روز' : '۳۰ روز';
        showToast(`بازه زمانی روی ${label} تنظیم شد (داده‌ها نمونه هستند)`);
      });
    })();
