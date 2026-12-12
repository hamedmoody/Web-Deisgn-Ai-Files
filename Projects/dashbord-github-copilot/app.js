const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function setTheme(theme) {
  const isLight = theme === "light";
  body.classList.toggle("light-theme", isLight);
  themeToggle.setAttribute("aria-label", isLight ? "تغییر به حالت تاریک" : "تغییر به حالت روشن");
  document.querySelector('meta[name="theme-color"]').content = isLight ? "#f5f6fa" : "#11131a";
}

const savedTheme = localStorage.getItem("nova-theme");
setTheme(savedTheme === "light" ? "light" : "dark");
themeToggle.addEventListener("click", () => {
  const nextTheme = body.classList.contains("light-theme") ? "dark" : "light";
  const bounds = themeToggle.getBoundingClientRect();
  document.documentElement.style.setProperty("--ripple-x", `${bounds.left + bounds.width / 2}px`);
  document.documentElement.style.setProperty("--ripple-y", `${bounds.top + bounds.height / 2}px`);

  const applyNextTheme = () => {
    setTheme(nextTheme);
    localStorage.setItem("nova-theme", nextTheme);
  };

  if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(applyNextTheme);
  } else {
    applyNextTheme();
  }
});

document.querySelectorAll(".nav-link[data-page]").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link[data-page]").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    const heading = document.querySelector(".breadcrumb strong");
    if (heading) heading.textContent = link.dataset.page;
    const showingOrders = link.dataset.page === "سفارش‌ها";
    document.getElementById("dashboardPage").hidden = showingOrders;
    document.getElementById("ordersPage").hidden = !showingOrders;
    document.getElementById("sidebar").classList.remove("open");
  });
});

const searchInput = document.getElementById("searchInput");
const projectRows = [...document.querySelectorAll("#projectsTable tr")];
const emptyState = document.getElementById("emptyState");
const ordersPage = document.getElementById("ordersPage");
const orderRows = [...document.querySelectorAll("#ordersTable tr")];
const ordersEmptyState = document.getElementById("ordersEmptyState");
const orderStatusFilter = document.getElementById("orderStatusFilter");

function filterOrderRows() {
  const query = searchInput.value.trim().toLocaleLowerCase("fa");
  const status = orderStatusFilter.value;
  let visibleRows = 0;
  orderRows.forEach((row) => {
    const matchesQuery = row.textContent.toLocaleLowerCase("fa").includes(query);
    const matchesStatus = status === "all" || row.dataset.status === status;
    row.hidden = !matchesQuery || !matchesStatus;
    if (!row.hidden) visibleRows += 1;
  });
  ordersEmptyState.hidden = visibleRows !== 0;
}

searchInput.addEventListener("input", () => {
  if (!ordersPage.hidden) {
    filterOrderRows();
    return;
  }
  const query = searchInput.value.trim().toLocaleLowerCase("fa");
  let visibleRows = 0;
  projectRows.forEach((row) => {
    const matches = row.dataset.search.toLocaleLowerCase("fa").includes(query);
    row.hidden = !matches;
    if (matches) visibleRows += 1;
  });
  emptyState.hidden = visibleRows !== 0;
});
orderStatusFilter.addEventListener("change", filterOrderRows);

const orderDetails = {
  "1084": {
    customer: "نیلوفر احمدی",
    contact: "niloufar@example.com",
    address: "تهران، خیابان ولیعصر، کوچهٔ نسترن، پلاک ۲۴",
    payment: "پرداخت آنلاین",
    date: "۲۰ آذر ۱۴۰۵",
    total: "۲,۴۸۰,۰۰۰ تومان",
    status: "در انتظار پردازش",
    statusClass: "pending",
    items: [["کیف دستی چرمی", "۱ × ۱,۸۰۰,۰۰۰ تومان"], ["کیف پول زنانه", "۱ × ۶۸۰,۰۰۰ تومان"]]
  },
  "1083": {
    customer: "آرمان کریمی",
    contact: "arman@example.com",
    address: "اصفهان، خیابان چهارباغ، پلاک ۱۱",
    payment: "پرداخت آنلاین",
    date: "۱۹ آذر ۱۴۰۵",
    total: "۱,۷۵۰,۰۰۰ تومان",
    status: "ارسال‌شده",
    statusClass: "shipped",
    items: [["کفش روزمره", "۱ × ۱,۷۵۰,۰۰۰ تومان"]]
  },
  "1082": {
    customer: "سارا محمدی",
    contact: "sara@example.com",
    address: "شیراز، بلوار چمران، کوچهٔ بهار، پلاک ۸",
    payment: "پرداخت در محل",
    date: "۱۸ آذر ۱۴۰۵",
    total: "۳,۲۰۰,۰۰۰ تومان",
    status: "تحویل‌شده",
    statusClass: "delivered",
    items: [["مانتو لینن", "۱ × ۲,۴۰۰,۰۰۰ تومان"], ["شال نخی", "۲ × ۴۰۰,۰۰۰ تومان"]]
  },
  "1081": {
    customer: "پارسا رضایی",
    contact: "parsa@example.com",
    address: "تبریز، خیابان آزادی، پلاک ۵۲",
    payment: "پرداخت آنلاین",
    date: "۱۷ آذر ۱۴۰۵",
    total: "۹۸۰,۰۰۰ تومان",
    status: "در انتظار پردازش",
    statusClass: "pending",
    items: [["هدفون بی‌سیم", "۱ × ۹۸۰,۰۰۰ تومان"]]
  },
  "1080": {
    customer: "هانیه موسوی",
    contact: "hanieh@example.com",
    address: "کرج، عظیمیه، خیابان مهر، پلاک ۱۶",
    payment: "پرداخت آنلاین",
    date: "۱۶ آذر ۱۴۰۵",
    total: "۴,۱۵۰,۰۰۰ تومان",
    status: "تحویل‌شده",
    statusClass: "delivered",
    items: [["ساعت هوشمند", "۱ × ۳,۵۰۰,۰۰۰ تومان"], ["بند اضافه", "۱ × ۶۵۰,۰۰۰ تومان"]]
  }
};

