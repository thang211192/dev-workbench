// Injected into the source tab. Everything lives inside this one function because
// chrome.scripting.executeScript serializes only the function itself.
export function startScreenshotCapture(editorUrl, language) {
  globalThis.devWorkbenchScreenshot?.close();

  const MAX_CAPTURE_PIXELS = 16000;
  const CAPTURE_INTERVAL = 600; // captureVisibleTab allows about two calls per second.
  const en = language === "en";
  const t = en ? {
    title: "Screenshot", area: "Capture area", visible: "Capture visible screen", full: "Capture full page",
    close: "Close", copy: "Copy", save: "Save", markup: "Markup capture",
    hint: "Drag to select the area to capture.",
    copied: "Image copied", copyError: "Could not copy the image. You can save it instead.",
    saveError: "Could not create the PNG. Try again.",
    captureError: "Could not capture this page. Try again.",
    busy: "Capturing the full page… keep this tab open"
  } : {
    title: "Chụp màn hình", area: "Chụp vùng", visible: "Chụp màn hình hiển thị", full: "Chụp toàn trang",
    close: "Đóng", copy: "Sao chép", save: "Lưu", markup: "Đánh dấu ảnh",
    hint: "Kéo chuột để chọn vùng cần chụp.",
    copied: "Đã sao chép ảnh", copyError: "Không sao chép được ảnh. Bạn có thể lưu ảnh thay thế.",
    saveError: "Không tạo được ảnh PNG. Hãy thử lại.",
    captureError: "Không chụp được trang này. Hãy thử lại.",
    busy: "Đang chụp toàn trang… hãy giữ nguyên tab này"
  };

  const icons = {
    area: '<path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4"/>',
    visible: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 21h6M12 17v4"/>',
    full: '<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M10 8h4M10 12h4M10 16h4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    save: '<path d="M12 4v11m-4-4 4 4 4-4M5 16v4h14v-4"/>',
    markup: '<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>'
  };

  const host = document.createElement("div");
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .root { position: fixed; inset: 0; z-index: 2147483647; font: 13px/1.2 "Segoe UI", system-ui, sans-serif; color: #fff; user-select: none; }
    canvas { position: absolute; inset: 0; width: 100%; height: 100%; cursor: crosshair; touch-action: none; }
    .dim { position: absolute; inset: 0; background: #0008; pointer-events: none; }
    .box { position: absolute; pointer-events: none; outline: 1px dashed #fff; box-shadow: 0 0 0 100vmax #0008; }
    .bar { position: absolute; display: flex; gap: 2px; padding: 5px; border-radius: 10px; background: #202020; box-shadow: 0 4px 18px #0007; }
    .top { top: 12px; left: 50%; transform: translateX(-50%); }
    button { display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 11px; border: 0; border-radius: 7px; background: transparent; color: inherit; font: inherit; white-space: nowrap; cursor: pointer; }
    button:hover { background: #3a3a3a; }
    button:focus-visible, button[aria-pressed=true] { outline: 2px solid #fff; outline-offset: -2px; }
    button:disabled { opacity: .5; cursor: default; }
    svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .status { position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%); max-width: 80vw; padding: 9px 14px; border-radius: 8px; background: #202020; box-shadow: 0 4px 18px #0007; }
    [hidden] { display: none !important; }
  `;

  const make = (tag, className, parent) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    parent?.append(node);
    return node;
  };
  const button = (parent, icon, label, pressed) => {
    const node = make("button", "", parent);
    node.type = "button";
    node.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg>`;
    const text = make("span", "", node);
    text.textContent = label;
    if (pressed !== undefined) node.setAttribute("aria-pressed", String(pressed));
    return node;
  };

  const root = make("div", "root");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-label", t.title);
  const layer = make("canvas", "", root);
  layer.setAttribute("aria-label", t.hint);
  const dim = make("div", "dim", root);
  const box = make("div", "box", root);
  box.hidden = true;
  const top = make("div", "bar top", root);
  const areaButton = button(top, "area", t.area, true);
  const visibleButton = button(top, "visible", t.visible, false);
  const fullButton = button(top, "full", t.full, false);
  const closeButton = button(top, "close", "");
  closeButton.setAttribute("aria-label", t.close);
  closeButton.title = t.close;
  closeButton.lastChild.remove();
  const actions = make("div", "bar", root);
  actions.hidden = true;
  const copyButton = button(actions, "copy", t.copy);
  const saveButton = button(actions, "save", t.save);
  const markupButton = button(actions, "markup", t.markup);
  const status = make("p", "status", root);
  status.setAttribute("role", "status");
  status.hidden = true;
  status.style.margin = "0";
  shadow.append(style, root);

  let frozen; // { src, bitmap }
  let selection;
  let drag;
  let statusTimer;
  let editor;
  let busy = false;

  // Two animation frames are enough for the browser to stop painting the hidden overlay.
  const frames = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  function report(message, sticky) {
    clearTimeout(statusTimer);
    status.textContent = message;
    status.hidden = false;
    if (!sticky) statusTimer = setTimeout(() => { status.hidden = true; }, 3000);
  }

  function capture() {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: "dev-workbench-capture" }, response => {
        if (chrome.runtime.lastError || !response?.image) reject(new Error());
        else resolve(response.image);
      });
    });
  }

  // Decode without fetch() or <img> so the page's CSP cannot interfere.
  function decode(dataUrl) {
    const binary = atob(dataUrl.slice(dataUrl.indexOf(",") + 1));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return createImageBitmap(new Blob([bytes], { type: "image/png" }));
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async function freeze(painted = true) {
    host.style.visibility = "hidden";
    try {
      if (painted) await frames();
      const src = await capture();
      frozen = { src, bitmap: await decode(src) };
    } finally {
      host.style.visibility = "";
    }
    layer.width = frozen.bitmap.width;
    layer.height = frozen.bitmap.height;
    layer.getContext("2d").drawImage(frozen.bitmap, 0, 0);
  }

  function clearSelection() {
    selection = null;
    box.hidden = true;
    actions.hidden = true;
    dim.hidden = false;
  }

  function setMode(next) {
    areaButton.setAttribute("aria-pressed", String(next === "area"));
    visibleButton.setAttribute("aria-pressed", String(next === "visible"));
    fullButton.setAttribute("aria-pressed", String(next === "full"));
  }

  async function startArea(painted = true) {
    setMode("area");
    clearSelection();
    if (busy) return;
    busy = true;
    try {
      await freeze(painted === true);
      report(t.hint);
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  }

  function selectionBlob() {
    const sx = frozen.bitmap.width / innerWidth;
    const sy = frozen.bitmap.height / innerHeight;
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(selection.width * sx));
    out.height = Math.max(1, Math.round(selection.height * sy));
    out.getContext("2d").drawImage(
      frozen.bitmap, selection.x * sx, selection.y * sy, selection.width * sx, selection.height * sy,
      0, 0, out.width, out.height
    );
    return new Promise((resolve, reject) => out.toBlob(blob => blob ? resolve(blob) : reject(new Error()), "image/png"));
  }

  function showActions() {
    actions.hidden = false;
    const width = actions.offsetWidth;
    const height = actions.offsetHeight;
    const below = selection.y + selection.height + 10;
    actions.style.top = `${below + height > innerHeight - 8 ? Math.max(8, selection.y + selection.height - height - 10) : below}px`;
    actions.style.left = `${Math.min(Math.max(8, selection.x + selection.width - width), innerWidth - width - 8)}px`;
  }

  layer.addEventListener("wheel", event => event.preventDefault(), { passive: false });
  layer.addEventListener("pointerdown", event => {
    if (!frozen || busy || event.button !== 0 || !event.isPrimary) return;
    layer.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    clearSelection();
    dim.hidden = true;
    status.hidden = true;
  });
  layer.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const x = Math.max(0, Math.min(innerWidth, event.clientX));
    const y = Math.max(0, Math.min(innerHeight, event.clientY));
    selection = { x: Math.min(drag.x, x), y: Math.min(drag.y, y), width: Math.abs(drag.x - x), height: Math.abs(drag.y - y) };
    Object.assign(box.style, {
      left: `${selection.x}px`, top: `${selection.y}px`, width: `${selection.width}px`, height: `${selection.height}px`
    });
    box.hidden = false;
  });
  layer.addEventListener("pointerup", event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (!selection || selection.width < 4 || selection.height < 4) clearSelection();
    else showActions();
  });
  layer.addEventListener("lostpointercapture", () => {
    if (!drag) return;
    drag = null;
    clearSelection();
  });

  copyButton.addEventListener("click", async () => {
    try {
      if (typeof ClipboardItem !== "function" || !navigator.clipboard?.write) throw new Error();
      await navigator.clipboard.write([new ClipboardItem({ "image/png": selectionBlob() })]);
      report(t.copied);
      setTimeout(close, 700);
    } catch {
      report(t.copyError);
    }
  });

  saveButton.addEventListener("click", async () => {
    try {
      const url = URL.createObjectURL(await selectionBlob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "dev-workbench-screenshot.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      close();
    } catch {
      report(t.saveError);
    }
  });

  markupButton.addEventListener("click", async () => {
    try {
      openEditor(await blobToDataUrl(await selectionBlob()));
    } catch {
      report(t.saveError);
    }
  });

  areaButton.addEventListener("click", () => startArea());

  visibleButton.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    setMode("visible");
    try {
      // The page is frozen behind the overlay, so reuse that capture instead of a slow second one.
      if (!frozen) await freeze();
      openEditor(frozen.src);
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  });

  fullButton.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    setMode("full");
    clearSelection();
    try {
      openEditor(await captureFullPage());
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  });

  async function captureFullPage() {
    const page = document.documentElement;
    const original = { x: scrollX, y: scrollY, behavior: page.style.scrollBehavior };
    const scrollbars = document.createElement("style");
    scrollbars.textContent = "html{scrollbar-width:none!important}html::-webkit-scrollbar{display:none!important}";
    const hidden = [];
    host.style.visibility = "hidden";
    page.style.scrollBehavior = "auto";
    document.head.append(scrollbars);
    try {
      const height = Math.max(page.scrollHeight, document.body?.scrollHeight ?? 0);
      const viewport = innerHeight;
      const width = innerWidth;
      let canvas;
      let ctx;
      let ratio;
      let total;
      for (let y = 0, first = true; ; first = false) {
        scrollTo(original.x, y);
        const actual = await new Promise(resolve => requestAnimationFrame(() => setTimeout(() => resolve(scrollY), 150)));
        const started = Date.now();
        const frame = await decode(await capture());
        if (!canvas) {
          // The real capture scale is the frame width over the CSS width (covers zoom and display scaling).
          ratio = frame.width / width;
          total = Math.min(height, Math.floor(MAX_CAPTURE_PIXELS / ratio));
          canvas = document.createElement("canvas");
          canvas.width = frame.width;
          canvas.height = Math.round(total * ratio);
          ctx = canvas.getContext("2d");
        }
        ctx.drawImage(frame, 0, Math.round(actual * ratio));
        frame.close();
        if (first) {
          // Keep fixed and sticky elements only in the first frame so they are not repeated.
          for (const el of document.querySelectorAll("body *")) {
            const position = getComputedStyle(el).position;
            if (position === "fixed" || position === "sticky") {
              hidden.push([el, el.style.visibility]);
              el.style.visibility = "hidden";
            }
          }
        }
        if (actual + viewport >= total || actual < y) break;
        y = actual + viewport;
        await new Promise(resolve => setTimeout(resolve, Math.max(0, CAPTURE_INTERVAL - (Date.now() - started))));
      }
      return await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blobToDataUrl(blob)) : reject(new Error()), "image/png");
      });
    } finally {
      hidden.forEach(([el, value]) => { el.style.visibility = value; });
      scrollbars.remove();
      page.style.scrollBehavior = original.behavior;
      scrollTo(original.x, original.y);
      host.style.visibility = "";
    }
  }

  function openEditor(image) {
    if (editor) return;
    const editorHost = document.createElement("div");
    const editorShadow = editorHost.attachShadow({ mode: "closed" });
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", t.title);
    Object.assign(dialog.style, {
      all: "initial", position: "fixed", inset: "0", margin: "0",
      width: "100vw", height: "100dvh", maxWidth: "none", maxHeight: "none",
      overflow: "hidden", background: "#fbf7ff"
    });
    const frame = document.createElement("iframe");
    frame.src = editorUrl;
    frame.title = t.title;
    frame.allow = "clipboard-write";
    Object.assign(frame.style, { display: "block", width: "100%", height: "100%", border: "0" });
    dialog.append(frame);
    editorShadow.append(dialog);
    const url = new URL(editorUrl);
    const editorOrigin = url.protocol + "//" + url.host;
    const timeout = setTimeout(() => dialog.close(), 5000);

    function receive(event) {
      if (event.source !== frame.contentWindow || event.origin !== editorOrigin) return;
      if (event.data?.type === "dev-workbench-screenshot-ready" && image) {
        frame.contentWindow.postMessage({ type: "dev-workbench-screenshot-image", image, language }, editorOrigin);
        image = null;
        clearTimeout(timeout);
      }
      if (event.data?.type === "dev-workbench-screenshot-close") dialog.close();
    }

    dialog.addEventListener("close", () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
      editorHost.remove();
      editor = null;
      close();
    }, { once: true });
    editor = dialog;
    window.addEventListener("message", receive);
    document.documentElement.append(editorHost);
    dialog.showModal();
  }

  closeButton.addEventListener("click", () => close());
  function onKey(event) {
    if (event.key !== "Escape" || editor) return;
    event.preventDefault();
    event.stopPropagation();
    close();
  }
  window.addEventListener("keydown", onKey, true);

  function close() {
    clearTimeout(statusTimer);
    window.removeEventListener("keydown", onKey, true);
    editor?.close();
    host.remove();
    delete globalThis.devWorkbenchScreenshot;
  }

  globalThis.devWorkbenchScreenshot = { open: true, close };
  // Hidden before it is ever painted, so the first capture needs no wait and never shows the toolbar.
  host.style.visibility = "hidden";
  document.documentElement.append(host);
  areaButton.focus();
  startArea(false);
  return true;
}
