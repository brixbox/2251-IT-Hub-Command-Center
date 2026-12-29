/* ===== SITE INFO: update these whenever you upload changes ===== */
const SITE_INFO = { version: "1.1.0", updated: "December 29, 2026" };

/* =========================================================
   1. TOOL LIST: edit this part to add or change tools
   section:  "daily" or "weekly"
   category: "cash" or "reports"
   ========================================================= */
const LARK = "https://osgq579jzf49.sg.larksuite.com";

const TOOLS = [
  { id: "daily-stock-count", section: "daily", category: "cash", icon: "box",
    title: "2251 Daily Stock Count", desc: "Daily inventory count",
    keywords: "2251 daily stock count inventory",
    url: LARK + "/wiki/OJzHw5SjliZCc7kYLh8lr5jHgKh?from=from_copylink",
    subLinks: [
      { label: "Stock Count Form", url: "https://zuscoffee.sg.larksuite.com/share/base/form/shrlggn2fGdTPHfoVUGPBp5L9Qf" }
    ] },

  { id: "cash-management", section: "daily", category: "cash", icon: "wallet",
    title: "Cash Management Tracker", desc: "Cash overview & petty cash log",
    keywords: "cash management overview petty cash reconciliation",
    url: LARK + "/wiki/DHLowDPe4iSAYek62mllYzJ8gPg?sheet=BW70Zd",
    subLinks: [
      { label: "Cash Overview", url: LARK + "/wiki/DHLowDPe4iSAYek62mllYzJ8gPg?from=from_copylink&sheet=BW70Zd" },
      { label: "Petty Cash", url: LARK + "/wiki/DHLowDPe4iSAYek62mllYzJ8gPg?sheet=508596" }
    ] },

  { id: "cleaning-monitoring", section: "daily", category: "reports", icon: "checklist",
    title: "General Cleaning Monitoring", desc: "Cleaning checklist & log",
    keywords: "general cleaning monitoring checklist",
    url: LARK + "/share/base/form/shrlgpFqRJRapVRNzKkj2pJfllb",
    openLabel: "Open Form" },

  { id: "weekly-stocktake", section: "weekly", category: "cash", icon: "chart",
    title: "STOCKTAKE SHEET: Weekly", desc: "Weekly stocktake log",
    keywords: "stocktake sheet weekly inventory",
    url: LARK + "/wiki/WlHfwrOJyiGpXfklqx6l3sqmgJh?from=from_copylink&sheet=xURcxq" },

  { id: "weekly-status-report", section: "weekly", category: "reports", icon: "document",
    title: "Weekly Status Report", desc: "Weekly store summary",
    keywords: "weekly status report summary",
    url: "PASTE_LINK_HERE" },

  { id: "outlet-maintenance", section: "weekly", category: "reports", icon: "wrench",
    title: "Outlet Maintenance Tracker", desc: "Repairs & maintenance requests",
    keywords: "outlet maintenance tracker repairs",
    url: LARK + "/wiki/ArvGwkn0piNBdvkpeqBlWRRSgHd?from=from_copylink",
    subLinks: [
      { label: "Fit-out Form", url: "https://zuscoffee.sg.larksuite.com/share/base/form/shrlghQiLjEgTPWqEqpGrqs3Brh?chunked=false" }
    ] }
];

/* ===== Categories: a tool can belong to more than one ===== */
const CATS = { daily: "Daily Operations", cash: "Cash & Stock", clean: "Cleaning & Quality",
  reports: "Reports & Performance", maint: "Maintenance & Equipment", training: "Training & Development" };
const TOOL_CATS = {
  "daily-stock-count": ["cash", "daily"], "cash-management": ["cash", "daily"],
  "cleaning-monitoring": ["clean", "daily"], "weekly-stocktake": ["cash"],
  "weekly-status-report": ["reports"], "outlet-maintenance": ["maint"]
};
const catsOf = (id) => TOOL_CATS[id] || ["reports"];

/* ===== Icons: simple line drawings, no downloads needed ===== */
const LUCIDE_NAMES = { box: "package", checklist: "list-checks", chart: "chart-column",
  document: "file-text", grid: "layout-dashboard" };

