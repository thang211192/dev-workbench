export const responsiveCopy = {
  vi: { responsiveTitle: "Xem giao diện responsive", responsiveSummary: "Thử kích thước viewport trong cửa sổ riêng",
    loading: "Đang mở công cụ responsive…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở công cụ responsive.", dismiss: "Đóng bảng điều khiển" },
  en: { responsiveTitle: "Responsive Viewer", responsiveSummary: "Test viewport sizes in a separate window",
    loading: "Opening Responsive Viewer…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open Responsive Viewer.", dismiss: "Close controls" }
};

export const responsiveLabels = {
  vi: { mode: "Đổi kích thước cửa sổ desktop. Chạm, UA và DPR giữ theo trình duyệt.", url: "URL trang",
    preset: "Kích thước mẫu", width: "Rộng (CSS px)", height: "Cao (CSS px)", custom: "Tùy chỉnh", rotate: "Xoay",
    open: "Mở cửa sổ thử", measure: "Đo và chỉnh lại", stop: "Đóng cửa sổ thử",
    invalid: "Hãy nhập URL HTTP/HTTPS hợp lệ, không kèm thông tin đăng nhập.",
    opened: "Đã mở cửa sổ. Khi trang tải xong, chọn Đo và chỉnh lại.",
    working: "Đang xử lý…", failure: "Không thể thực hiện. Kiểm tra quyền truy cập trang và trạng thái cửa sổ.",
    actual: "Viewport thực tế", target: "Mục tiêu", closed: "Cửa sổ thử đã đóng." },
  en: { mode: "Resize a desktop window. Touch, UA and DPR follow the browser.", url: "Page URL",
    preset: "Size preset", width: "Width (CSS px)", height: "Height (CSS px)", custom: "Custom", rotate: "Rotate",
    open: "Open test window", measure: "Measure and adjust", stop: "Close test window",
    invalid: "Enter a valid HTTP/HTTPS URL without credentials.",
    opened: "Window opened. When the page finishes loading, choose Measure and adjust.",
    working: "Working…", failure: "Could not complete the action. Check site access and window status.",
    actual: "Measured viewport", target: "Target", closed: "Test window closed." }
};

function readViewport() {
  return { width: innerWidth, height: innerHeight };
}

function parseWebUrl(value) {
  const url = URL.parse(value);
  return url && ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url : null;
}

