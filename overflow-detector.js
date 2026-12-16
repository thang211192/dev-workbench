export const overflowCopy = {
  vi: {
    overflowTitle: "Kiểm tra tràn ngang", overflowSummary: "Tìm phần tử vượt chiều rộng và vùng cuộn riêng",
    loading: "Đang mở công cụ kiểm tra tràn…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở công cụ kiểm tra tràn.", scan: "Quét lại", stop: "Đóng", scanning: "Đang quét khung chính…",
    scope: "Ảnh chụp trạng thái bố cục hiện tại · Khung chính",
    suspect: "Nghi ngờ làm tràn trang", contained: "Nằm trong vùng cuộn hoặc cắt ngang riêng",
    empty: "Không tìm thấy mục trong mẫu quét.", limit: "Đã đạt giới hạn mẫu.", scanned: "Phần tử đã duyệt",
    removed: "Phần tử đã bị gỡ. Hãy quét lại."
  },
  en: {
    overflowTitle: "Overflow Detector", overflowSummary: "Find elements extending past the viewport and local scrollers",
    loading: "Opening Overflow Detector…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open Overflow Detector.", scan: "Rescan", stop: "Close", scanning: "Scanning the main frame…",
    scope: "Current layout snapshot · Main frame",
    suspect: "Suspected page overflow", contained: "Inside a local horizontal scroller or clipping region",
    empty: "No results in the scanned sample.", limit: "Sample limit reached.", scanned: "Elements scanned",
    removed: "The element was removed. Rescan the page."
  }
};

export function startOverflowDetector(copy) {
  globalThis.devWorkbenchOverflow?.();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "overflow-detector";
  host.style.cssText = "all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important";
  const root = host.attachShadow({ mode: "open" });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    .highlight{position:fixed;outline:2px solid #a855f7;background:#a855f725}
    section{pointer-events:auto;position:fixed;right:12px;bottom:12px;width:min(440px,calc(100vw - 24px));max-height:55vh;
      overflow:auto;box-sizing:border-box;padding:12px;background:#fbf7ff;color:#352048;border:1px solid #e9d9f2;
      border-radius:12px;font:14px/1.5 "Segoe UI",sans-serif;box-shadow:0 8px 30px #35204840}
    h2,h3,p{margin:0 0 8px}h2{font-size:16px}h3{font-size:14px}
    button{font:inherit;color:inherit;background:white;border:1px solid #bd96e5;border-radius:6px;padding:3px 8px;margin:2px;overflow-wrap:anywhere}
    button:focus-visible{outline:3px solid #b94498}li{margin:4px 0}
  `);
  root.adoptedStyleSheets = [sheet];
  const panel = document.createElement("section");
  panel.lang = copy.locale;
  panel.setAttribute("aria-label", copy.overflowTitle);
  function add(parent, tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.append(node);
    return node;
  }
  const highlight = document.createElement("div");
  highlight.className = "highlight";
  highlight.hidden = true;
  root.append(highlight, panel);
  add(panel, "h2", copy.overflowTitle);
  add(panel, "p", copy.scope);
  const status = add(panel, "p", copy.scanning);
  status.setAttribute("role", "status");
  const close = add(panel, "button", copy.stop);
  const scan = add(panel, "button", copy.scan);
  const results = add(panel, "div", "");
  let scanFrame = 0;
  let drawFrame = 0;
  let selected;

  function stop() {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(scanFrame);
    cancelAnimationFrame(drawFrame);
    host.remove();
    delete globalThis.devWorkbenchOverflow;
  }

  function show() {
    drawFrame = 0;
    highlight.hidden = !selected?.isConnected;
    if (highlight.hidden) return;
    const { x, y, width, height } = selected.getBoundingClientRect();
    Object.assign(highlight.style, { left: x + "px", top: y + "px", width: width + "px", height: height + "px" });
  }

  function schedule() {
    if (!drawFrame) drawFrame = requestAnimationFrame(show);
  }

  function selectorFor(node) {
    const parts = [];
    while (node && node !== document.body) {
      if (node.id && document.querySelectorAll("#" + CSS.escape(node.id)).length === 1) {
        parts.unshift("#" + CSS.escape(node.id));
        return parts.join(" > ");
      }
      let index = 1;
      for (let sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) index++;
      parts.unshift(CSS.escape(node.localName) + ":nth-child(" + index + ")");
      node = node.parentElement;
    }
    return ["body", ...parts].join(" > ");
  }

  function scanPage() {
    results.replaceChildren();
    selected = null;
    show();
    scan.disabled = true;
    status.textContent = copy.scanning;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
      acceptNode(node) {
        return node.matches("[data-dev-workbench-overlay], [id^='dev-workbench-']")
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    const groups = { suspect: [], contained: [] };
    const clip = new WeakMap();
    const limit = 5000;
    let scanned = 0;
    const documentWidth = document.documentElement.clientWidth;
    const left = 0;
    const right = documentWidth;

    function nearestClip(node) {
      if (!node || node === document.body) return null;
      if (!clip.has(node)) {
        const overflow = getComputedStyle(node).overflowX;
        clip.set(node, ["auto", "scroll", "hidden", "clip"].includes(overflow) ? node : nearestClip(node.parentElement));
      }
      return clip.get(node);
    }

    function finish() {
      scanFrame = 0;
      scan.disabled = false;
      status.textContent = copy.scanned + " " + scanned + (scanned === limit ? " · " + copy.limit : "");
      for (const [group, nodes] of Object.entries(groups)) {
        add(results, "h3", copy[group] + " (" + nodes.length + ")");
        if (!nodes.length) { add(results, "p", copy.empty); continue; }
        const list = add(results, "ul", "");
        for (const node of nodes.slice(0, 50)) {
          const select = add(add(list, "li", ""), "button", selectorFor(node));
          select.addEventListener("click", () => {
            if (!node.isConnected) { status.textContent = copy.removed; return; }
            selected = node;
            node.scrollIntoView({ block: "center", inline: "nearest" });
            schedule();
          });
        }
      }
    }

    function batch() {
      const end = Math.min(limit, scanned + 250);
      while (scanned < end) {
        const node = walker.nextNode();
        if (!node) { finish(); return; }
        scanned++;
        const rect = node.getBoundingClientRect();
        const x = scrollX;
        if (!rect.width || !rect.height || (rect.left + x >= left - 1 && rect.right + x <= right + 1)) continue;
        const container = nearestClip(node.parentElement);
        const clipRect = container?.getBoundingClientRect();
        const contained = clipRect && clipRect.left + x >= left - 1 && clipRect.right + x <= right + 1;
        groups[contained ? "contained" : "suspect"].push(node);
      }
      if (scanned === limit) finish();
      else scanFrame = requestAnimationFrame(batch);
    }
    scanFrame = requestAnimationFrame(batch);
  }

  const observer = new MutationObserver(() => {
    if (!host.isConnected) stop();
  });
  document.documentElement.append(host);
  observer.observe(document.documentElement, { childList: true });
  close.addEventListener("click", stop, options);
  scan.addEventListener("click", scanPage, options);
  window.addEventListener("scroll", schedule, { ...options, capture: true });
  window.addEventListener("resize", schedule, options);
  window.addEventListener("pagehide", stop, options);
  window.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  }, { ...options, capture: true });
  globalThis.devWorkbenchOverflow = stop;
  close.focus();
  scanPage();
  return true;
}