function iconSvg(name, size) {
  return '<i data-lucide="' + (LUCIDE_NAMES[name] || name) + '" width="' + size + '" height="' + size +
    '" stroke-width="1.8" aria-hidden="true"></i>';
}

/* ===== 2. Storage (swap for a cloud database later) ===== */
const PIN_STORAGE_KEY = "brix_hub_pinned_cards_v1"; // unchanged, so saved pins still work

function loadPinnedIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PIN_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function savePinnedIds(ids) {
  try {
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Storage is unavailable (for example, private mode).
  }
}

/* ===== 3. Build the cards ===== */
const $ = (id) => document.getElementById(id);
const searchInput = $("searchInput");
const pinnedGrid = $("pinnedGrid");
const sectionGrids = { daily: $("dailyGrid"), weekly: $("weeklyGrid") };
let activeCategory = "all";
let cards = [];

function isPlaceholderUrl(url) {
  const trimmed = (url || "").trim();
  return !trimmed || trimmed === "#" || trimmed === "None" || trimmed.includes("PASTE_");
}

function createCard(tool) {
  const card = $("cardTemplate").content.firstElementChild.cloneNode(true);
  const find = (selector) => card.querySelector(selector);
  const ready = !isPlaceholderUrl(tool.url);
  const subLinks = tool.subLinks || [];

  card.dataset.id = tool.id;
  card.dataset.section = tool.section;
  card.dataset.category = tool.category;

  find(".icon").innerHTML = iconSvg(tool.icon, 24);
  find(".title").textContent = tool.title;
  find(".desc").textContent = tool.desc;

  const status = find(".status-tag");
  status.textContent = ready ? "Ready" : "Not Ready";
  status.classList.toggle("needs-link", !ready);

  subLinks.forEach((item) => {
    const link = document.createElement("a");
    link.className = "pill";
    link.textContent = item.label;
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener";
    find(".sub-links").appendChild(link);
  });

  const openButton = find(".open-btn");
  openButton.textContent = tool.openLabel || "Open Tool";
  if (ready) {
    openButton.href = tool.url;
  } else {
    openButton.setAttribute("aria-disabled", "true");
  }

  find(".copy-btn")?.remove();
  openButton.insertAdjacentHTML("beforeend", iconSvg("external-link", 16));

  find(".pin-btn").addEventListener("click", () => {
    const current = loadPinnedIds();
    savePinnedIds(current.includes(tool.id)
      ? current.filter((id) => id !== tool.id)
      : [...current, tool.id]);
    renderPins();
    applyFilters();
  });

  // Compact layout: icon, title, copy and pin share one row
  const pinButton = find(".pin-btn");
  find(".icon").after(find(".title"));
  find(".card-top").append(pinButton);
  find(".card-top").after(status);

  card.dataset.ready = ready ? "yes" : "no";
  card.searchText = [
    ...catsOf(tool.id).map((key) => CATS[key]),
    tool.title, tool.desc, tool.keywords, status.textContent,
    ...subLinks.map((item) => item.label)
  ].join(" ").toLowerCase();

  return card;
}

/* ===== 4. Pins, filters, search and statistics ===== */
function renderPins() {
  const pinnedIds = loadPinnedIds();
  sectionGrids.weekly.querySelectorAll(".group-label").forEach((label) => label.remove());

  // "Pinned & Daily": pinned tools first, then the daily tools.
  pinnedIds.forEach((id) => {
    const card = cards.find((c) => c.dataset.id === id);
    if (card) sectionGrids.daily.appendChild(card);
  });
  const rest = cards.filter((card) => !pinnedIds.includes(card.dataset.id));
  rest.filter((c) => c.dataset.section === "daily").forEach((c) => sectionGrids.daily.appendChild(c));

  // Weekly tools, grouped by category.
  Object.keys(CATS).forEach((key) => {
    const group = rest.filter((c) => c.dataset.section === "weekly" && catsOf(c.dataset.id)[0] === key);
    if (!group.length) return;
    const label = document.createElement("h3");
    label.className = "group-label";
    label.dataset.group = key;
    label.textContent = CATS[key];
    sectionGrids.weekly.append(label, ...group);
  });

  cards.forEach((card) => {
    const isPinned = pinnedIds.includes(card.dataset.id);
    const button = card.querySelector(".pin-btn");
    card.classList.toggle("pinned", isPinned);
    button.classList.toggle("active", isPinned);
    button.innerHTML = iconSvg("pin", 20);
    const name = card.querySelector(".title").textContent;
    button.title = isPinned ? "Unpin" : "Pin";
    button.setAttribute("aria-label", (isPinned ? "Unpin " : "Pin ") + name);
    button.setAttribute("aria-pressed", String(isPinned));
  });
  $("statPinned").textContent = cards.filter((c) => pinnedIds.includes(c.dataset.id)).length;
}

