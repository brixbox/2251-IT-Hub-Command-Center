/* =========================================================
   1. TOOL LIST: edit this part to add or change tools
   section:  "daily" or "weekly"
   category: "cash" or "reports"
   ========================================================= */
const LARK = "https://osgq579jzf49.sg.larksuite.com";

const TOOLS = [
  { id: "daily-stock-count", section: "daily", category: "cash", icon: "📦",
    title: "2251 Daily Stock Count", desc: "Daily inventory count",
    keywords: "2251 daily stock count inventory",
    url: LARK + "/wiki/OJzHw5SjliZCc7kYLh8lr5jHgKh?from=from_copylink" },

  { id: "cash-management", section: "daily", category: "cash", icon: "💰",
    title: "Cash Management Tracker", desc: "Cash overview & petty cash log",
    keywords: "cash management overview petty cash reconciliation",
    url: LARK + "/wiki/DHLowDPe4iSAYek62mllYzJ8gPg?sheet=BW70Zd",
    subLinks: [
      { label: "Cash Overview", url: LARK + "/wiki/DHLowDPe4iSAYek62mllYzJ8gPg?from=from_copylink&sheet=BW70Zd" },
      { label: "Petty Cash", url: LARK + "/wiki/DHLowDPe4iSAYek62mllYzJ8gPg?sheet=508596" }
    ] },

  { id: "cleaning-monitoring", section: "daily", category: "reports", icon: "🧹",
    title: "General Cleaning Monitoring", desc: "Cleaning checklist & log",
    keywords: "general cleaning monitoring checklist",
    url: LARK + "/share/base/form/shrlgpFqRJRapVRNzKkj2pJfllb" },

  { id: "weekly-stocktake", section: "weekly", category: "cash", icon: "📊",
    title: "STOCKTAKE SHEET: Weekly", desc: "Weekly stocktake log",
    keywords: "stocktake sheet weekly inventory",
    url: LARK + "/wiki/WlHfwrOJyiGpXfklqx6l3sqmgJh?from=from_copylink&sheet=xURcxq" },

  { id: "weekly-status-report", section: "weekly", category: "reports", icon: "📝",
    title: "Weekly Status Report", desc: "Weekly store summary",
    keywords: "weekly status report summary",
    url: "PASTE_LINK_HERE" },

  { id: "outlet-maintenance", section: "weekly", category: "reports", icon: "🛠️",
    title: "Outlet Maintenance Tracker", desc: "Repairs & maintenance requests",
    keywords: "outlet maintenance tracker repairs",
    url: LARK + "/wiki/ArvGwkn0piNBdvkpeqBlWRRSgHd?from=from_copylink" }
];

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

  find(".icon").textContent = tool.icon;
  find(".title").textContent = tool.title;
  find(".desc").textContent = tool.desc;

  const status = find(".status-tag");
  status.textContent = ready ? "Ready" : "Needs link";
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
  if (ready) {
    openButton.href = tool.url;
  } else {
    openButton.setAttribute("aria-disabled", "true");
  }

  const copyButton = find(".copy-btn");
  copyButton.addEventListener("click", async () => {
    if (!ready) {
      copyButton.textContent = "Add URL first";
    } else {
      try {
        await navigator.clipboard.writeText(tool.url);
        copyButton.textContent = "Copied!";
      } catch {
        copyButton.textContent = "Copy failed";
      }
    }
    setTimeout(() => (copyButton.textContent = "Copy link"), 1400);
  });

  find(".pin-btn").addEventListener("click", () => {
    const current = loadPinnedIds();
    savePinnedIds(current.includes(tool.id)
      ? current.filter((id) => id !== tool.id)
      : [...current, tool.id]);
    renderPins();
    applyFilters();
  });

  card.searchText = [
    tool.title, tool.desc, tool.keywords, status.textContent,
    ...subLinks.map((item) => item.label)
  ].join(" ").toLowerCase();

  return card;
}

/* ===== 4. Pins, filters, search and statistics ===== */
function renderPins() {
  const pinnedIds = loadPinnedIds();

  // Put every card back in its own section, then move pinned ones up.
  cards.forEach((card) => sectionGrids[card.dataset.section].appendChild(card));
  pinnedIds.forEach((id) => {
    const card = cards.find((c) => c.dataset.id === id);
    if (card) pinnedGrid.appendChild(card);
  });

  cards.forEach((card) => {
    const isPinned = pinnedIds.includes(card.dataset.id);
    const button = card.querySelector(".pin-btn");
    card.classList.toggle("pinned", isPinned);
    button.classList.toggle("active", isPinned);
    button.textContent = isPinned ? "Pinned" : "Pin";
    button.setAttribute("aria-pressed", String(isPinned));
  });

  $("statPinned").textContent = pinnedGrid.children.length;
}

function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();

  cards.forEach((card) => {
    const inCategory = activeCategory === "all" || card.dataset.category === activeCategory;
    card.classList.toggle("hidden", !(inCategory && card.searchText.includes(term)));
  });

  // Hide headings that have nothing under them.
  [pinnedGrid, ...Object.values(sectionGrids)].forEach((grid) => {
    const empty = !grid.querySelector(".card:not(.hidden)");
    grid.classList.toggle("hidden", empty);
    grid.previousElementSibling.classList.toggle("hidden", empty);
  });

  $("emptyMessage").hidden = cards.some((card) => !card.classList.contains("hidden"));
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
  themeButton.textContent = dark ? "☀️ Light" : "🌙 Dark";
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