export const liveCssCopy = {
  vi: {
    liveCssTitle: "CSS trực tiếp", liveCssSummary: "Thử CSS tạm thời và lưu theo nguồn trang",
    loading: "Đang mở trình sửa CSS…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở trình sửa CSS.", source: "CSS dùng thử", apply: "Áp dụng", save: "Lưu bản nháp",
    reset: "Đặt lại", stop: "Đóng", ready: "CSS chưa áp dụng.", applied: "CSS đang áp dụng trong khung chính.",
    saved: "Đã lưu bản nháp cho nguồn trang này.", cleared: "Đã xóa CSS và bản nháp.",
    tooLarge: "CSS vượt giới hạn 100.000 ký tự.", storageError: "Không thể đọc hoặc ghi bản nháp.",
    external: "Dùng CSS cục bộ. @import không được hỗ trợ."
  },
  en: {
    liveCssTitle: "Live CSS", liveCssSummary: "Preview temporary CSS and save a draft per origin",
    loading: "Opening the CSS editor…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open the CSS editor.", source: "Preview CSS", apply: "Apply", save: "Save draft",
    reset: "Reset", stop: "Close", ready: "CSS is inactive.", applied: "CSS is active in the main frame.",
    saved: "Draft saved for this origin.", cleared: "CSS and draft cleared.",
    tooLarge: "CSS exceeds the 100,000-character limit.", storageError: "Could not read or write the draft.",
    external: "Use local CSS. @import is unsupported."
  }
};

export function startLiveCss(copy) {
  globalThis.devWorkbenchLiveCss?.();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const previousFocus = document.activeElement;
  const key = "workbenchLiveCss:" + location.origin;
  const sheet = new CSSStyleSheet();
  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "live-css";
  host.style.cssText = "all:initial!important;position:fixed!important;z-index:2147483647!important;right:12px!important;bottom:12px!important";
  const root = host.attachShadow({ mode: "open" });
  const style = new CSSStyleSheet();
  style.replaceSync(`
    section{width:min(420px,calc(100vw - 24px));box-sizing:border-box;padding:12px;background:#fbf7ff;
      color:#352048;border:1px solid #e9d9f2;border-radius:12px;font:14px/1.5 "Segoe UI",sans-serif;
      box-shadow:0 8px 30px #35204840}
    h2,p{margin:0 0 8px;overflow-wrap:anywhere}h2{font-size:16px}
    textarea{box-sizing:border-box;display:block;width:100%;margin:4px 0 8px;max-height:50vh;font:13px Consolas,monospace}
    button{font:inherit;color:inherit;background:white;border:1px solid #bd96e5;border-radius:6px;padding:3px 8px;margin:2px}
    :focus-visible{outline:3px solid #b94498}
  `);
  root.adoptedStyleSheets = [style];
  const panel = document.createElement("section");
  panel.lang = copy.locale;
  panel.setAttribute("aria-label", copy.liveCssTitle);
  function add(tag, label, parent = panel) {
    const element = document.createElement(tag);
    element.textContent = label;
    parent.append(element);
    return element;
  }
  add("h2", copy.liveCssTitle);
  add("p", location.origin);
  const state = add("p", copy.ready);
  const label = add("label", copy.source);
  const editor = add("textarea", "", label);
  editor.rows = 8;
  editor.maxLength = 100000;
  editor.spellcheck = false;
  editor.readOnly = true;
  add("p", copy.external);
  const status = add("p", "");
  status.setAttribute("role", "status");
  let busy = true;

  function removeCss() {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(item => item !== sheet);
    state.textContent = copy.ready;
  }

  function stop(restoreFocus = true) {
    removeCss();
    controller.abort();
    observer.disconnect();
    host.remove();
    delete globalThis.devWorkbenchLiveCss;
    if (restoreFocus && previousFocus?.isConnected && document.hasFocus()) previousFocus.focus({ preventScroll: true });
  }

  function button(label, handle) {
    const control = add("button", label);
    control.type = "button";
    control.addEventListener("click", handle, options);
    return control;
  }
  const close = button(copy.stop, () => stop());
  const apply = button(copy.apply, () => {
    if (editor.value.length > editor.maxLength) { status.textContent = copy.tooLarge; return; }
    try {
      sheet.replaceSync(editor.value);
      if (editor.value.trim() && !document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets.push(sheet);
      if (!editor.value.trim()) removeCss();
      else state.textContent = copy.applied;
      status.textContent = "";
    } catch {
      status.textContent = copy.error;
    }
  });
  const save = button(copy.save, () => {
    if (editor.value.length > editor.maxLength) { status.textContent = copy.tooLarge; return; }
    persist(() => chrome.storage.local.set({ [key]: editor.value }), copy.saved);
  });
  const reset = button(copy.reset, () => {
    removeCss();
    editor.value = "";
    persist(() => chrome.storage.local.remove(key), copy.cleared);
  });
  function setBusy(value) {
    busy = value;
    editor.readOnly = value;
    apply.disabled = save.disabled = reset.disabled = value;
  }
  async function persist(write, success) {
    if (busy) return;
    setBusy(true);
    try {
      await write();
      status.textContent = success;
    } catch {
      status.textContent = copy.storageError;
    } finally {
      setBusy(false);
    }
  }

  const observer = new MutationObserver(() => {
    if (!host.isConnected) stop(false);
  });
  root.append(panel);
  document.documentElement.append(host);
  observer.observe(document.documentElement, { childList: true });
  window.addEventListener("pagehide", () => stop(false), options);
  window.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      stop();
    }
  }, { ...options, capture: true });
  globalThis.devWorkbenchLiveCss = stop;
  close.focus();
  setBusy(true);
  chrome.storage.local.get(key).then(data => {
    if (typeof data[key] === "string") editor.value = data[key].slice(0, editor.maxLength);
  }).catch(() => { status.textContent = copy.storageError; }).finally(() => setBusy(false));
  return true;
}