function showOrderDetails(orderId) {
  const order = orderDetails[orderId];
  if (!order) return;

  document.querySelectorAll("#ordersTable tr").forEach((row) => {
    row.classList.toggle("selected", row.dataset.orderId === orderId);
  });
  document.getElementById("detailOrderNumber").textContent = `سفارش #${Number(orderId).toLocaleString("fa-IR")}`;
  document.getElementById("detailOrderStatus").textContent = order.status;
  document.getElementById("detailOrderStatus").className = `badge order-badge ${order.statusClass}`;
  document.getElementById("detailCustomerName").textContent = order.customer;
  document.getElementById("detailCustomerAvatar").textContent = order.customer.charAt(0);
  document.getElementById("detailCustomerContact").textContent = order.contact;
  document.getElementById("detailAddress").textContent = order.address;
  document.getElementById("detailPayment").textContent = order.payment;
  document.getElementById("detailDate").textContent = order.date;
  document.getElementById("detailTotal").textContent = order.total;

  const itemsList = document.getElementById("detailOrderItems");
  itemsList.replaceChildren();
  order.items.forEach(([name, description]) => {
    const item = document.createElement("li");
    const itemName = document.createElement("strong");
    const itemDescription = document.createElement("span");
    itemName.textContent = name;
    itemDescription.textContent = description;
    item.append(itemName, itemDescription);
    itemsList.append(item);
  });
}

document.getElementById("ordersTable").addEventListener("click", (event) => {
  const button = event.target.closest(".order-view-button");
  if (!button) return;
  const row = button.closest("tr");
  showOrderDetails(row.dataset.orderId);
});
showOrderDetails("1084");

const chartRanges = {
  week: {
    total: "۱۲,۸۴۰",
    labels: ["ش", "ی", "د", "س", "چ", "پ", "ج"],
    line: "M0 168 C35 164 48 134 83 145 S130 177 166 130 S215 115 250 128 S298 154 333 101 S380 116 416 85 S465 110 500 75 S550 91 583 54 S630 78 666 39 S699 51 720 25",
    point: [583, 54],
    tooltip: ["۳۴۸", "چهارشنبه"]
  },
  month: {
    total: "۴۸,۲۶۰",
    labels: ["۱", "۵", "۱۰", "۱۵", "۲۰", "۲۵", "۳۰"],
    line: "M0 178 C42 157 55 171 92 143 S143 148 180 119 S226 143 270 103 S320 120 360 91 S405 110 448 78 S496 95 535 63 S584 83 620 50 S680 67 720 30",
    point: [535, 63],
    tooltip: ["۱,۸۶۰", "۲۰ آذر"]
  },
  year: {
    total: "۵۲۸,۴۰۰",
    labels: ["فر", "ار", "خر", "تی", "مرد", "شه", "آب"],
    line: "M0 190 C45 174 60 162 95 169 S145 150 180 154 S225 126 270 139 S315 112 360 119 S405 100 450 109 S500 78 540 88 S585 64 625 73 S680 42 720 24",
    point: [625, 73],
    tooltip: ["۶۴,۲۱۰", "مرداد"]
  }
};

document.getElementById("chartRange").addEventListener("change", (event) => {
  const range = chartRanges[event.target.value];
  document.getElementById("chartTotal").textContent = range.total;
  document.querySelectorAll(".chart-x-labels span").forEach((label, index) => {
    label.textContent = range.labels[index];
  });
  document.querySelector(".chart-line").setAttribute("d", range.line);
  document.querySelector(".chart-fill").setAttribute("d", `${range.line} V220 H0Z`);
  document.querySelector(".chart-point").setAttribute("cx", range.point[0]);
  document.querySelector(".chart-point").setAttribute("cy", range.point[1]);
  document.querySelector(".chart-tooltip strong").textContent = range.tooltip[0];
  document.querySelector(".chart-tooltip span").textContent = range.tooltip[1];
  showToast(`بازه نمودار به «${event.target.options[event.target.selectedIndex].text}» تغییر کرد`);
});

document.getElementById("newProjectButton").addEventListener("click", () => {
  showToast("برای ساخت پروژه، نام و جزئیات آن را در فضای کاری وارد کنید.");
});
document.getElementById("inviteButton").addEventListener("click", () => {
  showToast("لینک دعوت اعضا به‌زودی آماده می‌شود.");
});
document.getElementById("notificationButton").addEventListener("click", () => {
  document.querySelector(".notification-dot").hidden = true;
  showToast("اعلان جدیدی برای نمایش وجود ندارد.");
});
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") {
    document.getElementById("sidebar").classList.remove("open");
    searchInput.blur();
  }
});