function matchesFilter(card) {
  if (activeCategory === "all") return true;
  if (activeCategory === "ready") return card.dataset.ready === "yes";
  if (activeCategory === "needs") return card.dataset.ready === "no";
  if (activeCategory === "pinned") return loadPinnedIds().includes(card.dataset.id);
  return catsOf(card.dataset.id).includes(activeCategory);
}

function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();
  cards.forEach((card) =>
    card.classList.toggle("hidden", !(matchesFilter(card) && card.searchText.includes(term))));

  pinnedGrid.classList.add("hidden");
  $("pinnedSectionTitle").classList.add("hidden");
  Object.values(sectionGrids).forEach((grid) => {
    const empty = !grid.querySelector(".card:not(.hidden)");
    grid.classList.toggle("hidden", empty);
    grid.previousElementSibling.classList.toggle("hidden", empty);
  });
  sectionGrids.weekly.querySelectorAll(".group-label").forEach((label) => {
    label.hidden = !cards.some((c) => c.parentElement === sectionGrids.weekly &&
      !c.classList.contains("hidden") && catsOf(c.dataset.id)[0] === label.dataset.group);
  });

  // The 3D guide counts as the Training item.
  const guide = document.querySelector('a[href="schaerer-barista.html"]:not(.nav-link)');
  let guideShown = false;
  if (guide) {
    guideShown = ["all", "training"].includes(activeCategory) &&
      "schaerer barista 3d guide training & development quiz coffee machine".includes(term);
    guide.style.display = guideShown ? "flex" : "none";
  }
  $("emptyMessage").textContent = "No tools found. Try another word or tap All.";
  $("emptyMessage").hidden = guideShown || cards.some((card) => !card.classList.contains("hidden"));
}

/* ===== 5. Sidebar ===== */
const smallScreen = window.matchMedia("(max-width: 900px)");

function closeMobileMenu() {
  document.body.classList.remove("sidebar-open");
  $("overlay").hidden = true;
}

$("menuToggle").addEventListener("click", () => {
  if (smallScreen.matches) {
    const open = document.body.classList.toggle("sidebar-open");
    $("overlay").hidden = !open;
  } else {
    document.body.classList.toggle("sidebar-collapsed");
  }
});
$("overlay").addEventListener("click", closeMobileMenu);
smallScreen.addEventListener("change", closeMobileMenu);

/* ===== 6. Start ===== */
document.querySelectorAll(".filter-btn").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".filter-btn").forEach((other) =>
      other.classList.toggle("active", other.dataset.category === activeCategory));
    applyFilters();
    closeMobileMenu();
  });
});
searchInput.addEventListener("input", applyFilters);

cards = TOOLS.map(createCard);
$("statTotal").textContent = TOOLS.length;
$("statReady").textContent = TOOLS.filter((tool) => !isPlaceholderUrl(tool.url)).length;
$("statNeeds").textContent = TOOLS.filter((tool) => isPlaceholderUrl(tool.url)).length;
renderPins();
applyFilters();

/* ===== 7. Light and dark mode ===== */
const THEME_KEY = "hub_theme";
const themeButton = $("themeToggle");

function showThemeLabel() {
  const dark = document.documentElement.dataset.theme === "dark";
  themeButton.innerHTML = iconSvg(dark ? "sun" : "moon", 20);
  themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // The theme still changes, but will not be remembered.
  }
  showThemeLabel();
});

showThemeLabel();

