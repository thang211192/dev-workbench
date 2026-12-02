// Injected into the source tab. Everything lives inside this one function because
// chrome.scripting.executeScript serializes only the function itself.
export function startScreenshotCapture(editorUrl, language) {
  globalThis.devWorkbenchScreenshot?.close();

  const MAX_CAPTURE_PIXELS = 16000;
  const CAPTURE_INTERVAL = 600; // captureVisibleTab allows about two calls per second.
  const en = language === "en";
  const t = en ? {
    title: "Screenshot", area: "Capture area", visible: "Capture visible screen", full: "Capture full page",
    history: "Recent captures", close: "Close", copy: "Copy", save: "Save", markup: "Markup capture",
    hint: "Drag to select the area to capture.",
    copied: "Image copied", copyError: "Could not copy the image. You can save it instead.",
    saveError: "Could not create the image. Try again.",
    captureError: "Could not capture this page. Try again.",
    capturing: (n, count) => `Capturing the full page: part ${n}/${count}. Keep this tab open.`,
    cancel: "Cancel", cancelled: "Full-page capture cancelled",
    format: "File format", quality: "Image quality"
  } : {
    title: "Chụp màn hình", area: "Chụp vùng", visible: "Chụp màn hình hiển thị", full: "Chụp toàn trang",
    history: "Ảnh gần đây", close: "Đóng", copy: "Sao chép", save: "Lưu", markup: "Đánh dấu ảnh",
    hint: "Kéo chuột để chọn vùng cần chụp.",
    copied: "Đã sao chép ảnh", copyError: "Không sao chép được ảnh. Bạn có thể lưu ảnh thay thế.",
    saveError: "Không tạo được ảnh. Hãy thử lại.",
    captureError: "Không chụp được trang này. Hãy thử lại.",
    capturing: (n, count) => `Đang chụp toàn trang: phần ${n}/${count}. Hãy giữ nguyên tab này.`,
    cancel: "Hủy", cancelled: "Đã hủy chụp toàn trang",
    format: "Định dạng tệp", quality: "Chất lượng ảnh"
  };

  const icons = {
    area: '<path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4"/>',
    visible: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9 21h6M12 17v4"/>',
    full: '<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M10 8h4M10 12h4M10 16h4"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2"/>',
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
    .handle { position: absolute; width: 9px; height: 9px; border: 1px solid #202020; border-radius: 2px; background: #fff; transform: translate(-50%, -50%); }
    .size { position: absolute; padding: 3px 7px; border-radius: 5px; background: #202020; font-size: 12px; white-space: nowrap; }
    select { height: 34px; padding: 0 6px; border: 0; border-radius: 7px; background: #2c2c2c; color: inherit; font: inherit; cursor: pointer; }
    .working { cursor: progress; }
    .working canvas, .working .dim, .working .box, .working .bar:not(.progress) { display: none; }
    .progress { top: auto; bottom: 24px; left: 50%; transform: translateX(-50%); align-items: center; padding-left: 14px; }
    .bar { position: absolute; display: flex; gap: 2px; padding: 5px; border-radius: 10px; background: #202020; box-shadow: 0 4px 18px #0007; }
    .top { top: 12px; left: 50%; transform: translateX(-50%); }
    .progress span { white-space: nowrap; }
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
  const sizeLabel = make("div", "size", box);
  const HANDLES = { nw: [0, 0], ne: [1, 0], se: [1, 1], sw: [0, 1], n: [.5, 0], e: [1, .5], s: [.5, 1], w: [0, .5] };
  for (const [name, [fx, fy]] of Object.entries(HANDLES)) {
    const handle = make("div", "handle", box);
    handle.dataset.handle = name;
    handle.style.left = `${fx * 100}%`;
    handle.style.top = `${fy * 100}%`;
  }
  const top = make("div", "bar top", root);
  const areaButton = button(top, "area", t.area, true);
  const visibleButton = button(top, "visible", t.visible, false);
  const fullButton = button(top, "full", t.full, false);
  const historyButton = button(top, "history", t.history);
  const closeButton = button(top, "close", "");
  closeButton.setAttribute("aria-label", t.close);
  closeButton.title = t.close;
  closeButton.lastChild.remove();
  const actions = make("div", "bar", root);
  actions.hidden = true;
  const copyButton = button(actions, "copy", t.copy);
  const saveButton = button(actions, "save", t.save);
  const formatSelect = make("select", "", actions);
  formatSelect.setAttribute("aria-label", t.format);
  formatSelect.title = t.format;
  for (const [value, label] of [["image/png", "PNG"], ["image/jpeg", "JPEG"], ["image/webp", "WebP"]]) {
    make("option", "", formatSelect).value = value;
    formatSelect.lastChild.textContent = label;
  }
  const qualitySelect = make("select", "", actions);
  qualitySelect.setAttribute("aria-label", t.quality);
  qualitySelect.title = t.quality;
  for (const value of [1, .92, .8, .6]) {
    make("option", "", qualitySelect).value = String(value);
    qualitySelect.lastChild.textContent = `${Math.round(value * 100)}%`;
  }
  qualitySelect.value = "0.92";
  qualitySelect.hidden = true;
  const markupButton = button(actions, "markup", t.markup);
  const progress = make("div", "bar progress", root);
  progress.hidden = true;
  const progressText = make("span", "", progress);
  const cancelButton = button(progress, "close", t.cancel);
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
  let capturing = false; // a full-page capture is running
  let cancelled = false;
  const preferences = globalThis.chrome?.storage?.local;
  const QUALITIES = [1, .92, .8, .6];
  const EXTENSIONS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

  // The save format is shared with the editor.
  preferences?.get("screenshotSave").then(({ screenshotSave }) => {
    if (!EXTENSIONS[screenshotSave?.type] || !QUALITIES.includes(screenshotSave.quality)) return;
    formatSelect.value = screenshotSave.type;
    qualitySelect.value = String(screenshotSave.quality);
    qualitySelect.hidden = screenshotSave.type === "image/png";
  }).catch(() => {});
  function saveFormatChanged() {
    qualitySelect.hidden = formatSelect.value === "image/png";
    preferences?.set({ screenshotSave: { type: formatSelect.value, quality: Number(qualitySelect.value) } }).catch(() => {});
    if (selection) showActions(); // the bar changes width
  }
  formatSelect.addEventListener("change", saveFormatChanged);
  qualitySelect.addEventListener("change", saveFormatChanged);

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

  // example.com-2026-12-02-143005.png
  function fileName(extension) {
    const now = new Date();
    const pad = value => String(value).padStart(2, "0");
    const host = location.hostname.replace(/^www\./, "").replace(/[^a-z0-9.-]/gi, "-") || "screenshot";
    const day = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    return `${host}-${day}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.${extension}`;
  }

  // Output pixels per CSS pixel (covers browser zoom and display scaling).
  const scaleX = () => frozen.bitmap.width / innerWidth;
  const scaleY = () => frozen.bitmap.height / innerHeight;

  function selectionBlob(type = "image/png", quality) {
    const sx = scaleX();
    const sy = scaleY();
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(selection.width * sx));
    out.height = Math.max(1, Math.round(selection.height * sy));
    out.getContext("2d").drawImage(
      frozen.bitmap, selection.x * sx, selection.y * sy, selection.width * sx, selection.height * sy,
      0, 0, out.width, out.height
    );
    return new Promise((resolve, reject) => out.toBlob(blob => blob ? resolve(blob) : reject(new Error()), type, quality));
  }

  // Positions the selection box, its size label (in output pixels) and its handles.
  function updateBox() {
    Object.assign(box.style, {
      left: `${selection.x}px`, top: `${selection.y}px`, width: `${selection.width}px`, height: `${selection.height}px`
    });
    sizeLabel.textContent = `${Math.round(selection.width * scaleX())}×${Math.round(selection.height * scaleY())}`;
    // Above the box when there is room, otherwise inside its top-left corner.
    const above = selection.y > 30;
    sizeLabel.style.top = above ? "-28px" : "6px";
    sizeLabel.style.left = above ? "0" : "6px";
    box.hidden = false;
  }

  // What is under the pointer: a resize handle (corner, edge), the inside to move, or nothing.
  function hitTest(x, y) {
    if (!selection) return null;
    const { x: left, y: top, width, height } = selection;
    for (const [name, [fx, fy]] of Object.entries(HANDLES)) {
      if (Math.abs(x - (left + width * fx)) <= 9 && Math.abs(y - (top + height * fy)) <= 9) return name;
    }
    const band = 6;
    if (x < left - band || x > left + width + band || y < top - band || y > top + height + band) return null;
    const distances = { w: Math.abs(x - left), e: Math.abs(x - left - width), n: Math.abs(y - top), s: Math.abs(y - top - height) };
    const [edge, distance] = Object.entries(distances).sort((a, b) => a[1] - b[1])[0];
    return distance <= band ? edge : "move";
  }

  const CURSORS = { nw: "nwse-resize", se: "nwse-resize", ne: "nesw-resize", sw: "nesw-resize", n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize", move: "move" };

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
    const hit = hitTest(event.clientX, event.clientY);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, hit, origin: selection && { ...selection } };
    if (hit) {
      actions.hidden = true; // follows the selection again once the drag ends
    } else {
      clearSelection();
      dim.hidden = true; // the box's own shadow dims everything outside it
    }
    status.hidden = true;
  });
  layer.addEventListener("pointermove", event => {
    if (!drag) {
      layer.style.cursor = CURSORS[hitTest(event.clientX, event.clientY)] ?? "crosshair";
      return;
    }
    if (drag.id !== event.pointerId) return;
    const x = Math.max(0, Math.min(innerWidth, event.clientX));
    const y = Math.max(0, Math.min(innerHeight, event.clientY));
    if (!drag.hit) {
      selection = { x: Math.min(drag.x, x), y: Math.min(drag.y, y), width: Math.abs(drag.x - x), height: Math.abs(drag.y - y) };
    } else if (drag.hit === "move") {
      const { origin } = drag;
      selection = {
        ...origin,
        x: Math.max(0, Math.min(innerWidth - origin.width, origin.x + x - drag.x)),
        y: Math.max(0, Math.min(innerHeight - origin.height, origin.y + y - drag.y))
      };
    } else {
      // Only the edges named by the handle follow the pointer; the opposite ones stay put.
      let { x: left, y: top } = drag.origin;
      let right = left + drag.origin.width;
      let bottom = top + drag.origin.height;
      if (drag.hit.includes("w")) left = x;
      if (drag.hit.includes("e")) right = x;
      if (drag.hit.includes("n")) top = y;
      if (drag.hit.includes("s")) bottom = y;
      selection = { x: Math.min(left, right), y: Math.min(top, bottom), width: Math.abs(right - left), height: Math.abs(bottom - top) };
    }
    updateBox();
  });
  layer.addEventListener("pointerup", event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (!selection || selection.width < 4 || selection.height < 4) clearSelection();
    else showActions();
  });
  layer.addEventListener("lostpointercapture", () => {
    if (!drag) return;
    const { hit, origin } = drag;
    drag = null;
    if (hit && origin) {
      selection = origin;
      updateBox();
      showActions();
    } else clearSelection();
  });

  copyButton.addEventListener("click", async () => {
    try {
      if (typeof ClipboardItem !== "function" || !navigator.clipboard?.write) throw new Error();
      // The clipboard only reliably accepts PNG, whatever format is chosen for saving.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": selectionBlob() })]);
      report(t.copied);
      setTimeout(close, 700);
    } catch {
      report(t.copyError);
    }
  });

  saveButton.addEventListener("click", async () => {
    try {
      const blob = await selectionBlob(formatSelect.value, formatSelect.value === "image/png" ? undefined : Number(qualitySelect.value));
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName(EXTENSIONS[blob.type] ?? "png");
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
      const result = await captureFullPage();
      if (result) {
        openEditor(result.image, result.truncated ? "truncated" : undefined);
      } else {
        setMode("area");
        report(t.cancelled);
      }
    } catch {
      setMode("area");
      report(t.captureError);
    } finally {
      busy = false;
    }
  });

  // The page's own scroller when the window does not scroll but one big inner container does.
  function findScroller() {
    const page = document.documentElement;
    if (Math.max(page.scrollHeight, document.body?.scrollHeight ?? 0) > innerHeight + 4) return null;
    let best = null;
    let area = 0;
    for (const el of document.querySelectorAll("body *")) {
      if (el.scrollHeight <= el.clientHeight + 4 || !/auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) continue;
      const size = el.clientWidth * el.clientHeight;
      if (size > area) {
        best = el;
        area = size;
      }
    }
    return area >= innerWidth * innerHeight * .4 ? best : null;
  }

  // One frame of the page without the overlay; the overlay is hidden only while it is captured.
  async function shoot() {
    host.style.visibility = "hidden";
    try {
      await frames();
      return await decode(await capture());
    } finally {
      host.style.visibility = "";
    }
  }

  // Resolves to { image, truncated }, or null when cancelled.
  async function captureFullPage() {
    capturing = true;
    cancelled = false;
    root.classList.add("working");
    progress.hidden = false;
    progressText.textContent = t.capturing(1, "…");
    const page = document.documentElement;
    const scroller = findScroller();
    const scrolled = scroller ?? page;
    const original = { x: scrollX, y: scroller ? scroller.scrollTop : scrollY, behavior: scrolled.style.scrollBehavior };
    const scrollbars = document.createElement("style");
    scrollbars.textContent = "html{scrollbar-width:none!important}html::-webkit-scrollbar{display:none!important}"
      + "[data-dev-workbench-scroll]{scrollbar-width:none!important}[data-dev-workbench-scroll]::-webkit-scrollbar{display:none!important}";
    const hidden = [];
    scrolled.style.scrollBehavior = "auto";
    document.head.append(scrollbars);
    scroller?.setAttribute("data-dev-workbench-scroll", "");
    try {
      const read = () => scroller ? scroller.scrollTop : scrollY;
      const write = y => scroller ? (scroller.scrollTop = y) : scrollTo(original.x, y);
      const fullHeight = scroller ? scroller.scrollHeight : Math.max(page.scrollHeight, document.body?.scrollHeight ?? 0);
      // Visible part of the scrolled area, in CSS pixels of the viewport.
      const rect = scroller?.getBoundingClientRect();
      const area = scroller
        ? { x: rect.left + scroller.clientLeft, y: rect.top + scroller.clientTop, width: scroller.clientWidth, height: scroller.clientHeight }
        : { x: 0, y: 0, width: innerWidth, height: innerHeight };
      area.x = Math.max(0, area.x);
      area.y = Math.max(0, area.y);
      area.width = Math.min(area.width, innerWidth - area.x);
      area.height = Math.min(area.height, innerHeight - area.y);
      const viewport = area.height;
      let canvas;
      let ctx;
      let ratio;
      let total = fullHeight;
      let part = 0;
      for (let y = 0, first = true; ; first = false) {
        if (cancelled) return null;
        write(y);
        const actual = await new Promise(resolve => requestAnimationFrame(() => setTimeout(() => resolve(read()), 150)));
        if (cancelled) return null;
        const started = Date.now();
        progressText.textContent = t.capturing(++part, Math.max(part, Math.ceil(total / viewport)));
        const frame = await shoot();
        if (!canvas) {
          // The real capture scale is the frame width over the CSS width (covers zoom and display scaling).
          ratio = frame.width / innerWidth;
          total = Math.min(fullHeight, Math.floor(MAX_CAPTURE_PIXELS / ratio));
          canvas = document.createElement("canvas");
          canvas.width = Math.round(area.width * ratio);
          canvas.height = Math.round(total * ratio);
          ctx = canvas.getContext("2d");
        }
        const sh = Math.round(viewport * ratio);
        ctx.drawImage(frame, Math.round(area.x * ratio), Math.round(area.y * ratio), canvas.width, sh, 0, Math.round(actual * ratio), canvas.width, sh);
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
      const image = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blobToDataUrl(blob)) : reject(new Error()), "image/png");
      });
      return { image, truncated: total < fullHeight };
    } finally {
      hidden.forEach(([el, value]) => { el.style.visibility = value; });
      scroller?.removeAttribute("data-dev-workbench-scroll");
      scrollbars.remove();
      scrolled.style.scrollBehavior = original.behavior;
      if (scroller) scroller.scrollTop = original.y;
      else scrollTo(original.x, original.y);
      host.style.visibility = "";
      root.classList.remove("working");
      progress.hidden = true;
      capturing = false;
    }
  }

  historyButton.addEventListener("click", () => {
    if (!busy && !capturing) openEditor(null, "history");
  });
  cancelButton.addEventListener("click", () => { cancelled = true; });
  root.addEventListener("wheel", event => { if (capturing) event.preventDefault(); }, { passive: false });

  function openEditor(image, notice) {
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
    let sent = false;

    function receive(event) {
      if (event.source !== frame.contentWindow || event.origin !== editorOrigin) return;
      if (event.data?.type === "dev-workbench-screenshot-ready" && !sent) {
        // The page address (no query or fragment) is used for the browser frame and the file name.
        frame.contentWindow.postMessage({
          type: "dev-workbench-screenshot-image", image, language, notice, pageUrl: location.origin + location.pathname
        }, editorOrigin);
        sent = true;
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
    if (editor) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      // While a full-page capture runs, Esc only cancels it.
      if (capturing) cancelled = true;
      else close();
    } else if (event.key === "Enter" && selection && !actions.hidden && !busy && !shadow.activeElement?.matches(":focus-visible")) {
      event.preventDefault();
      event.stopPropagation();
      copyButton.click();
    }
  }
  window.addEventListener("keydown", onKey, true);

  function close() {
    cancelled = true;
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
