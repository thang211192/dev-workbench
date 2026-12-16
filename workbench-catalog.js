const tools = [
  ["NET-01", '[data-tool="cors"]', "API & Debug", "API & Debug"],
  ["CSS-08", "#open-color-picker", "HTML & CSS", "HTML & CSS", "Lấy màu", "Color Picker"],
  ["UI-03", "#open-screenshot", "Giao diện & QA", "UI & QA"],
  ["NEWS-08", "#open-link-extractor", "Báo điện tử", "News"],
  ["SEO-01", '[data-tool="seo"]', "SEO & hiệu năng", "SEO & Performance"]
];

export function normalizeSearch(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").trim();
}

export function readCatalogState(value, ids) {
  if (value?.schemaVersion !== 1) return { schemaVersion: 1, favorites: [], recent: [] };
  const clean = items => Array.isArray(items) ? [...new Set(items.filter(id => ids.has(id)))] : [];
  return { schemaVersion: 1, favorites: clean(value.favorites), recent: clean(value.recent).slice(0, 5) };
}

const copy = {
  vi: { search: "Tìm kiếm công cụ…", filters: "Bộ lọc công cụ", all: "Tất cả", favorites: "Yêu thích", recent: "Gần đây",
    featured: "Công cụ yêu thích", catalog: "Danh mục công cụ", count: n => n + " công cụ",
    pin: "Ghim", unpin: "Bỏ ghim", empty: "Không có công cụ phù hợp.", error: "Không thể lưu hoặc tải danh mục." },
  en: { search: "Search tools…", filters: "Tool filters", all: "All", favorites: "Favorites", recent: "Recent",
    featured: "Favorite tools", catalog: "Tool catalog", count: n => n + (n === 1 ? " tool" : " tools"),
    pin: "Pin", unpin: "Unpin", empty: "No matching tools.", error: "Could not load or save the catalog." }
};
const groupIcons = new Map([
  ["HTML & CSS", "‹/›"], ["UI & QA", "▣"], ["API & Debug", "›_"],
  ["SEO & Performance", "⌕"], ["News", "▤"], ["Data", "{ }"]
]);

