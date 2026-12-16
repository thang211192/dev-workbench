export const pixelPerfectCopy = {
  vi: {
    pixelTitle: "So khớp thiết kế", pixelSummary: "Phủ ảnh thiết kế cục bộ lên viewport",
    loading: "Đang mở lớp phủ…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở lớp phủ ảnh.", choose: "Ảnh PNG, JPEG hoặc WebP", empty: "Chưa chọn ảnh.",
    decoding: "Đang đọc ảnh…", ready: "Ảnh đã phủ lên viewport. Mở khóa để kéo ảnh.",
    invalid: "Không thể đọc ảnh. Chọn PNG, JPEG hoặc WebP, tối đa 20 MiB và 32 triệu pixel.",
    opacity: "Độ mờ (%)", scale: "Tỉ lệ (%)", x: "X (CSS px)", y: "Y (CSS px)",
    lock: "Khóa kéo", reset: "Đặt lại", stop: "Đóng"
  },
  en: {
    pixelTitle: "Pixel Perfect", pixelSummary: "Overlay a local design image on the viewport",
    loading: "Opening design overlay…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open the image overlay.", choose: "PNG, JPEG or WebP image", empty: "No image selected.",
    decoding: "Reading image…", ready: "Image overlaid on the viewport. Unlock to drag it.",
    invalid: "Could not read the image. Choose PNG, JPEG or WebP, up to 20 MiB and 32 million pixels.",
    opacity: "Opacity (%)", scale: "Scale (%)", x: "X (CSS px)", y: "Y (CSS px)",
    lock: "Lock dragging", reset: "Reset", stop: "Close"
  }
};

export function startPixelPerfect(copy) {
  globalThis.devWorkbenchPixelPerfect?.();
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const previousFocus = document.activeElement;
  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "pixel-perfect";
  host.style.cssText = "all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important";
  const root = host.attachShadow({ mode: "open" });
  const style = new CSSStyleSheet();
  style.replaceSync(`
    canvas{position:fixed;top:0;left:0;transform-origin:top left}
    canvas.unlocked{pointer-events:auto;cursor:move;touch-action:none}
    section{pointer-events:auto;position:fixed;bottom:12px;right:12px;width:min(340px,calc(100vw - 24px));
      padding:12px;box-sizing:border-box;max-height:80vh;overflow:auto;color:#352048;background:#fbf7ff;
      border:1px solid #e9d9f2;border-radius:12px;font:14px/1.5 "Segoe UI",sans-serif;box-shadow:0 8px 30px #35204840}
    h2,p{margin:0 0 8px}h2{font-size:16px}label{display:block;margin-bottom:4px}
    input{box-sizing:border-box;max-width:100%;font:inherit}
    input[type=number]{width:80px}
    button{font:inherit;color:inherit;background:white;border:1px solid #bd96e5;border-radius:6px;padding:3px 8px;margin:2px}
    :focus-visible{outline:3px solid #b94498}
  `);
  root.adoptedStyleSheets = [style];
  const canvas = document.createElement("canvas");
  canvas.hidden = true;
  const panel = document.createElement("section");
  panel.lang = copy.locale;
  panel.setAttribute("aria-label", copy.pixelTitle);
  root.append(canvas, panel);
  const heading = document.createElement("h2");
  heading.textContent = copy.pixelTitle;
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.textContent = copy.empty;
  panel.append(heading, status);

  function field(label, type, attributes = {}) {
    const wrapper = document.createElement("label");
    const input = document.createElement("input");
    input.type = type;
    Object.assign(input, attributes);
    wrapper.append(label + " ", input);
    panel.append(wrapper);
    return input;
  }

  const file = field(copy.choose, "file", { accept: "image/png,image/jpeg,image/webp" });
  const opacity = field(copy.opacity, "range", { min: 0, max: 100, value: 50 });
  const x = field(copy.x, "number", { value: 0 });
  const y = field(copy.y, "number", { value: 0 });
  const scale = field(copy.scale, "number", { min: 1, max: 800, value: 100 });
  const lock = field(copy.lock, "checkbox", { checked: true });
  let revision = 0;
  let drag;

  function draw() {
    const factor = Math.max(1, Math.min(800, scale.valueAsNumber || 100)) / 100;
    canvas.style.transform = "translate(" + (x.valueAsNumber || 0) + "px," +
      (y.valueAsNumber || 0) + "px) scale(" + factor + ")";
    canvas.style.opacity = opacity.valueAsNumber / 100;
    canvas.classList.toggle("unlocked", !lock.checked);
    if (lock.checked) drag = null;
  }

  function clearImage() {
    revision++;
    drag = null;
    canvas.hidden = true;
    canvas.width = canvas.height = 0;
  }

  file.addEventListener("change", async () => {
    const image = file.files[0];
    if (!image) return;
    clearImage();
    const request = revision;
    status.textContent = copy.decoding;
    let bitmap;
    try {
      if (!["image/png", "image/jpeg", "image/webp"].includes(image.type) || image.size > 20 * 1024 * 1024) throw new Error();
      bitmap = await createImageBitmap(image);
      if (request !== revision) return;
      if (bitmap.width * bitmap.height > 32000000) throw new Error();
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      canvas.getContext("2d").drawImage(bitmap, 0, 0);
      canvas.hidden = false;
      draw();
      status.textContent = copy.ready;
    } catch {
      if (request === revision) status.textContent = copy.invalid;
    } finally {
      bitmap?.close();
    }
  }, options);
  for (const input of [opacity, scale, x, y, lock]) input.addEventListener("input", draw, options);
  canvas.addEventListener("pointerdown", event => {
    if (lock.checked || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX - (x.valueAsNumber || 0), y: event.clientY - (y.valueAsNumber || 0) };
    event.preventDefault();
  }, options);
  canvas.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    x.value = Math.round(event.clientX - drag.x);
    y.value = Math.round(event.clientY - drag.y);
    draw();
  }, options);
  canvas.addEventListener("lostpointercapture", () => { drag = null; }, options);

  function button(label, handle) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.addEventListener("click", handle, options);
    panel.append(control);
    return control;
  }

  function stop(restoreFocus = true) {
    controller.abort();
    observer.disconnect();
    clearImage();
    host.remove();
    delete globalThis.devWorkbenchPixelPerfect;
    if (restoreFocus && previousFocus?.isConnected && document.hasFocus()) previousFocus.focus({ preventScroll: true });
  }
  button(copy.reset, () => {
    clearImage();
    file.value = "";
    opacity.value = 50;
    x.value = y.value = 0;
    scale.value = 100;
    lock.checked = true;
    draw();
    status.textContent = copy.empty;
  });
  button(copy.stop, () => stop());
  const observer = new MutationObserver(() => {
    if (!host.isConnected) stop(false);
  });
  document.documentElement.append(host);
  observer.observe(document.documentElement, { childList: true });
  window.addEventListener("pagehide", () => stop(false), options);
  window.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stop();
  }, { ...options, capture: true });
  globalThis.devWorkbenchPixelPerfect = stop;
  file.focus();
  return true;
}