/* ===== 8. Greeting and live clock (Philippine time) ===== */
const heading = document.querySelector(".page-heading");
const headingText = document.createElement("div");
const greeting = document.createElement("p");
headingText.append(greeting, ...heading.children);

const clockBox = document.createElement("div");
const clockTime = document.createElement("strong");
const clockDate = document.createElement("span");
clockBox.append(clockTime, clockDate);
heading.append(headingText, clockBox);

// Greeting and clock share the first row; title and subtitle go below.
heading.style.cssText = "display:grid; grid-template-columns:1fr auto; align-items:center; column-gap:12px;";
headingText.style.display = "contents";
[...headingText.children].forEach((item) => (item.style.gridColumn = "1 / -1"));
greeting.style.cssText = "grid-column:1; grid-row:1; font-weight:600;";
clockBox.style.cssText = "grid-column:2; grid-row:1; text-align:right; line-height:1.3;";
clockTime.style.cssText = "display:block; font-size:0.9rem; font-weight:600; font-variant-numeric:tabular-nums;";
clockDate.style.cssText = "display:block; font-size:0.7rem; color:var(--muted);";

function updateClock() {
  const now = new Date();
  const zone = { timeZone: "Asia/Manila" };
  const hour = Number(new Intl.DateTimeFormat("en-GB", { ...zone, hour: "2-digit", hourCycle: "h23" }).format(now));
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

  greeting.textContent = "Good " + part + ", team!";
  clockTime.textContent = now.toLocaleTimeString("en-PH", { ...zone, hour: "numeric", minute: "2-digit" });
  clockDate.textContent = now.toLocaleDateString("en-PH", { ...zone, weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

updateClock();
setInterval(updateClock, 1000);

/* ===== 9. Sidebar icons ===== */
const NAV_ITEMS = { all: ["grid", "All Tools"], cash: ["wallet", "Cash & Stock"], reports: ["document", "Reports & Ops"] };

document.querySelectorAll(".nav-link").forEach((button) => {
  const [icon, label] = NAV_ITEMS[button.dataset.category];
  button.innerHTML = iconSvg(icon, 20) + '<span style="margin-left:10px; vertical-align:middle">' + label + "</span>";
});

/* ===== 10. Recently opened (saved on this device) ===== */
const RECENT_KEY = "hub_recent_links";
const RECENT_LIMIT = 3;

// Every openable link, so saved entries always use the latest address.
const ALL_LINKS = TOOLS.flatMap((tool) => [
  ...(isPlaceholderUrl(tool.url) ? [] : [{ label: tool.title, url: tool.url, icon: tool.icon }]),
  ...(tool.subLinks || []).map((item) => ({ label: item.label, url: item.url, icon: tool.icon }))
]);

const recentTitle = document.createElement("h2");
recentTitle.className = "section-title";
recentTitle.textContent = "Recently opened";
const recentList = document.createElement("div");
recentList.className = "sub-links";
$("pinnedSectionTitle").before(recentTitle, recentList);

function loadRecent() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function renderRecent() {
  const items = loadRecent()
    .map((label) => ALL_LINKS.find((link) => link.label === label))
    .filter(Boolean)
    .slice(0, RECENT_LIMIT);

  recentList.textContent = "";
  items.forEach((item) => {
    const link = document.createElement("a");
    link.className = "pill";
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.innerHTML = iconSvg(item.icon, 18);
    link.append("\u00a0 " + item.label);
    recentList.appendChild(link);
  });
  recentTitle.hidden = items.length === 0;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a.open-btn[href], a.pill");
  if (!link) return;
  const href = link.getAttribute("href");
  const card = link.closest(".card");
  let label;
  if (!card) {
    label = link.textContent.trim();
  } else if (link.classList.contains("open-btn")) {
    label = TOOLS.find((tool) => tool.id === card.dataset.id).title;
  } else {
    label = link.textContent.trim();
  }
  if (!ALL_LINKS.some((item) => item.label === label && item.url === href)) return;

  const next = [label, ...loadRecent().filter((saved) => saved !== label)].slice(0, RECENT_LIMIT);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: the link still opens.
  }
  setTimeout(renderRecent, 0);
});

renderRecent();

/* ===== 11. Cleaner heading spacing ===== */
const pageTitle = heading.querySelector("h1");
const subtitle = pageTitle.nextElementSibling;
const phoneScreen = window.matchMedia("(max-width: 480px)");

greeting.style.alignSelf = "start";  // line up with the top of the clock
clockBox.style.alignSelf = "start";
pageTitle.style.marginTop = "14px";  // more space above the title

function fitHeading() {
  subtitle.hidden = phoneScreen.matches; // fewer words on phones
}
phoneScreen.addEventListener("change", fitHeading);
fitHeading();

/* ===== 12. Site icon (browser tab and home screen) ===== */
["icon", "apple-touch-icon"].forEach((type) => {
  const link = document.createElement("link");
  link.rel = type;
  link.href = "icon.png";
  document.head.appendChild(link);
});

/* ===== 13. Today's reminder: edit the text inside the quotes ===== */
const DAILY_REMINDER = "Opening and Closing Checklist";
const WEEKLY_REMINDERS = {
  Monday: "Coffee Machine Calibration",
  Tuesday: "RCI Delivery",
  Wednesday: "RCI Ordering and Coffee Machine Calibration",
  Thursday: "Weekly Pastries Count and Pastries Ordering",
  Friday: "Coffee Machine Calibration",
  Saturday: "General Cleaning",
  Sunday: "General Cleaning"
};

const reminder = document.createElement("section");
reminder.setAttribute("aria-label", "Reminder for today");
reminder.style.cssText = "margin-bottom:24px; padding:8px 12px; border:1px solid #f59e0b; border-radius:8px; " +
  "background:rgba(245,158,11,0.12); animation:fade-up 0.8s ease-out 0.35s backwards;";
document.querySelector(".filters").before(reminder); // between statistics and filters

const BELL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle">' +
  '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z M10 21h4"/></svg>';

function showReminder() {
  const today = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Asia/Manila" }).format(new Date());
  const tasks = [WEEKLY_REMINDERS[today], DAILY_REMINDER].filter(Boolean);
  reminder.innerHTML = '<h2 style="font-size:0.75rem">' + BELL +
    ' <span style="vertical-align:middle">REMINDER FOR TODAY (' + today + ")</span></h2>" +
    '<ul style="margin:4px 0 0 18px; font-size:0.75rem">' + tasks.map((task) => "<li>" + task + "</li>").join("") + "</ul>";
  reminder.hidden = tasks.length === 0;
}

showReminder();
setInterval(showReminder, 60000); // changes over at midnight

/* ===== 14. Slower animation when pinning or unpinning ===== */
const PIN_ANIMATION_MS = 1400; // bigger number = slower

document.addEventListener("click", (event) => {
  const button = event.target.closest(".pin-btn");
  if (!button) return;

  cards.forEach((card) => (card.style.animation = "none")); // only the tapped card moves
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  button.closest(".card").animate(
    [
      { opacity: 0, transform: "translateY(30px)" },
      { opacity: 1, transform: "translateY(0)" }
    ],
    { duration: PIN_ANIMATION_MS, easing: "ease-out" }
  );
});

/* ===== 15. Schaerer 3D Guide: its own button and menu link ===== */
function guideLink(className, css, html) {
  const link = document.createElement("a");
  link.href = "schaerer-barista.html";
  link.target = "_blank";
  link.rel = "noopener";
  link.className = className;
  link.style.cssText = css;
  link.innerHTML = html;
  return link;
}

const CUP = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0">' +
  '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z M17 11h1a3 3 0 0 1 0 6h-2 M8 3v3 M12 3v3"/></svg>';

// Unique button on the dashboard
document.querySelector(".filters").before(guideLink("",
  "display:flex; align-items:center; gap:12px; margin-bottom:24px; padding:14px 18px; border-radius:14px; " +
  "text-decoration:none; color:#ffffff; background:linear-gradient(120deg, #273880, #b45309); " +
  "box-shadow:0 6px 16px rgba(39,56,128,0.3); animation:fade-up 0.8s ease-out 0.35s backwards;",
  CUP + '<span style="flex:1"><strong style="display:block">Schaerer Barista 3D Guide</strong>' +
  '<small>Learn the machine and take the quiz</small></span><span aria-hidden="true">›</span>'));

// Link inside the burger menu
document.querySelector("#sidebar nav").appendChild(guideLink("nav-link", "text-decoration:none;",
  CUP.replace(/28/g, "20").replace("flex-shrink:0", "vertical-align:middle") +
  '<span style="margin-left:10px; vertical-align:middle">3D Barista Guide</span>'));

/* ===== 16. Dashboard structure: filters, clickable summary, clear search ===== */
const filterBar = document.querySelector(".filters");
const sideNav = document.querySelector("#sidebar nav");
filterBar.textContent = "";
sideNav.querySelectorAll(".filter-btn").forEach((button) => button.remove());

function setFilter(key) {
  activeCategory = key;
  document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b.dataset.category === key));
  applyFilters();
  closeMobileMenu();
}