export function setupCatalog(language, translate, extraTools = []) {
  const search = document.querySelector("#catalog-search");
  const filters = document.querySelector("#catalog-filter");
  const empty = document.querySelector("#catalog-empty");
  const error = document.querySelector("#catalog-error");
  const grid = document.querySelector(".tool-grid");
  const featured = document.querySelector("#catalog-pinned");
  const featuredGrid = document.querySelector("#pinned-grid");
  const heading = document.querySelector("#catalog-heading");
  const key = "workbenchCatalog";
  const groups = new Map();
  const entries = [...tools, ...extraTools].map(([id, selector, vi, en, ...aliases]) => {
    const card = document.querySelector(selector);
    const row = document.createElement("div");
    row.className = "catalog-row";
    const pin = document.createElement("button");
    pin.type = "button";
    pin.className = "catalog-pin";
    row.append(card, pin);
    card.querySelector("small").id = "summary-" + id;
    card.setAttribute("aria-describedby", "summary-" + id);
    if (!groups.has(en)) {
      const details = document.createElement("details");
      details.className = "catalog-group";
      const summary = document.createElement("summary");
      const icon = document.createElement("span");
      icon.className = "group-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = groupIcons.get(en);
      const label = document.createElement("span");
      const name = document.createElement("strong");
      const count = document.createElement("small");
      label.append(name, count);
      summary.append(icon, label);
      const list = document.createElement("div");
      list.className = "group-tools";
      details.append(summary, list);
      groups.set(en, { details, name, count, list, locales: { vi, en }, visible: 0 });
    }
    return { id, card, row, pin, aliases, group: groups.get(en) };
  });
  for (const name of groupIcons.keys()) grid.append(groups.get(name).details);
  groups.get("HTML & CSS").details.open = true;
  const ids = new Set(entries.map(entry => entry.id));
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  let state = readCatalogState(null, ids);
  let filter = "all";
  let expandedBeforeSearch;
  let pending = chrome.storage.local.get(key).then(data => {
    state = readCatalogState(data[key], ids);
    render();
  }).catch(() => { error.hidden = false; });

  function title(card, locale) {
    const label = card.querySelector("strong");
    return translate(locale, label.dataset.key) ?? label.textContent;
  }

  function render() {
    const locale = language.value;
    const labels = copy[locale];
    search.placeholder = labels.search;
    search.setAttribute("aria-label", labels.search);
    filters.setAttribute("aria-label", labels.filters);
    for (const button of filters.children) {
      button.textContent = labels[button.value];
      button.setAttribute("aria-pressed", String(button.value === filter));
    }
    heading.textContent = labels.catalog;
    document.querySelector("#pinned-heading").textContent = filter === "recent" ? labels.recent : labels.featured;
    document.querySelector("#catalog-count").textContent = labels.count(entries.length);
    empty.textContent = labels.empty;
    error.textContent = labels.error;
    const query = normalizeSearch(search.value);
    const words = query.split(/\s+/);
    if (query && !expandedBeforeSearch) expandedBeforeSearch = new Set(
      [...groups.values()].filter(group => group.details.open)
    );
    if (!query && expandedBeforeSearch) {
      for (const group of groups.values()) group.details.open = expandedBeforeSearch.has(group);
      expandedBeforeSearch = undefined;
    }

    const focused = document.activeElement;
    for (const group of groups.values()) group.visible = 0;
    const featuredIds = filter === "recent" ? state.recent : state.favorites;
    const promoted = new Set(featuredIds);
    const ordered = [...featuredIds.map(id => byId.get(id)), ...entries.filter(entry => !promoted.has(entry.id))];
    let featuredCount = 0;
    for (const { id, card, row, pin, group, aliases } of ordered) {
      const summary = card.querySelector("small");
      const text = normalizeSearch([
        id, ...aliases, ...Object.values(group.locales), title(card, "vi"), title(card, "en"),
        translate("vi", summary.dataset.key), translate("en", summary.dataset.key)
      ].join(" "));
      const promotedHere = promoted.has(id);
      row.hidden = (filter !== "all" && !promotedHere) || !words.every(word => text.includes(word));
      const container = promotedHere ? featuredGrid : group.list;
      container.append(row);
      const pinned = state.favorites.includes(id);
      pin.textContent = pinned ? "★" : "☆";
      pin.setAttribute("aria-pressed", String(pinned));
      pin.setAttribute("aria-label", (pinned ? labels.unpin : labels.pin) + " " + title(card, locale));
      if (!row.hidden) {
        if (promotedHere) featuredCount++;
        else group.visible++;
      }
    }

    let catalogCount = 0;
    for (const group of groups.values()) {
      group.name.textContent = group.locales[locale];
      group.count.textContent = labels.count(group.visible);
      group.details.hidden = !group.visible;
      if (query && group.visible) group.details.open = true;
      catalogCount += group.visible;
    }
    featured.hidden = !featuredCount;
    heading.hidden = !catalogCount;
    empty.hidden = Boolean(featuredCount || catalogCount);
    if (focused?.matches(".catalog-pin, .tool-card") && focused.getClientRects().length) focused.focus();
  }

  function update(change) {
    pending = pending.then(async () => {
      const next = change(state);
      await chrome.storage.local.set({ [key]: next });
      state = next;
      error.hidden = true;
      render();
    }).catch(() => { error.hidden = false; });
  }

  for (const { id, card, pin } of entries) {
    pin.addEventListener("click", () => update(value => ({
      ...value,
      favorites: value.favorites.includes(id) ? value.favorites.filter(item => item !== id) : [...value.favorites, id]
    })));
    card.addEventListener("click", () => update(value => ({
      ...value, recent: [id, ...value.recent.filter(item => item !== id)].slice(0, 5)
    })), { capture: true });
  }
  search.addEventListener("input", render);
  for (const button of filters.children) button.addEventListener("click", () => {
    filter = button.value;
    render();
  });
  language.addEventListener("change", render);
  document.querySelector("#catalog-version").textContent = "Dev Workbench · v" + chrome.runtime.getManifest().version;
  render();
}
