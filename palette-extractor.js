import { activeWebTab } from "./workbench-tab.js";

export const paletteCopy = {
  vi: {
    paletteTitle: "Trích xuất bảng màu", paletteSummary: "Thống kê màu chữ, nền và viền từ CSS",
    paletteFilter: "Loại màu", paletteScan: "Quét lại", paletteCopy: "Sao chép bảng màu",
    paletteVariables: "Sao chép biến CSS"
  },
  en: {
    paletteTitle: "Color Palette Extractor", paletteSummary: "Count computed text, background and border colors",
    paletteFilter: "Color type", paletteScan: "Rescan", paletteCopy: "Copy palette",
    paletteVariables: "Copy CSS variables"
  }
};

const messages = {
  vi: { all: "Tất cả", text: "Chữ", background: "Nền", border: "Viền", loading: "Đang đọc màu…",
    empty: "Không có màu trong nhóm này.", ready: "Số màu", limited: "Mẫu giới hạn ở 2.000 phần tử.",
    unsupported: "Hãy mở trang HTTP/HTTPS có thể truy cập.", error: "Không thể đọc màu của trang.",
    copied: "Đã sao chép.", copyError: "Không thể ghi vào clipboard." },
  en: { all: "All", text: "Text", background: "Background", border: "Border", loading: "Reading colors…",
    empty: "No colors in this group.", ready: "Colors", limited: "Sample limited to 2,000 elements.",
    unsupported: "Open an accessible HTTP/HTTPS page.", error: "Could not read this page’s colors.",
    copied: "Copied.", copyError: "Could not write to the clipboard." }
};

function readPalette() {
  const counts = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
    acceptNode: element => element.matches("[data-dev-workbench-overlay], script, style, template, noscript")
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });

  function add(color, kind) {
    if (!color || color === "transparent" || /(?:^rgba\([^,]+,[^,]+,[^,]+,|\/)\s*0(?:\.0+)?\s*\)$/.test(color)) return;
    if (!counts.has(color)) counts.set(color, { color, text: 0, background: 0, border: 0 });
    counts.get(color)[kind]++;
  }

  let element = walker.nextNode();
  let scanned = 0;
  for (; element && scanned < 2000; element = walker.nextNode(), scanned++) {
    const style = getComputedStyle(element);
    if (style.visibility !== "visible" || !element.getClientRects().length) continue;
    if (Array.from(element.childNodes).some(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim())) {
      add(style.color, "text");
    }
    add(style.backgroundColor, "background");
    const borders = new Set();
    for (const side of ["top", "right", "bottom", "left"]) {
      if (Number.parseFloat(style.getPropertyValue("border-" + side + "-width")) > 0) {
        borders.add(style.getPropertyValue("border-" + side + "-color"));
      }
    }
    for (const color of borders) add(color, "border");
  }
  return { records: [...counts.values()], limited: Boolean(element) };
}

export function setupPaletteExtractor(language) {
  const byId = id => document.getElementById("palette-" + id);
  const filter = byId("filter");
  const status = byId("status");
  const list = byId("results");
  const scan = byId("scan");
  const palette = byId("copy");
  const variables = byId("variables");
  let result;
  let visible = [];
  let state = "empty";
  let busy = false;
  for (const type of ["all", "text", "background", "border"]) filter.add(new Option("", type));

  function render() {
    const copy = messages[language.value];
    for (const option of filter.options) option.textContent = copy[option.value];
    const kind = filter.value;
    const count = record => kind === "all" ? record.text + record.background + record.border : record[kind];
    visible = (result?.records ?? []).filter(record => count(record))
      .sort((a, b) => count(b) - count(a) || a.color.localeCompare(b.color));
    status.textContent = state === "ready" ? (visible.length ? copy.ready + " " + visible.length : copy.empty) :
      copy[state];
    if (result?.limited && state === "ready") status.textContent += " · " + copy.limited;
    scan.disabled = busy;
    palette.disabled = variables.disabled = busy || !visible.length;
    list.replaceChildren(...visible.map(record => {
      const row = document.createElement("li");
      const swatch = document.createElement("span");
      swatch.className = "palette-swatch";
      swatch.style.backgroundColor = record.color;
      swatch.setAttribute("aria-hidden", "true");
      row.append(swatch, record.color + " · " + count(record));
      return row;
    }));
  }

  async function refresh() {
    if (busy) return;
    busy = true;
    result = undefined;
    state = "loading";
    render();
    try {
      const tab = await activeWebTab();
      if (!tab) { state = "unsupported"; return; }
      const [injection] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: readPalette });
      result = injection.result;
      state = "ready";
    } catch { state = "error"; }
    finally { busy = false; render(); }
  }

  async function write(asVariables) {
    const colors = visible.map(record => record.color);
    const output = asVariables ? ":root {\n" +
      colors.map((color, index) => "  --color-" + (index + 1) + ": " + color + ";").join("\n") + "\n}" : colors.join("\n");
    try {
      await navigator.clipboard.writeText(output);
      status.textContent = messages[language.value].copied;
    } catch { status.textContent = messages[language.value].copyError; }
  }

  document.querySelector('[data-tool="palette"]').addEventListener("click", refresh);
  scan.addEventListener("click", refresh);
  filter.addEventListener("change", render);
  language.addEventListener("change", render);
  palette.addEventListener("click", () => write(false));
  variables.addEventListener("click", () => write(true));
  render();
}
