export const outlineCopy = {
  vi: {
    outlineTitle: "Viền HTML", outlineSummary: "Đánh dấu các phần tử mà không đổi bố cục",
    loading: "Đang mở Viền HTML…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở Viền HTML.", scope: "Phạm vi", all: "Nội dung trang", landmarks: "Vùng ngữ nghĩa",
    interactive: "Phần tử tương tác", color: "Màu viền", visible: "Hiện viền", stop: "Đóng"
  },
  en: {
    outlineTitle: "HTML Outline", outlineSummary: "Outline elements without shifting the layout",
    loading: "Opening HTML Outline…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open HTML Outline.", scope: "Scope", all: "Page content", landmarks: "Landmarks",
    interactive: "Interactive elements", color: "Outline color", visible: "Show outlines", stop: "Close"
  }
};

export function startHtmlOutline(copy) {
  globalThis.devWorkbenchHtmlOutline?.();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const previousFocus = document.activeElement;
  const sheet = new CSSStyleSheet();
  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "html-outline";
  host.style.cssText = "all:initial!important;position:fixed!important;right:12px!important;bottom:12px!important;z-index:2147483647!important";
  const root = host.attachShadow({ mode: "open" });
  const style = new CSSStyleSheet();
  style.replaceSync(
    "section{width:min(330px,calc(100vw - 24px));box-sizing:border-box;padding:12px;background:#fbf7ff;" +
    "color:#352048;border:1px solid #e9d9f2;border-radius:16px;font:14px/1.5 'Segoe UI',sans-serif;" +
    "box-shadow:0 8px 30px #35204840}h2{font-size:16px;margin:0 0 8px}" +
    "label{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}" +
    "button,select{font:inherit;color:inherit;background:white;border:1px solid #bd96e5;border-radius:8px;padding:3px 8px}" +
    ":focus-visible{outline:3px solid #b94498}"
  );
  root.adoptedStyleSheets = [style];
  const panel = document.createElement("section");
  panel.lang = copy.locale;
  panel.setAttribute("aria-label", copy.outlineTitle);
  const title = document.createElement("h2");
  title.textContent = copy.outlineTitle;
  panel.append(title);
  root.append(panel);

  function field(label, input) {
    const wrapper = document.createElement("label");
    wrapper.append(label, input);
    panel.append(wrapper);
  }

  const scopes = {
    all: "*",
    landmarks: "main, header, footer, nav, aside, article, section, [role=main], [role=navigation], [role=region]",
    interactive: "a[href], button, input:not([type=hidden]), textarea, select, summary, [role=button], [tabindex]"
  };
  const scope = document.createElement("select");
  for (const value of Object.keys(scopes)) scope.add(new Option(copy[value], value));
  const color = document.createElement("input");
  color.type = "color";
  color.value = "#a855f7";
  const visible = document.createElement("input");
  visible.type = "checkbox";
  visible.checked = true;
  field(copy.scope, scope);
  field(copy.color, color);
  field(copy.visible, visible);

  function update() {
    const selector = scopes[scope.value];
    const checkedColor = /^#[0-9a-f]{6}$/i.test(color.value) ? color.value : "#a855f7";
    sheet.replaceSync(visible.checked && selector ?
      "body :is(" + selector + "):not([data-dev-workbench-overlay], [data-dev-workbench-overlay] *)" +
      "{outline:1px solid " + checkedColor + " !important;outline-offset:-1px !important}" : "");
  }

  function stop(restoreFocus = true) {
    controller.abort();
    observer.disconnect();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(item => item !== sheet);
    host.remove();
    delete globalThis.devWorkbenchHtmlOutline;
    if (restoreFocus && previousFocus?.isConnected && document.hasFocus()) previousFocus.focus({ preventScroll: true });
  }

  const close = document.createElement("button");
  close.type = "button";
  close.textContent = copy.stop;
  panel.append(close);
  const observer = new MutationObserver(() => {
    if (!host.isConnected) stop(false);
  });
  document.documentElement.append(host);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  observer.observe(document.documentElement, { childList: true });
  panel.addEventListener("input", update, options);
  close.addEventListener("click", () => stop(), options);
  window.addEventListener("pagehide", () => stop(false), options);
  window.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  }, { ...options, capture: true });
  globalThis.devWorkbenchHtmlOutline = stop;
  update();
  close.focus();
  return true;
}