export function startResponsiveViewer(copy) {
  const session = globalThis.devWorkbenchResponsive ??= {};
  session.dismiss?.();
  const previousFocus = document.activeElement;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "responsive-viewer";
  host.style.cssText = "all:initial!important;position:fixed!important;z-index:2147483647!important;right:12px!important;bottom:12px!important";
  const root = host.attachShadow({ mode: "open" });
  const style = new CSSStyleSheet();
  style.replaceSync(`
    form{display:grid;gap:10px;width:min(420px,calc(100vw - 24px));max-height:calc(100dvh - 24px);
      overflow:auto;box-sizing:border-box;padding:12px;background:#fbf7ff;color:#352048;
      border:1px solid #e9d9f2;border-radius:12px;font:14px/1.5 "Segoe UI",sans-serif;
      box-shadow:0 8px 30px #35204840}
    h2,p{margin:0;overflow-wrap:anywhere}h2{font-size:16px}p:empty{display:none}
    label{display:grid;gap:4px;min-width:0}
    input,select,button{font:inherit;color:inherit;background:white;border:1px solid #bd96e5;
      border-radius:6px;padding:4px 8px;min-width:0}
    .dimensions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .actions{display:flex;flex-wrap:wrap;gap:6px}
    :focus-visible{outline:2px solid #b94498;outline-offset:1px}
  `);
  root.adoptedStyleSheets = [style];
  const form = document.createElement("form");
  form.lang = copy.locale;
  form.setAttribute("aria-label", copy.responsiveTitle);
  function add(tag, text, parent = form) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }
  add("h2", copy.responsiveTitle);
  add("p", copy.mode);
  const url = add("input", "", add("label", copy.url));
  url.id = "url";
  url.type = "url";
  url.required = true;
  url.value = location.href;
  const preset = add("select", "", add("label", copy.preset));
  preset.id = "preset";
  const dimensions = add("div", "");
  dimensions.className = "dimensions";
  function sizeInput(id, value) {
    const input = add("input", "", add("label", copy[id], dimensions));
    input.id = id;
    input.type = "number";
    input.min = "1";
    input.max = "4096";
    input.required = true;
    input.value = value;
    input.addEventListener("input", () => { preset.value = ""; }, options);
    return input;
  }
  const width = sizeInput("width", "390");
  const height = sizeInput("height", "844");
  preset.add(new Option(copy.custom, ""));
  for (const [w, h] of [[320, 568], [375, 667], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900]]) {
    preset.add(new Option(w + " × " + h, w + "," + h));
  }
  preset.value = "390,844";
  preset.addEventListener("change", () => {
    if (preset.value) [width.value, height.value] = preset.value.split(",");
  }, options);

  const actions = add("div", "");
  actions.className = "actions";
  function button(id, handler) {
    const control = add("button", copy[id], actions);
    control.id = id;
    control.type = handler ? "button" : "submit";
    if (handler) control.addEventListener("click", handler, options);
    return control;
  }
  button("rotate", () => {
    [width.value, height.value] = [height.value, width.value];
    preset.value = "";
  });
  const open = button("open");
  const measure = button("measure", () => {
    if (form.reportValidity()) run("measure");
  });
  const stop = button("stop", () => run("stop"));
  button("dismiss", () => dismiss());
  const result = add("p", "");
  result.id = "result";
  result.setAttribute("role", "status");
  root.append(form);

  function dismiss() {
    controller.abort();
    host.remove();
    delete session.dismiss;
    if (previousFocus?.isConnected && document.hasFocus()) previousFocus.focus({ preventScroll: true });
  }

  function sync() {
    open.disabled = Boolean(session.pending || session.windowId);
    measure.disabled = stop.disabled = Boolean(session.pending || !session.windowId);
  }

  function send(action) {
    return chrome.runtime.sendMessage({
      type: "dev-workbench-responsive", action, windowId: session.windowId,
      url: url.value, width: width.valueAsNumber, height: height.valueAsNumber
    });
  }

  async function run(action) {
    const target = width.value + " × " + height.value;
    result.textContent = copy.working;
    session.pending = (async () => {
      const response = await send(action);
      if (response?.closed) {
        delete session.windowId;
        return copy.closed;
      }
      if (response?.windowId) {
        session.windowId = response.windowId;
        return copy.opened;
      }
      if (response?.viewport) {
        const { width, height } = response.viewport;
        return copy.actual + " " + width + " × " + height + " CSS px · " + copy.target + " " + target + " CSS px";
      }
      return response?.invalid ? copy.invalid : copy.failure;
    })();
    sync();
    try { result.textContent = await session.pending; }
    catch { result.textContent = copy.failure; }
    finally { delete session.pending; sync(); }
  }

  async function refresh() {
    if (!session.windowId || session.pending) return;
    const id = session.windowId;
    const response = await send("check").catch(() => null);
    if (response?.closed && session.windowId === id && !session.pending && !controller.signal.aborted) {
      delete session.windowId;
      result.textContent = copy.closed;
      sync();
    }
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!open.disabled) run("open");
  }, options);
  window.addEventListener("focus", refresh, options);
  window.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !event.composedPath().includes(host)) return;
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  }, { ...options, capture: true });
  session.dismiss = dismiss;
  document.documentElement.append(host);
  url.focus({ preventScroll: true });
  sync();
  if (session.pending) session.pending.then(sync, sync);
  refresh();
  return true;
}

export async function handleResponsiveAction({ action, windowId, url, width, height }) {
  if (action === "open" || action === "measure") {
    if (![width, height].every(value => Number.isInteger(value) && value >= 1 && value <= 4096)) {
      return { error: true };
    }
  }
  if (action === "open") {
    const target = parseWebUrl(url);
    if (!target) return { invalid: true };
    const created = await chrome.windows.create({ url: target.href, type: "popup", width, height });
    return { windowId: created.id };
  }
  if (!Number.isInteger(windowId)) return { error: true };
  const current = await chrome.windows.get(windowId, { populate: action === "measure" }).catch(() => null);
  if (!current) return { closed: true };
  if (current.type !== "popup") return { error: true };
  if (action === "check") return {};
  if (action === "stop") {
    await chrome.windows.remove(windowId);
    return { closed: true };
  }
  if (action !== "measure") return { error: true };
  const tabId = current.tabs[0].id;
  async function viewport() {
    const [injection] = await chrome.scripting.executeScript({ target: { tabId }, func: readViewport });
    return injection.result;
  }
  const before = await viewport();
  await chrome.windows.update(windowId, {
    width: Math.max(1, current.width + width - before.width),
    height: Math.max(1, current.height + height - before.height)
  });
  return { viewport: await viewport() };
}
