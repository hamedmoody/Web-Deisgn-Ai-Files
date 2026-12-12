const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const toast = document.getElementById('toast');
let toastTimer;

function setTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === 'dark';

  themeIcon.textContent = dark ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', dark ? 'تغییر به تم روشن' : 'تغییر به تم تاریک');
  document.querySelector('meta[name="theme-color"]').content = dark
    ? '#151c19'
    : '#f6f7f4';
  localStorage.setItem('nova-theme', theme);
}

const savedTheme = localStorage.getItem('nova-theme');
const preferredTheme = matchMedia('(prefers-color-scheme: dark)').matches
  ? 'dark'
  : 'light';

setTheme(savedTheme || preferredTheme);
themeToggle.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(nextTheme);
});

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

document.getElementById('exportButton').addEventListener('click', () => {
  const rows = [
    ['مشتری', 'شناسه سفارش', 'تاریخ', 'مبلغ', 'وضعیت'],
    ['سارا محمدی', 'NV-2408', '۲۴ آذر ۱۴۰۵', '۴٬۸۵۰٬۰۰۰ تومان', 'پرداخت شده'],
    ['امیرحسین کریمی', 'NV-2407', '۲۳ آذر ۱۴۰۵', '۲٬۳۰۰٬۰۰۰ تومان', 'در انتظار'],
    ['نگار احمدی', 'NV-2406', '۲۲ آذر ۱۴۰۵', '۸٬۱۲۰٬۰۰۰ تومان', 'پرداخت شده'],
    ['علی رضایی', 'NV-2405', '۲۱ آذر ۱۴۰۵', '۱٬۷۵۰٬۰۰۰ تومان', 'لغو شده']
  ];
  const csvRows = rows.map(row =>
    row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(',')
  );
  const csv = '\uFEFF' + csvRows.join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');

  link.href = url;
  link.download = 'gozaresh-nova.csv';
  link.click();
  URL.revokeObjectURL(url);
  showToast('گزارش با موفقیت دریافت شد.');
});

document.querySelectorAll('.period').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.period').forEach(item => {
      item.classList.remove('active');
    });

    button.classList.add('active');
    showToast(`نمای ${button.dataset.period} انتخاب شد.`);
  });
});

const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');

menuToggle.addEventListener('click', () => {
  sidebar.classList.toggle('open');
});

document.addEventListener('click', event => {
  const clickedOutsideMenu =
    !sidebar.contains(event.target) && !event.target.closest('#menuToggle');

  if (sidebar.classList.contains('open') && clickedOutsideMenu) {
    sidebar.classList.remove('open');
  }
});

document.querySelectorAll('.nav-item').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
    });

    link.classList.add('active');
    sidebar.classList.remove('open');
  });
});