const guideMenuLink = sideNav.querySelector("a.nav-link");
Object.entries({ all: "All", ...CATS }).forEach(([key, label]) => {
  [["chip", filterBar], ["nav-link", sideNav]].forEach(([style, parent]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-btn " + style + (key === "all" ? " active" : "");
    button.dataset.category = key;
    button.textContent = label;
    button.addEventListener("click", () => setFilter(key));
    parent.insertBefore(button, parent === sideNav ? guideMenuLink : null);
  });
});

[["statTotal", "all"], ["statReady", "ready"], ["statNeeds", "needs"], ["statPinned", "pinned"]].forEach(([id, key]) => {
  const box = $(id).parentElement;
  box.setAttribute("role", "button");
  box.tabIndex = 0;
  box.style.cursor = "pointer";
  box.addEventListener("click", () => setFilter(key));
  box.addEventListener("keydown", (e) => { if (e.key === "Enter") setFilter(key); });
});
$("statNeeds").nextElementSibling.textContent = "Not Ready";
sectionGrids.daily.previousElementSibling.textContent = "Pinned & Daily Tools";
sectionGrids.weekly.previousElementSibling.textContent = "Weekly & Ongoing Trackers";

const clearButton = document.createElement("button");
clearButton.type = "button";
clearButton.className = "menu-btn";
clearButton.textContent = "✕";
clearButton.setAttribute("aria-label", "Clear search");
clearButton.hidden = true;
searchInput.after(clearButton);
searchInput.placeholder = "Search tools or category";
searchInput.addEventListener("input", () => (clearButton.hidden = !searchInput.value));
clearButton.addEventListener("click", () => {
  searchInput.value = "";
  clearButton.hidden = true;
  applyFilters();
  searchInput.focus();
});
applyFilters();

