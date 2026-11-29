const $ = (selector) => document.querySelector(selector);
const fa = (value) => new Intl.NumberFormat('fa-IR').format(value);
const users = [
  ['سارا احمدی', 'sara.ahmadi@gmail.com', 'س', 'rose', '۵ دقیقه پیش'],
  ['علی رضایی', 'ali.rezaei@gmail.com', 'ع', 'sky', '۱۲ دقیقه پیش'],
  ['نگار محمدی', 'negar.m@gmail.com', 'ن', 'lavender', '۲۸ دقیقه پیش'],
  ['محمد حسینی', 'm.hosseini@gmail.com', 'م', 'sage', '۴۵ دقیقه پیش'],
  ['مریم کریمی', 'maryam.k@gmail.com', 'م', 'sand', '۱ ساعت پیش'],
  ['رضا صالحی', 'reza.s@gmail.com', 'ر', 'sky', '۲ ساعت پیش'],
  ['الهام نوری', 'elham.n@gmail.com', 'ا', 'rose', '۳ ساعت پیش'],
];
const orders = [
  {id:2048, user:0, date:'۸ آبان ۱۴۰۵', amount:2450000, status:'done'},
  {id:2047, user:1, date:'۸ آبان ۱۴۰۵', amount:1890000, status:'pending'},
  {id:2046, user:2, date:'۸ آبان ۱۴۰۵', amount:3650000, status:'sent'},
  {id:2045, user:3, date:'۷ آبان ۱۴۰۵', amount:980000, status:'done'},
  {id:2044, user:4, date:'۷ آبان ۱۴۰۵', amount:1240000, status:'cancel'},
  {id:2043, user:5, date:'۷ آبان ۱۴۰۵', amount:2780000, status:'done'},
  {id:2042, user:6, date:'۶ آبان ۱۴۰۵', amount:1590000, status:'sent'},
  {id:2041, user:1, date:'۶ آبان ۱۴۰۵', amount:890000, status:'pending'},
];
const statuses = {done:'تکمیل‌شده', pending:'در حال پردازش', sent:'ارسال‌شده', cancel:'لغوشده'};
let showAllOrders = false;
let showAllUsers = false;
let toastTimer;
function toast(message) { $('#toast').textContent = message; $('#toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').hidden = true, 4000); }
function renderUsers() {
  $('#user-list').innerHTML = users.slice(0, showAllUsers ? users.length : 5).map(u => `<div class="user-row"><span class="avatar ${u[3]}">${u[2]}</span><div class="user-info"><strong>${u[0]}</strong><small dir="ltr">${u[1]}</small></div><span class="user-time">${u[4]}</span></div>`).join('');
  $('#more-users').innerHTML = `${showAllUsers ? 'نمایش کمتر' : 'مشاهده کاربران بیشتر'} <svg><use href="#arrow"/></svg>`;
}
function filteredOrders() {
  const query = $('#search').value.trim().toLowerCase().replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  return orders.filter(o => ($('#order-filter').value === 'all' || o.status === $('#order-filter').value) && `${o.id} ${users[o.user][0]} ${users[o.user][1]}`.toLowerCase().includes(query));
}
function renderOrders() {
  const filtered = filteredOrders();
  const visible = showAllOrders ? filtered : filtered.slice(0, 5);
  $('#order-rows').innerHTML = visible.length ? visible.map(o => {
    const u = users[o.user];
    return `<tr><td><span class="order-id">#MD-${fa(o.id).replace(/٬/g,'')}</span></td><td><div class="customer-cell"><span class="avatar ${u[3]}">${u[2]}</span>${u[0]}</div></td><td class="order-date">${o.date}</td><td>${fa(o.amount)}</td><td><span class="status ${o.status}">${statuses[o.status]}</span></td><td><button class="order-detail" data-id="${o.id}" aria-label="جزئیات سفارش ${o.id}">•••</button></td></tr>`;
  }).join('') : '<tr><td colspan="6" class="empty">سفارشی با این مشخصات پیدا نشد.</td></tr>';
  $('#order-count').textContent = `نمایش ${fa(visible.length)} از ${fa(filtered.length)} سفارش`;
  $('#more-orders').innerHTML = `${showAllOrders ? 'نمایش کمتر' : 'مشاهده همه سفارش‌ها'} <svg><use href="#arrow"/></svg>`;
  $('#more-orders').hidden = filtered.length <= 5;
}
const productArt = [
  '<svg viewBox="0 0 40 44"><path d="M8 24v-8a12 12 0 0 1 24 0v8" stroke="#4d565a" stroke-width="4"/><rect x="5" y="21" width="8" height="16" rx="4" fill="#41494c" stroke="#687175"/><rect x="27" y="21" width="8" height="16" rx="4" fill="#41494c" stroke="#687175"/><path d="M12 15a8 8 0 0 1 16 0" stroke="#a4abad"/></svg>',
  '<svg viewBox="0 0 40 44"><rect x="13" y="1" width="14" height="42" rx="5" fill="#c5bbab" stroke="none"/><rect x="8" y="10" width="24" height="25" rx="7" fill="#636961" stroke="#b3b6ac"/><rect x="11" y="13" width="18" height="19" rx="5" fill="#202d2e" stroke="none"/><path d="M20 17v7l5 3" stroke="#d5e4c8"/><circle cx="20" cy="24" r="1" fill="#e6c47d"/></svg>',
  '<svg viewBox="0 0 40 44"><path d="M7 18h26v20H7Z" fill="#b6a18a" stroke="#998570"/><path d="M12 18v-5a8 8 0 0 1 16 0v5" stroke="#8e7965" stroke-width="3"/><rect x="10" y="21" width="20" height="14" rx="2" fill="#c9b9a4" stroke="none"/><path d="M18 25h4" stroke="#8d7b67"/></svg>',
  '<svg viewBox="0 0 40 44"><path d="m5 26 5-12 8 2 4 10 13 6v5H5Z" fill="#e7e5dc" stroke="#bbbcb2"/><path d="m8 20 10 5 4-1m-10-5 8 4m-1 6 5-3M5 34h30" stroke="#a9b2a3"/><path d="m25 29 6 3" stroke="#819784" stroke-width="3"/></svg>'
];
const products = [['هدفون سونی WH-1000XM5',248,64500000,95],['ساعت هوشمند اپل واچ',186,48200000,73],['کیف چرمی مینیمال',142,32600000,55],['کفش اسپرت نایک',118,28400000,42]];
$('#product-list').innerHTML = products.map((p,i) => `<div class="product-row"><div class="product-picture">${productArt[i]}</div><div class="product-info"><strong>${p[0]}</strong><div class="product-meta"><span>${fa(p[1])} فروش</span><span><b>${fa(p[2])}</b> تومان</span></div><div class="product-bar"><span style="width:${p[3]}%"></span></div></div></div>`).join('');
$('#country-list').innerHTML = [['🇮🇷','ایران',2186,55],['🇩🇪','آلمان',684,17],['🇺🇸','آمریکا',452,12],['🇦🇪','امارات',268,7],['🇨🇦','کانادا',187,5]].map(c => `<div class="country"><div class="country-title"><span class="flag">${c[0]}</span><span>${c[1]}</span><b>${fa(c[2])}</b><small>${fa(c[3])}٪</small></div><div class="country-track"><span style="width:${c[3]}%"></span></div></div>`).join('');
const months = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const series = {'1405':[65,92,78,125,105,153,131,186,165,204,187,249], '1404':[49,70,61,92,83,110,101,132,117,150,142,185]};
function curve(points) {
  let path = `M${points[0][0]},${points[0][1]}`;
  for (let i=1;i<points.length;i++) { const prev=points[i-1], next=points[i], mid=(prev[0]+next[0])/2; path += ` C${mid},${prev[1]} ${mid},${next[1]} ${next[0]},${next[1]}`; }
  return path;
}
function renderChart() {
  const year = $('#chart-year').value;
  const values = series[year];
  const previous = year === '1405' ? series['1404'] : series['1404'].map(v=>v*.72);
  const points = values.map((v,i)=>[45+i*65.5,210-v*.65]);
  const pastPoints = previous.map((v,i)=>[45+i*65.5,210-v*.65]);
  const path = curve(points);
  $('#chart-total').textContent = year === '1405' ? '۲۴۸٬۵۰۰٬۰۰۰' : '۱۸۵٬۰۰۰٬۰۰۰';
  $('#sales-chart').innerHTML = `<defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#30b18f" stop-opacity=".15"/><stop offset="100%" stop-color="#30b18f" stop-opacity="0"/></linearGradient></defs>` + [0,100,200,300].map(v=>`<line x1="40" y1="${210-v*.65}" x2="775" y2="${210-v*.65}" stroke="var(--border)" stroke-dasharray="4 5"/><text x="25" y="${214-v*.65}" text-anchor="end">${fa(v)}</text>`).join('') + `<path d="${path} L765.5,210 L45,210Z" fill="url(#chart-fill)" stroke="none"/><path d="${curve(pastPoints)}" stroke="#c9d4d9" stroke-width="2" stroke-dasharray="5 6"/><path d="${path}" stroke="var(--accent)" stroke-width="3"/>` + points.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/><circle class="chart-hit" tabindex="0" aria-label="${months[i]}: ${fa(values[i])} میلیون تومان" data-index="${i}" cx="${p[0]}" cy="${p[1]}" r="17" fill="transparent" stroke="none"/>`).join('');
  document.querySelectorAll('.chart-hit').forEach(point => {
    const show = () => { const i=Number(point.dataset.index); const tip=$('#chart-tooltip'); tip.textContent=`${months[i]}: ${fa(values[i])} میلیون تومان`; tip.style.left=`${Math.min(82,Math.max(18,points[i][0]/780*100))}%`; tip.hidden=false; };
    point.addEventListener('mouseenter',show); point.addEventListener('focus',show);
    point.addEventListener('mouseleave',()=>$('#chart-tooltip').hidden=true); point.addEventListener('blur',()=>$('#chart-tooltip').hidden=true);
  });
}
function updateThemeButton() { const dark=document.documentElement.dataset.theme==='dark'; $('#theme-toggle').innerHTML=`<svg><use href="#${dark?'sun':'moon'}"/></svg>`; $('#theme-toggle').setAttribute('aria-label',dark?'فعال کردن تم روشن':'فعال کردن تم تیره'); }
$('#theme-toggle').addEventListener('click',()=>{ const theme=document.documentElement.dataset.theme==='dark'?'light':'dark'; document.documentElement.dataset.theme=theme; try{localStorage.setItem('madar-theme',theme)}catch(e){} updateThemeButton(); });
$('#today').textContent = new Intl.DateTimeFormat('fa-IR',{day:'numeric',month:'long',year:'numeric'}).format(new Date());
$('#chart-year').addEventListener('change',renderChart);
$('#order-filter').addEventListener('change',renderOrders);
$('#search').addEventListener('input',()=>{renderOrders(); $('#orders').scrollIntoView({behavior:'smooth',block:'nearest'});});
$('#more-orders').addEventListener('click',()=>{showAllOrders=!showAllOrders;renderOrders();});
$('#more-users').addEventListener('click',()=>{showAllUsers=!showAllUsers;renderUsers();});
function setMenu(open) { $('#sidebar').classList.toggle('open',open); $('#overlay').classList.toggle('open',open); $('#menu-toggle').setAttribute('aria-expanded',String(open)); }
$('#menu-toggle').addEventListener('click',()=>setMenu(!$('#sidebar').classList.contains('open')));
$('#overlay').addEventListener('click',()=>setMenu(false));
document.querySelectorAll('.sidebar a').forEach(a=>a.addEventListener('click',()=>{setMenu(false); if(a.classList.contains('nav-item')){document.querySelectorAll('nav .nav-item').forEach(n=>n.classList.remove('active'));a.classList.add('active');}}));
$('#notifications-toggle').addEventListener('click',()=>{const panel=$('#notifications');panel.hidden=!panel.hidden;$('#notifications-toggle').setAttribute('aria-expanded',String(!panel.hidden));});
document.addEventListener('click',e=>{if(!e.target.closest('.notification-wrap')){$('#notifications').hidden=true;$('#notifications-toggle').setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').focus();}if(e.key==='Escape'){setMenu(false);$('#notifications').hidden=true;$('#notifications-toggle').setAttribute('aria-expanded','false');}});
$('#export').addEventListener('click',()=>{
  const rows=[['شماره سفارش','مشتری','تاریخ','مبلغ (تومان)','وضعیت'],...filteredOrders().map(o=>[`MD-${o.id}`,users[o.user][0],o.date,o.amount,statuses[o.status]])];
  const csv='\uFEFF'+rows.map(row=>row.map(cell=>`"${String(cell).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));
  const a=document.createElement('a');a.href=url;a.download='madar-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('گزارش سفارش‌ها با فرمت CSV دریافت شد.');
});
$('#order-rows').addEventListener('click',e=>{const button=e.target.closest('.order-detail');if(!button)return;const o=orders.find(o=>o.id===Number(button.dataset.id));$('#dialog-content').innerHTML=`<div class="eyebrow">جزئیات سفارش</div><h2 dir="ltr">#MD-${o.id}</h2><dl><dt>مشتری</dt><dd>${users[o.user][0]}</dd><dt>تاریخ ثبت</dt><dd>${o.date}</dd><dt>مبلغ سفارش</dt><dd>${fa(o.amount)} تومان</dd><dt>وضعیت</dt><dd><span class="status ${o.status}">${statuses[o.status]}</span></dd></dl><p>این اطلاعات برای نمایش امکانات پنل به‌صورت نمونه درج شده‌اند.</p>`;$('#detail-dialog').showModal();});
$('#help').addEventListener('click',()=>{$('#dialog-content').innerHTML='<div class="eyebrow">به مدار خوش آمدید</div><h2>راهنمای پیشخوان</h2><p>با آیکون ماه در بالای صفحه، تم پنل را تغییر دهید. برای جستجوی سفارش‌ها از کادر جستجو و برای محدود کردن نتایج از فیلتر وضعیت استفاده کنید.</p><p>با دکمه «دریافت گزارش» می‌توانید سفارش‌های فیلترشده را در قالب CSV ذخیره کنید. نمودار فروش با انتخاب سال به‌روزرسانی می‌شود.</p><p>این پنل یک قالب نمایشی است و داده‌ها نمونه هستند؛ برای استفاده واقعی باید به سرویس فروشگاه متصل شود.</p>';$('#detail-dialog').showModal();});
$('.dialog-close').addEventListener('click',()=>$('#detail-dialog').close());
$('#detail-dialog').addEventListener('click',e=>{if(e.target===$('#detail-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
renderUsers();renderOrders();renderChart();updateThemeButton();
