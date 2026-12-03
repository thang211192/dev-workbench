export async function startColorPicker(image, language) {
  if (globalThis.devWorkbenchColorPicker?.open) return true;

  const messages = language === "en"
    ? {
        pick: "Click a color to copy its HEX code. Arrow keys move by one pixel, Enter copies, Esc cancels.",
        copied: hex => `Copied ${hex}`,
        copyError: hex => `Could not copy ${hex}`
      }
    : {
        pick: "Bấm vào màu để sao chép mã HEX. Phím mũi tên dịch từng pixel, Enter để sao chép, Esc để hủy.",
        copied: hex => `Đã sao chép ${hex}`,
        copyError: hex => `Không thể sao chép ${hex}`
      };

  const data = Uint8Array.from(atob(image.slice(image.indexOf(",") + 1)), c => c.charCodeAt(0));
  const bitmap = await createImageBitmap(new Blob([data], { type: "image/png" }));
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  try {
    context.drawImage(bitmap, 0, 0);
  } finally {
    bitmap.close();
  }
  if (globalThis.devWorkbenchColorPicker?.open) return true;
  if (document.hidden) return false;

  // Eyedropper cursor whose hotspot is the tip at the bottom-left corner.
  const pipette = '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>';
  const cursorSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="white" stroke-width="4">${pipette}</g><g stroke="#352048" stroke-width="2" fill="#f3e8fb">${pipette}</g></svg>`;
  const cursor = `url("data:image/svg+xml,${encodeURIComponent(cursorSvg)}") 2 22, crosshair`;

  const grid = 15;
  const cell = 9;
  const loupeSize = grid * cell;
  const gap = 18;

  const host = document.createElement("div");
  const shadow = host.attachShadow({ mode: "closed" });
  const stylesheet = new CSSStyleSheet();
  stylesheet.replaceSync(`
    dialog { all: initial; position: fixed; inset: 0; margin: 0; width: 100%; height: 100%; max-width: none; max-height: none; overflow: hidden; outline: none; }
    dialog::backdrop { background: transparent; }
    .shot { display: block; width: 100%; height: 100%; cursor: ${cursor}; }
    .tip { position: fixed; left: 50%; top: 12px; max-width: calc(100vw - 24px); transform: translateX(-50%); padding: 8px 12px; border-radius: 8px; background: #6d35a8; color: white; font: 14px/1.5 system-ui, sans-serif; pointer-events: none; }
    .tip.bottom { top: auto; bottom: 12px; }
    .loupe { position: fixed; left: 0; top: 0; display: grid; justify-items: center; gap: 6px; pointer-events: none; will-change: transform; }
    .zoom { display: block; width: ${loupeSize}px; height: ${loupeSize}px; border: 3px solid white; border-radius: 50%; box-shadow: 0 0 0 1px #35204855, 0 10px 28px #35204866; image-rendering: pixelated; background: #ddd; }
    .label { display: flex; align-items: center; gap: 6px; padding: 4px 10px 4px 6px; border-radius: 999px; background: #352048; color: white; font: 600 13px/1.4 Consolas, ui-monospace, monospace; box-shadow: 0 4px 14px #35204855; white-space: nowrap; }
    .swatch { width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; }
    [hidden] { display: none !important; }
  `);
  shadow.adoptedStyleSheets = [stylesheet];

  const dialog = document.createElement("dialog");
  dialog.lang = language;
  dialog.setAttribute("aria-label", messages.pick);
  canvas.className = "shot";
  const tip = document.createElement("div");
  tip.className = "tip";
  tip.textContent = messages.pick;
  const loupe = document.createElement("div");
  loupe.className = "loupe";
  loupe.hidden = true;
  const zoom = document.createElement("canvas");
  zoom.className = "zoom";
  zoom.width = zoom.height = loupeSize;
  const zoomContext = zoom.getContext("2d");
  const label = document.createElement("div");
  label.className = "label";
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  const code = document.createElement("span");
  code.setAttribute("aria-live", "off");
  label.append(swatch, code);
  loupe.append(zoom, label);
  dialog.append(canvas, tip, loupe);
  shadow.append(dialog);
  document.documentElement.append(host);

  let pointer = null;
  let frame = 0;
  let picked = false;

  function pixelAt(clientX, clientY) {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(canvas.width - 1, Math.floor((clientX - bounds.left) * canvas.width / bounds.width))),
      y: Math.max(0, Math.min(canvas.height - 1, Math.floor((clientY - bounds.top) * canvas.height / bounds.height)))
    };
  }

  function hexAt({ x, y }) {
    const pixel = context.getImageData(x, y, 1, 1).data;
    return "#" + Array.from(pixel.slice(0, 3), channel => channel.toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function render() {
    frame = 0;
    if (!pointer) return;
    const point = pixelAt(pointer.x, pointer.y);
    const hex = hexAt(point);
    const half = Math.floor(grid / 2);

    zoomContext.imageSmoothingEnabled = false;
    zoomContext.fillStyle = "#ddd";
    zoomContext.fillRect(0, 0, loupeSize, loupeSize);
    zoomContext.drawImage(canvas, point.x - half, point.y - half, grid, grid, 0, 0, loupeSize, loupeSize);
    zoomContext.strokeStyle = "#ffffff33";
    zoomContext.lineWidth = 1;
    zoomContext.beginPath();
    for (let i = 1; i < grid; i++) {
      zoomContext.moveTo(i * cell + .5, 0);
      zoomContext.lineTo(i * cell + .5, loupeSize);
      zoomContext.moveTo(0, i * cell + .5);
      zoomContext.lineTo(loupeSize, i * cell + .5);
    }
    zoomContext.stroke();
    const center = half * cell;
    zoomContext.lineWidth = 2;
    zoomContext.strokeStyle = "#000000";
    zoomContext.strokeRect(center - 1, center - 1, cell + 2, cell + 2);
    zoomContext.strokeStyle = "#ffffff";
    zoomContext.strokeRect(center - 3, center - 3, cell + 6, cell + 6);

    swatch.style.background = hex;
    code.textContent = hex;

    const width = loupe.offsetWidth;
    const height = loupe.offsetHeight;
    let left = pointer.x + gap;
    let top = pointer.y + gap;
    if (left + width > innerWidth - 4) left = pointer.x - gap - width;
    if (top + height > innerHeight - 4) top = pointer.y - gap - height;
    loupe.style.transform = `translate(${Math.max(4, left)}px, ${Math.max(4, top)}px)`;
    // Move the hint out of the way when the pointer reaches it.
    const reach = tip.offsetHeight + 32;
    if (pointer.y < reach) tip.classList.add("bottom");
    else if (pointer.y > innerHeight - reach) tip.classList.remove("bottom");
  }

  function moveTo(x, y) {
    pointer = { x: Math.max(0, Math.min(innerWidth - 1, x)), y: Math.max(0, Math.min(innerHeight - 1, y)) };
    loupe.hidden = false;
    if (!frame) frame = requestAnimationFrame(render);
  }

  function cancelWhenHidden() {
    if (document.hidden) dialog.close();
  }

  dialog.addEventListener("close", () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", cancelWhenHidden);
    window.removeEventListener("resize", close);
    if (globalThis.devWorkbenchColorPicker === dialog) delete globalThis.devWorkbenchColorPicker;
    host.remove();
  }, { once: true });

  function close() {
    dialog.close();
  }

  async function pick(clientX, clientY) {
    if (picked || !dialog.open) return;
    picked = true;
    const hex = hexAt(pixelAt(clientX, clientY));

    let copied = false;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(hex);
        copied = true;
      }
    } catch {
      // A page's clipboard policy can block the asynchronous API.
    }
    if (!copied && dialog.open) {
      const field = document.createElement("textarea");
      field.value = hex;
      field.style.cssText = "position: absolute; opacity: 0; pointer-events: none;";
      dialog.append(field);
      field.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      } finally {
        field.remove();
      }
    }

    dialog.close();
    globalThis.devWorkbenchColorStatus?.remove();
    const status = document.createElement("div");
    status.lang = language;
    status.setAttribute("role", copied ? "status" : "alert");
    status.style.cssText = "all: initial; position: fixed; right: 16px; bottom: 16px; z-index: 2147483647; padding: 8px 12px; border-radius: 8px; background: #6d35a8; color: white; font: 14px/1.5 system-ui; pointer-events: none;";
    document.documentElement.append(status);
    globalThis.devWorkbenchColorStatus = status;
    requestAnimationFrame(() => { status.textContent = copied ? messages.copied(hex) : messages.copyError(hex); });
    setTimeout(() => {
      status.remove();
      if (globalThis.devWorkbenchColorStatus === status) delete globalThis.devWorkbenchColorStatus;
    }, 3000);
  }

  canvas.addEventListener("pointermove", event => moveTo(event.clientX, event.clientY));
  canvas.addEventListener("pointerleave", () => { loupe.hidden = true; });
  canvas.addEventListener("click", event => {
    if (event.isTrusted) pick(event.clientX, event.clientY);
  });
  dialog.addEventListener("keydown", event => {
    const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (steps) {
      event.preventDefault();
      const base = pointer ?? { x: innerWidth / 2, y: innerHeight / 2 };
      // One step is one captured pixel, which is smaller than a CSS pixel on high-DPI screens.
      const step = (event.shiftKey ? 10 : 1) * canvas.getBoundingClientRect().width / canvas.width;
      moveTo(base.x + steps[0] * step, base.y + steps[1] * step);
    } else if (event.key === "Enter" && event.isTrusted && pointer) {
      event.preventDefault();
      pick(pointer.x, pointer.y);
    }
  });

  globalThis.devWorkbenchColorStatus?.remove();
  try {
    dialog.showModal();
  } catch (error) {
    host.remove();
    throw error;
  }
  globalThis.devWorkbenchColorPicker = dialog;
  document.addEventListener("visibilitychange", cancelWhenHidden);
  window.addEventListener("resize", close);
  return true;
}