/* ===== 17. Icons, swipe hint and footer ===== */
function useBellIcon() {
  const old = reminder.querySelector("h2 svg:not([data-lucide])");
  if (old) old.outerHTML = iconSvg("bell", 16);
}
new MutationObserver(useBellIcon).observe(reminder, { childList: true });
useBellIcon();

$("menuToggle").setAttribute("aria-label", "Show or hide menu");
const banner = document.querySelector('a[href="schaerer-barista.html"]:not(.nav-link)');
if (banner) {
  banner.querySelector("svg").outerHTML = iconSvg("graduation-cap", 28);
  banner.lastElementChild.innerHTML = iconSvg("chevron-right", 20);
  guideMenuLink.querySelector("svg").outerHTML = iconSvg("graduation-cap", 20);
}
const NAV_ICONS = { all: "layout-dashboard", daily: "calendar-check", cash: "wallet", clean: "list-checks",
  reports: "chart-no-axes-combined", maint: "wrench", training: "graduation-cap" };
sideNav.querySelectorAll(".filter-btn").forEach((button) =>
  button.insertAdjacentHTML("afterbegin", iconSvg(NAV_ICONS[button.dataset.category], 20)));

const searchIcon = document.createElement("span");
searchIcon.className = "search-icon";
searchIcon.innerHTML = iconSvg("search", 18);
searchInput.before(searchIcon);
clearButton.innerHTML = iconSvg("x", 18);

