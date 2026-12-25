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
    redact: "Hide sensitive data",
    redacted: n => `${n} sensitive area${n === 1 ? "" : "s"} found (emails, tokens, API keys, cards, IPs, phone numbers…) and will be blurred.`,
    redactNone: "No sensitive data found on this screen.",
    device: "Device",
    deviceHint: "Pick a device, then press Capture. The page reloads in a frame of that size (CSS size only; touch and user agent are not emulated).",
    deviceCapture: "Capture frame", deviceRotate: "Rotate", deviceLoading: "Loading the page in the frame…",
    deviceBlocked: "This page does not allow being framed, so it cannot be shown at a device size.",
    deviceScaled: percent => `Scaled to ${percent}% to fit the window.`,
    element: "Capture element",
    elementHint: "Hover a block on the page and click to capture it. Up selects the parent, Down goes back, Esc leaves.",
    elementClipped: "This block is larger than the screen, so only the visible part is captured.",
    timer: "Capture timer", timerOff: "No timer", timer3: "Timer: 3 seconds", timer5: "Timer: 5 seconds",
    countdown: n => `Capturing in ${n} s. Open the menu or tooltip on the page; press Esc to cancel.`,
    timerCancelled: "Timer cancelled",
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
    redact: "Che dữ liệu nhạy cảm",
    redacted: n => `Tìm thấy ${n} vùng nhạy cảm (email, token, khóa API, thẻ, IP, số điện thoại…), sẽ được làm mờ.`,
    redactNone: "Không thấy dữ liệu nhạy cảm trên màn hình này.",
    device: "Thiết bị",
    deviceHint: "Chọn thiết bị rồi bấm Chụp. Trang được tải lại trong khung có kích thước đó (chỉ kích thước CSS, không giả lập cảm ứng hay user agent).",
    deviceCapture: "Chụp khung", deviceRotate: "Xoay ngang/dọc", deviceLoading: "Đang tải trang trong khung…",
    deviceBlocked: "Trang này không cho nhúng vào khung nên không xem được ở kích thước thiết bị.",
    deviceScaled: percent => `Đã thu nhỏ ${percent}% để vừa cửa sổ.`,
    element: "Chụp phần tử",
    elementHint: "Rê chuột vào một khối trên trang rồi bấm để chụp. ↑ chọn khối cha, ↓ chọn lại khối con, Esc để thoát.",
    elementClipped: "Khối này lớn hơn màn hình nên chỉ chụp phần đang nhìn thấy.",
    timer: "Hẹn giờ chụp", timerOff: "Không hẹn giờ", timer3: "Hẹn giờ 3 giây", timer5: "Hẹn giờ 5 giây",
    countdown: n => `Chụp sau ${n} giây. Hãy mở menu hoặc tooltip trên trang; nhấn Esc để hủy.`,
    timerCancelled: "Đã hủy hẹn giờ",
    copied: "Đã sao chép ảnh", copyError: "Không sao chép được ảnh. Bạn có thể lưu ảnh thay thế.",
    saveError: "Không tạo được ảnh. Hãy thử lại.",
    captureError: "Không chụp được trang này. Hãy thử lại.",
    capturing: (n, count) => `Đang chụp toàn trang: phần ${n}/${count}. Hãy giữ nguyên tab này.`,
    cancel: "Hủy", cancelled: "Đã hủy chụp toàn trang",
    format: "Định dạng tệp", quality: "Chất lượng ảnh"
  };

  const icons = {
    area: '<path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4"/>',
    redact: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.500 7-10V6zM9 12l2 2 4-4"/>',
    device: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4h-4"/>',
    element: '<rect x="4" y="4" width="12" height="12" rx="1.5" stroke-dasharray="3 2"/><path d="m12 12 8 3-3.5 1.5L15 20z"/>',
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
    .pick { position: absolute; pointer-events: none; outline: 2px solid #4da3ff; background: #4da3ff22; box-shadow: 0 0 0 100vmax #0008; }
    .redact { position: absolute; pointer-events: none; outline: 1px dashed #ff4d4f; background: #ff4d4f33; }
    .device-mode { pointer-events: none; }
    .device-mode .bar { pointer-events: auto; }
    .device-mode canvas, .device-mode .dim, .device-mode .box, .device-mode .pick, .device-mode .redact, .device-mode .progress { display: none; }
    .device { top: 62px; left: 50%; transform: translateX(-50%); align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center; max-width: calc(100vw - 16px); }
    .device span { padding: 0 8px; white-space: nowrap; }
    .waiting { pointer-events: none; }
    .waiting .progress { pointer-events: auto; }
    .waiting canvas, .waiting .dim, .waiting .box, .waiting .pick, .waiting .redact, .waiting .bar:not(.progress) { display: none; }
    .working { cursor: progress; }
    .working canvas, .working .dim, .working .box, .working .redact, .working .bar:not(.progress) { display: none; }
    .progress { top: auto; bottom: 24px; left: 50%; transform: translateX(-50%); align-items: center; padding-left: 14px; }
    .bar { position: absolute; display: flex; gap: 2px; padding: 5px; border-radius: 10px; background: #202020; box-shadow: 0 4px 18px #0007; }
    .top { top: 12px; left: 50%; transform: translateX(-50%); flex-wrap: wrap; justify-content: center; max-width: calc(100vw - 16px); }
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
    node.dataset.id = icon;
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
  const redactLayer = make("div", "", root);
  const devicePanel = make("div", "bar device", root);
  devicePanel.hidden = true;
  const deviceSelect = make("select", "", devicePanel);
  const DEVICES = [["Phone S", 360, 640], ["Phone", 390, 844], ["Phone L", 430, 932], ["Tablet", 768, 1024], ["Tablet L", 1024, 1366], ["Laptop", 1366, 768]];
  DEVICES.forEach(([name, width, height], index) => {
    make("option", "", deviceSelect).value = String(index);
    deviceSelect.lastChild.textContent = `${name} ${width}×${height}`;
  });
  deviceSelect.value = "1";
  deviceSelect.setAttribute("aria-label", t.device);
  deviceSelect.title = t.device;
  const rotateButton = button(devicePanel, "rotate", "");
  rotateButton.lastChild.remove();
  rotateButton.title = t.deviceRotate;
  rotateButton.setAttribute("aria-label", t.deviceRotate);
  const deviceCaptureButton = button(devicePanel, "area", t.deviceCapture);
  deviceCaptureButton.disabled = true;
  const deviceInfo = make("span", "", devicePanel);
  const pickBox = make("div", "pick", root);
  pickBox.hidden = true;
  const pickLabel = make("div", "size", pickBox);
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
  const elementButton = button(top, "element", t.element, false);
  const deviceButton = button(top, "device", t.device, false);
  const visibleButton = button(top, "visible", t.visible, false);
  const fullButton = button(top, "full", t.full, false);
  const redactButton = button(top, "redact", t.redact, false);
  const timerSelect = make("select", "", top);
  timerSelect.setAttribute("aria-label", t.timer);
  timerSelect.title = t.timer;
  for (const [value, label] of [["0", t.timerOff], ["3", t.timer3], ["5", t.timer5]]) {
    make("option", "", timerSelect).value = value;
    timerSelect.lastChild.textContent = label;
  }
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
  let redactOn = false; // blur sensitive text automatically
  let redactions = []; // viewport rectangles (CSS px) of sensitive text found when the page was frozen
  let deviceRoot = null; // page element holding the device-size frame
  let deviceFrame = null;
  let deviceTurned = false;
  let timing = false; // a capture timer is counting down
  let pickMode = false; // choosing a page element to capture
  let elements = []; // visible elements measured when the page was frozen
  let pick = null;
  const pickStack = [];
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
  preferences?.get("screenshotRedact").then(({ screenshotRedact }) => {
    redactOn = screenshotRedact === true;
    redactButton.setAttribute("aria-pressed", String(redactOn));
  }).catch(() => {});
  preferences?.get("screenshotTimer").then(({ screenshotTimer }) => {
    if ([0, 3, 5].includes(screenshotTimer)) timerSelect.value = String(screenshotTimer);
  }).catch(() => {});
  timerSelect.addEventListener("change", () => {
    preferences?.set({ screenshotTimer: Number(timerSelect.value) }).catch(() => {});
  });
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
      redactions = redactOn ? scanSensitive() : [];
    } finally {
      host.style.visibility = "";
    }
    showRedactions();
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
    pickMode = next === "element";
    if (!pickMode) hidePick();
    if (next !== "device") stopDevice();
    deviceButton.setAttribute("aria-pressed", String(next === "device"));
    areaButton.setAttribute("aria-pressed", String(next === "area"));
    elementButton.setAttribute("aria-pressed", String(next === "element"));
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
      report(withRedactionNote(t.hint));
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  }

  // ---- device-size frame: the page is reloaded in an iframe of the chosen CSS size and that frame is captured
  function layoutDevice() {
    if (!deviceRoot) return;
    const [, width0, height0] = DEVICES[Number(deviceSelect.value)];
    const [width, height] = deviceTurned ? [height0, width0] : [width0, height0];
    const scale = Math.min(1, (innerWidth - 32) / width, (innerHeight - 150) / height);
    const left = Math.round((innerWidth - width * scale) / 2);
    const top = Math.round(Math.max(110, (innerHeight + 100 - height * scale) / 2));
    const wrap = deviceRoot.firstChild;
    Object.assign(wrap.style, { left: `${left}px`, top: `${top}px`, width: `${width * scale}px`, height: `${height * scale}px` });
    Object.assign(deviceFrame.style, { width: `${width}px`, height: `${height}px`, transform: `scale(${scale})` });
    deviceInfo.textContent = `${width}×${height}` + (scale < 1 ? ` · ${t.deviceScaled(Math.round(scale * 100))}` : "");
  }

  function stopDevice() {
    deviceRoot?.remove();
    deviceRoot = null;
    deviceFrame = null;
    devicePanel.hidden = true;
    root.classList.remove("device-mode");
  }

  function startDevice() {
    setMode("device");
    clearSelection();
    deviceRoot = document.createElement("div");
    Object.assign(deviceRoot.style, { all: "initial", position: "fixed", inset: "0", zIndex: "2147483646", background: "#000b" });
    const wrap = document.createElement("div");
    Object.assign(wrap.style, { position: "absolute", overflow: "hidden", background: "#fff", borderRadius: "10px", boxShadow: "0 8px 30px #0008" });
    deviceFrame = document.createElement("iframe");
    deviceFrame.title = t.device;
    Object.assign(deviceFrame.style, { border: "0", display: "block", transformOrigin: "0 0", background: "#fff" });
    deviceFrame.addEventListener("load", () => {
      try {
        // A page that refuses to be framed is replaced by an error page we cannot read.
        if (!deviceFrame.contentDocument?.documentElement) throw new Error();
        deviceCaptureButton.disabled = false;
        report(t.deviceHint);
      } catch {
        deviceCaptureButton.disabled = true;
        report(t.deviceBlocked, true);
      }
    });
    wrap.append(deviceFrame);
    deviceRoot.append(wrap);
    document.documentElement.append(deviceRoot);
    deviceCaptureButton.disabled = true;
    devicePanel.hidden = false;
    root.classList.add("device-mode");
    layoutDevice();
    report(t.deviceLoading, true);
    deviceFrame.src = location.href;
  }

  // The frame is page content, so only the overlay is hidden while it is photographed.
  async function captureDevice() {
    if (busy || !deviceRoot) return;
    busy = true;
    try {
      const rect = deviceRoot.firstChild.getBoundingClientRect();
      await freeze();
      redactions = [];
      showRedactions();
      const area = intersect({ x: rect.left, y: rect.top, width: rect.width, height: rect.height }, { x: 0, y: 0, width: innerWidth, height: innerHeight });
      stopDevice();
      if (!area) throw new Error();
      selection = area;
      setMode("area");
      dim.hidden = true;
      updateBox();
      showActions();
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  }

  deviceButton.addEventListener("click", () => { if (!busy && !timing) startDevice(); });
  deviceSelect.addEventListener("change", layoutDevice);
  rotateButton.addEventListener("click", () => {
    deviceTurned = !deviceTurned;
    layoutDevice();
  });
  deviceCaptureButton.addEventListener("click", captureDevice);
  window.addEventListener("resize", layoutDevice);

  redactButton.addEventListener("click", () => {
    redactOn = !redactOn;
    redactButton.setAttribute("aria-pressed", String(redactOn));
    preferences?.set({ screenshotRedact: redactOn }).catch(() => {});
    // Scan the page as it is now; the marks follow the frozen picture.
    if (frozen && !busy) {
      redactions = redactOn ? scanSensitive() : [];
      showRedactions();
      report(withRedactionNote(pickMode ? t.elementHint : t.hint));
    }
  });

  // ---- environment details that go into bug reports
  function collectEnv() {
    const ua = navigator.userAgent;
    const match = pattern => pattern.exec(ua)?.[1];
    const browser = match(/Edg\/(\d+)/) ? `Edge ${match(/Edg\/(\d+)/)}`
      : match(/Firefox\/(\d+)/) ? `Firefox ${match(/Firefox\/(\d+)/)}`
      : match(/Chrome\/(\d+)/) ? `Chrome ${match(/Chrome\/(\d+)/)}`
      : match(/Version\/(\d+)/) ? `Safari ${match(/Version\/(\d+)/)}` : "";
    const os = navigator.userAgentData?.platform
      || (/Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "");
    return {
      url: location.origin + location.pathname, time: Date.now(), timezone: -new Date().getTimezoneOffset(),
      browser, os, ua, language: navigator.language, viewport: [innerWidth, innerHeight], dpr: devicePixelRatio
    };
  }

  // ---- sensitive text: patterns that usually should not be shared in a screenshot
  const luhn = digits => {
    let sum = 0;
    let doubled = false;
    for (let index = digits.length - 1; index >= 0; index--) {
      let digit = Number(digits[index]);
      if (doubled && (digit *= 2) > 9) digit -= 9;
      sum += digit;
      doubled = !doubled;
    }
    return sum % 10 === 0;
  };
  const SENSITIVE = [
    { re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g },
    { re: /\beyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{4,}/g },
    { re: /\b(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{10,}\b|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bxox[baprs]-[A-Za-z0-9-]{10,}\b|\bAIza[0-9A-Za-z_-]{30,}\b/g },
    { re: /\b(?:api[_-]?key|access[_-]?token|auth[_-]?token|secret|password|passwd|token)\b\s*[:=]\s*["']?([^\s"',;]{4,})/gi, group: 1 },
    { re: /\bBearer\s+([A-Za-z0-9._~+/=-]{16,})/g, group: 1 },
    { re: /\b(?:\d[ -]?){13,19}\b/g, test: match => { const digits = match.replace(/\D/g, ""); return digits.length >= 13 && digits.length <= 19 && luhn(digits); } },
    { re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g },
    { re: /(?<![\w.])(?:\+84|0)[ .-]?\d{2,3}[ .-]?\d{3}[ .-]?\d{3,4}\b/g },
    { re: /\b[A-Za-z0-9_-]{40,}\b/g, test: match => /[A-Za-z]/.test(match) && /\d/.test(match) }
  ];
  const visible = el => !el.checkVisibility || el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });

  // Rectangles (viewport CSS px, even off screen) of text that matches a sensitive pattern, and of filled-in fields.
  function scanSensitive(bounds) {
    const rects = [];
    const add = r => {
      const rect = { x: r.left, y: r.top, width: r.width, height: r.height };
      const clipped = bounds ? intersect(rect, bounds) : rect;
      if (clipped && r.width >= 2 && r.height >= 2) rects.push(clipped);
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node && rects.length < 600; node = walker.nextNode()) {
      const parent = node.parentElement;
      const text = node.nodeValue;
      if (!parent || text.length < 6 || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(parent.tagName) || !visible(parent)) continue;
      for (const { re, group, test } of SENSITIVE) {
        re.lastIndex = 0;
        for (let found = re.exec(text); found; found = re.exec(text)) {
          if (test && !test(found[0])) continue;
          let start = found.index;
          let length = found[0].length;
          if (group) {
            start = found.index + found[0].lastIndexOf(found[group]);
            length = found[group].length;
          }
          const range = document.createRange();
          range.setStart(node, start);
          range.setEnd(node, start + length);
          for (const r of range.getClientRects()) add(r);
        }
      }
    }
    for (const field of document.querySelectorAll("input, textarea")) {
      if (!field.value || !visible(field)) continue;
      const hit = field.type === "password" || SENSITIVE.some(({ re, test }) => {
        re.lastIndex = 0;
        const found = re.exec(field.value);
        return found && (!test || test(found[0]));
      });
      if (hit) add(field.getBoundingClientRect());
    }
    return rects;
  }

  const intersect = (a, b) => {
    const x = Math.max(a.x, b.x);
    const y = Math.max(a.y, b.y);
    const width = Math.min(a.x + a.width, b.x + b.width) - x;
    const height = Math.min(a.y + a.height, b.y + b.height) - y;
    return width >= 1 && height >= 1 ? { x, y, width, height } : null;
  };

  // Marks what will be blurred on top of the frozen picture.
  function showRedactions() {
    redactLayer.replaceChildren();
    const view = { x: 0, y: 0, width: innerWidth, height: innerHeight };
    redactions = redactions.map(r => intersect(r, view)).filter(Boolean);
    for (const r of redactions) {
      const mark = make("div", "redact", redactLayer);
      Object.assign(mark.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` });
    }
  }

  const withRedactionNote = text => redactOn ? `${redactions.length ? t.redacted(redactions.length) : t.redactNone} ${text}` : text;

  // Replaces the area with a coarse mosaic taken from the original pixels.
  function mosaic(g, bitmap, source, target) {
    const block = Math.max(5, Math.min(16, Math.round(target.height / 2.2)));
    const cols = Math.max(1, Math.ceil(target.width / block));
    const rows = Math.max(1, Math.ceil(target.height / block));
    const small = document.createElement("canvas");
    small.width = cols;
    small.height = rows;
    const smallContext = small.getContext("2d");
    smallContext.imageSmoothingQuality = "high";
    smallContext.drawImage(bitmap, source.x, source.y, source.width, source.height, 0, 0, cols, rows);
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(small, 0, 0, cols, rows, target.x, target.y, target.width, target.height);
    g.restore();
  }

  // Redactions inside `area` (viewport CSS px) as rectangles of the exported picture, in its pixels.
  function redactionsWithin(area) {
    const sx = scaleX();
    const sy = scaleY();
    return redactions.map(r => intersect(r, area)).filter(Boolean).map(r => ({
      x: Math.round((r.x - area.x) * sx), y: Math.round((r.y - area.y) * sy),
      width: Math.max(1, Math.round(r.width * sx)), height: Math.max(1, Math.round(r.height * sy))
    }));
  }

  // Waits out the capture timer while the page stays usable. Resolves false when cancelled.
  async function countdown() {
    const seconds = Number(timerSelect.value);
    if (!seconds) return true;
    timing = true;
    cancelled = false;
    root.classList.add("waiting");
    progress.hidden = false;
    try {
      for (let left = seconds * 10; left > 0; left--) {
        progressText.textContent = t.countdown(Math.ceil(left / 10));
        await new Promise(resolve => setTimeout(resolve, 100));
        if (cancelled) return false;
      }
      return true;
    } finally {
      timing = false;
      root.classList.remove("waiting");
      progress.hidden = true;
    }
  }

  // Measures what can be picked now, so the choice still works if a menu closes once the mouse moves.
  function snapshotElements() {
    const list = [];
    for (const el of document.querySelectorAll("body, body *")) {
      if (list.length >= 8000) break;
      if (el.checkVisibility && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      const r = el.getBoundingClientRect();
      const x = Math.max(0, r.left);
      const y = Math.max(0, r.top);
      const width = Math.min(innerWidth, r.right) - x;
      const height = Math.min(innerHeight, r.bottom) - y;
      if (width < 4 || height < 4) continue;
      const name = el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "")
        + (typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : "");
      list.push({ el, name, x, y, width, height, clipped: width < r.width - 1 || height < r.height - 1 });
    }
    return list;
  }

  // The most specific block under the point: the smallest one that contains it, later in the document on ties.
  function pickAt(x, y) {
    let best = null;
    for (const entry of elements) {
      if (x < entry.x || x > entry.x + entry.width || y < entry.y || y > entry.y + entry.height) continue;
      if (!best || entry.width * entry.height <= best.width * best.height) best = entry;
    }
    return best;
  }

  function parentEntry(entry) {
    let parent = entry.el.parentElement;
    while (parent) {
      const found = elements.find(candidate => candidate.el === parent);
      if (found) return found;
      parent = parent.parentElement;
    }
    return null;
  }

  function showPick(entry) {
    pick = entry;
    Object.assign(pickBox.style, { left: `${entry.x}px`, top: `${entry.y}px`, width: `${entry.width}px`, height: `${entry.height}px` });
    pickLabel.textContent = `${entry.name} · ${Math.round(entry.width * scaleX())}×${Math.round(entry.height * scaleY())}`;
    pickLabel.style.top = entry.y > 30 ? "-28px" : "6px";
    pickLabel.style.left = entry.y > 30 ? "0" : "6px";
    pickBox.hidden = false;
    dim.hidden = true;
  }

  function hidePick() {
    pick = null;
    pickBox.hidden = true;
    if (!selection) dim.hidden = false;
  }

  async function startElement(painted = true) {
    setMode("element");
    clearSelection();
    if (busy) return;
    busy = true;
    try {
      await freeze(painted === true);
      elements = snapshotElements();
      pickStack.length = 0;
      report(withRedactionNote(t.elementHint), true);
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  }

  // The chosen block becomes an ordinary selection, so the handles and the action bar work as usual.
  function takeElement() {
    const { x, y, width, height, clipped } = pick;
    selection = { x, y, width, height };
    hidePick();
    setMode("area");
    dim.hidden = true;
    updateBox();
    showActions();
    layer.style.cursor = "crosshair";
    if (clipped) report(t.elementClipped);
    else status.hidden = true;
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

  // bake=false leaves sensitive text readable so the editor can offer the blur as removable annotations.
  function selectionBlob(type = "image/png", quality, bake = true) {
    const sx = scaleX();
    const sy = scaleY();
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(selection.width * sx));
    out.height = Math.max(1, Math.round(selection.height * sy));
    const g = out.getContext("2d");
    g.drawImage(
      frozen.bitmap, selection.x * sx, selection.y * sy, selection.width * sx, selection.height * sy,
      0, 0, out.width, out.height
    );
    if (bake) {
      for (const r of redactions) {
        const hit = intersect(r, selection);
        if (hit) {
          mosaic(g, frozen.bitmap,
            { x: hit.x * sx, y: hit.y * sy, width: hit.width * sx, height: hit.height * sy },
            { x: (hit.x - selection.x) * sx, y: (hit.y - selection.y) * sy, width: hit.width * sx, height: hit.height * sy });
        }
      }
    }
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
    if (pickMode) {
      const entry = pickAt(event.clientX, event.clientY);
      if (entry) {
        if (entry !== pick) showPick(entry);
        takeElement();
      }
      return;
    }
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
    if (pickMode && !drag) {
      const entry = pickAt(event.clientX, event.clientY);
      if (entry !== pick) {
        pickStack.length = 0;
        if (entry) showPick(entry);
        else hidePick();
      }
      layer.style.cursor = entry ? "pointer" : "crosshair";
      return;
    }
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
      openEditor(await blobToDataUrl(await selectionBlob("image/png", undefined, false)), undefined, redactionsWithin(selection));
    } catch {
      report(t.saveError);
    }
  });

  // Runs `action` once the timer (if any) has finished; a cancelled timer leaves everything as it was.
  async function afterTimer(action) {
    if (busy || timing) return;
    if (!(await countdown())) {
      if (!cancelled || !globalThis.devWorkbenchScreenshot) return;
      report(t.timerCancelled);
      return;
    }
    return action();
  }

  areaButton.addEventListener("click", () => afterTimer(() => startArea()));
  elementButton.addEventListener("click", () => afterTimer(() => startElement()));

  visibleButton.addEventListener("click", () => afterTimer(async () => {
    if (busy) return;
    busy = true;
    setMode("visible");
    try {
      // The page is frozen behind the overlay, so reuse that capture instead of a slow second one,
      // unless a timer was used: then the page has changed on purpose and needs a fresh capture.
      if (!frozen || Number(timerSelect.value)) await freeze();
      openEditor(frozen.src, undefined, redactionsWithin({ x: 0, y: 0, width: innerWidth, height: innerHeight }));
    } catch {
      report(t.captureError);
    } finally {
      busy = false;
    }
  }));

  fullButton.addEventListener("click", () => afterTimer(async () => {
    if (busy) return;
    busy = true;
    setMode("full");
    clearSelection();
    try {
      const result = await captureFullPage();
      if (result) {
        openEditor(result.image, result.scaled ? "scaled" : undefined, result.redactions);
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
  }));

  // The page's own scroller when the window does not scroll but one big inner container does.
  function findScroller() {
    const page = document.scrollingElement ?? document.documentElement;
    if (page.scrollHeight > page.clientHeight + 4) return null;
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

  // Resolves to { image, scaled }, or null when cancelled.
  async function captureFullPage() {
    capturing = true;
    cancelled = false;
    root.classList.add("working");
    progress.hidden = false;
    progressText.textContent = t.capturing(1, "…");
    const scroller = findScroller();
    const scrollTarget = scroller ?? document.scrollingElement ?? document.documentElement;
    const original = { x: scrollX, y: scroller ? scroller.scrollTop : scrollY };
    const write = y => {
      if (scroller) scroller.scrollTo({ top: y, behavior: "instant" });
      else scrollTo({ left: original.x, top: y, behavior: "instant" });
    };
    const captureStyles = document.createElement("style");
    const scrollMarker = scrollTarget.getAttribute("data-dev-workbench-scroll");
    captureStyles.textContent = "html{scrollbar-width:none!important}html::-webkit-scrollbar{display:none!important}"
      + "[data-dev-workbench-scroll]{scrollbar-width:none!important;scroll-snap-type:none!important;overflow-anchor:none!important}[data-dev-workbench-scroll]::-webkit-scrollbar{display:none!important}"
      + "[data-dev-workbench-capture-hidden]{transition:none!important;opacity:0!important}";
    const hidden = new Map();
    document.head.append(captureStyles);
    scrollTarget.setAttribute("data-dev-workbench-scroll", "");
    try {
      const read = () => scroller ? scroller.scrollTop : scrollY;
      const measureHeight = () => Math.max(scrollTarget.scrollHeight, viewport);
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
      const pageRedactions = [];
      if (viewport <= 1 || area.width <= 0) throw new Error("Empty capture area");
      let canvas;
      let ctx;
      let ratio;
      let verticalRatio;
      let outputX;
      let outputY;
      let total = measureHeight();
      let part = 0;
      let covered = 0;
      for (let y = 0; ;) {
        if (cancelled) return null;
        write(y);
        // Returning to the top can trigger a fade-out on scroll-only controls.
        const settleTime = part === 0 && original.y > 0 ? 550 : 150;
        const actual = await new Promise(resolve => requestAnimationFrame(() => setTimeout(() => resolve(read()), settleTime)));
        if (cancelled) return null;
        if (actual > covered || actual + viewport <= covered) throw new Error("Could not scroll to the next capture area");
        if (part > 0) {
          // Scroll handlers can make an in-flow menu fixed or insert a new floating element.
          for (const el of document.querySelectorAll("body *")) {
            if (el === host || !el.style || (scroller && el.contains(scroller))) continue;
            const { position } = getComputedStyle(el);
            if ((position !== "fixed" && position !== "sticky") || hidden.has(el)) continue;
            // A stylesheet keeps the subtree hidden even if a scroll animation changes inline opacity.
            hidden.set(el, el.getAttribute("data-dev-workbench-capture-hidden"));
            el.setAttribute("data-dev-workbench-capture-hidden", "");
          }
        }
        const started = Date.now();
        progressText.textContent = t.capturing(++part, part + Math.ceil(Math.max(0, total - actual - viewport) / (viewport - 1)));
        const frame = await shoot();
        try {
          if (cancelled) return null;
          if (read() !== actual) throw new Error("Scroll position changed during capture");
          // Bitmap dimensions can round differently on each axis at fractional scaling.
          ratio = frame.width / innerWidth;
          verticalRatio = frame.height / innerHeight;
          const height = measureHeight();
          if (!canvas || height !== total) {
            const next = document.createElement("canvas");
            const scale = Math.min(1, MAX_CAPTURE_PIXELS / (height * verticalRatio));
            const nextX = ratio * scale;
            const nextY = verticalRatio * scale;
            next.width = Math.max(1, Math.round(area.width * nextX));
            next.height = Math.min(MAX_CAPTURE_PIXELS, Math.round(height * nextY));
            const nextCtx = next.getContext("2d");
            const oldBottom = Math.min(canvas?.height ?? 0, Math.round(Math.min(covered, height) * (outputY ?? 1)));
            const newBottom = Math.min(next.height, Math.round(covered * nextY));
            if (oldBottom && newBottom) {
              nextCtx.drawImage(canvas, 0, 0, canvas.width, oldBottom, 0, 0, next.width, newBottom);
            }
            canvas = next;
            ctx = nextCtx;
            outputX = nextX;
            outputY = nextY;
            total = height;
          }
          // The last scroll can clamp above the requested offset. Draw only the new rows.
          const end = Math.min(total, actual + viewport);
          const strip = { x: area.x, y: area.y + covered - actual, width: area.width, height: end - covered };
          if (redactOn && strip.height > 0) {
            for (const r of scanSensitive(strip)) {
              pageRedactions.push({ ...r, x: r.x - area.x, y: r.y - area.y + actual });
            }
          }
          const drawTop = Math.min(canvas.height, Math.round(covered * outputY));
          const drawBottom = Math.round(end * outputY);
          if (drawBottom > drawTop) {
            ctx.drawImage(frame, strip.x * ratio, strip.y * verticalRatio,
              strip.width * ratio, strip.height * verticalRatio,
              0, drawTop, canvas.width, drawBottom - drawTop);
          }
          covered = end;
        } finally {
          frame.close();
        }
        if (covered >= total) break;
        // One CSS pixel of overlap absorbs scroll-offset rounding at fractional zoom.
        y = covered - 1;
        await new Promise(resolve => setTimeout(resolve, Math.max(0, CAPTURE_INTERVAL - (Date.now() - started))));
      }
      const image = await new Promise((resolve, reject) => {
        canvas.toBlob(blob => blob ? resolve(blobToDataUrl(blob)) : reject(new Error()), "image/png");
      });
      const bounds = { x: 0, y: 0, width: area.width, height: total };
      const found = pageRedactions.map(r => intersect(r, bounds)).filter(Boolean).map(r => ({
        x: Math.round(r.x * outputX), y: Math.round(r.y * outputY),
        width: Math.max(1, Math.round(r.width * outputX)), height: Math.max(1, Math.round(r.height * outputY))
      }));
      return { image, scaled: total * verticalRatio > MAX_CAPTURE_PIXELS, redactions: found };
    } finally {
      for (const [el, value] of hidden) {
        if (value === null) el.removeAttribute("data-dev-workbench-capture-hidden");
        else el.setAttribute("data-dev-workbench-capture-hidden", value);
      }
      write(original.y);
      if (scrollMarker === null) scrollTarget.removeAttribute("data-dev-workbench-scroll");
      else scrollTarget.setAttribute("data-dev-workbench-scroll", scrollMarker);
      captureStyles.remove();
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

  function openEditor(image, notice, redactionRects = []) {
    if (editor) return;
    const editorHost = document.createElement("div");
    const editorShadow = editorHost.attachShadow({ mode: "closed" });
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", t.title);
    Object.assign(dialog.style, {
      all: "initial", position: "fixed", inset: "0", margin: "0",
      width: "100%", height: "100%", maxWidth: "none", maxHeight: "none",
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
          type: "dev-workbench-screenshot-image", image, language, notice, pageUrl: location.origin + location.pathname,
          env: collectEnv(), redactions: redactionRects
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
      // While a capture is running or timed, Esc only cancels it; choosing an element is left the same way.
      if (capturing || timing) cancelled = true;
      else if (pickMode || deviceRoot) {
        setMode("area");
        report(t.hint);
      } else close();
    } else if (pickMode && pick && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "ArrowUp") {
        const parent = parentEntry(pick);
        if (parent) {
          pickStack.push(pick);
          showPick(parent);
        }
      } else if (pickStack.length) {
        showPick(pickStack.pop());
      }
    } else if (event.key === "Enter" && selection && !actions.hidden && !busy && !shadow.activeElement?.matches(":focus-visible")) {
      event.preventDefault();
      event.stopPropagation();
      copyButton.click();
    }
  }
  window.addEventListener("keydown", onKey, true);

  function close() {
    cancelled = true;
    stopDevice();
    window.removeEventListener("resize", layoutDevice);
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