// Swipe hint for the category bar
const filterWrap = document.createElement("div");
filterWrap.className = "filter-wrap";
filterBar.before(filterWrap);
filterWrap.append(filterBar);
filterWrap.insertAdjacentHTML("beforeend", '<span class="swipe-hint" aria-hidden="true">' + iconSvg("chevron-right", 18) + "</span>");

function updateSwipeHint() {
  const max = filterBar.scrollWidth - filterBar.clientWidth;
  filterWrap.classList.toggle("more-right", filterBar.scrollLeft < max - 4);
  filterWrap.classList.toggle("more-left", filterBar.scrollLeft > 4);
}
filterBar.addEventListener("scroll", updateSwipeHint, { passive: true });
new ResizeObserver(updateSwipeHint).observe(filterBar);
document.fonts?.ready.then(updateSwipeHint);
updateSwipeHint();

// Footer
const footer = document.querySelector("footer") || document.querySelector(".main").appendChild(document.createElement("footer"));
footer.innerHTML = "<strong>2251 IT HUB</strong><span>Outlet Operations Command Center</span>" +
  "<span>Version " + SITE_INFO.version + " • Website updated " + SITE_INFO.updated + "</span>" +
  "<span>The update date is for this website, not for data in the trackers.</span>" +
  "<span>For internal use by authorized 2251 IT HUB staff only.</span>";

// Load Lucide, then draw every icon (including ones added later)
const lucideScript = document.createElement("script");
lucideScript.src = "https://cdn.jsdelivr.net/npm/lucide@0.469.0/dist/umd/lucide.min.js";
lucideScript.onload = () => {
  const draw = () => { if (document.querySelector("i[data-lucide]")) lucide.createIcons(); };
  $("menuToggle").innerHTML = iconSvg("menu", 22);
  new MutationObserver(draw).observe(document.body, { childList: true, subtree: true });
  draw();
};
document.head.appendChild(lucideScript);

/* ===== 18. One clear button inside the search box (works on iPhone too) ===== */
const searchWrap = document.createElement("div");
searchWrap.className = "search-wrap";
searchIcon.before(searchWrap);
searchWrap.append(searchIcon, searchInput, clearButton);
clearButton.className = "search-clear";

/* ===== 19. Expandable search ===== */
let hadText = false;

function setSearchOpen(open) {
  searchWrap.classList.toggle("open", open);
  searchInput.tabIndex = 0;
}

searchWrap.addEventListener("click", (event) => {
  if (searchWrap.classList.contains("open") || clearButton.contains(event.target)) return;
  setSearchOpen(true);
  searchInput.focus();
});
searchInput.addEventListener("focus", () => setSearchOpen(true));
searchInput.addEventListener("blur", () =>
  setTimeout(() => {
    if (!searchInput.value && !searchWrap.contains(document.activeElement)) setSearchOpen(false);
  }, 200));

// ✕ clears the text first; tapping it again (when empty) closes the search
clearButton.addEventListener("pointerdown", () => (hadText = Boolean(searchInput.value)));
clearButton.addEventListener("click", () => {
  if (hadText) return;
  searchInput.blur();
  setSearchOpen(false);
});
searchInput.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  searchInput.value = "";
  clearButton.hidden = true;
  applyFilters();
  searchInput.blur();
  setSearchOpen(false);
});
setSearchOpen(false);

/* ===== 20. Sidebar polish ===== */
const sidebarBox = $("sidebar");
sidebarBox.querySelector(".brand").innerHTML =
  "<small>ZUS COFFEE</small><strong>2251 IT HUB</strong><span>Command Center</span>";

function sectionLabel(text, beforeElement) {
  const label = document.createElement("p");
  label.className = "nav-section";
  label.textContent = text;
  sideNav.insertBefore(label, beforeElement);
}
sectionLabel("Main Menu", sideNav.querySelector('.filter-btn[data-category="all"]'));
sectionLabel("Learning & Development", sideNav.querySelector('.filter-btn[data-category="training"]'));

const about = document.createElement("div");
about.className = "sidebar-about";
about.innerHTML = "<strong>About</strong><span>Outlet Operations Command Center</span>" +
  "<span>Version " + SITE_INFO.version + " • Internal use only</span>";
sidebarBox.appendChild(about);
