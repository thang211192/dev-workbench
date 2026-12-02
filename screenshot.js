const messages = {
  vi: {
    title: "Chụp màn hình", 
    arrow: "Mũi tên", text: "Văn bản", arrowColor: "Màu mũi tên", textColor: "Màu chữ",
    undo: "Hoàn tác", save: "Tải PNG", copyImage: "Sao chép ảnh", close: "Đóng",
    loading: "Đang mở ảnh chụp…",
    rect: "Hình chữ nhật", circle: "Hình tròn", oval: "Hình ôvan", shapeColor: "Màu khung hình",
    rectHint: "Kéo chéo để vẽ khung chữ nhật.", circleHint: "Kéo để vẽ khung hình tròn.", ovalHint: "Kéo chéo để vẽ khung ôvan.",
    blur: "Làm mờ", blurHint: "Kéo qua nội dung nhạy cảm (email, token, số điện thoại) để làm mờ.",
    arrowHint: "Kéo từ đuôi đến đầu mũi tên.", textHint: "Bấm vị trí muốn đặt chữ.",
    textEntry: "Nhập chữ tại đây. Nhấn Enter để lưu hoặc Esc để hủy.",
    copied: "Đã sao chép ảnh",
    copyError: "Không sao chép được ảnh. Bạn có thể tải PNG.",
    loadError: "Không mở được ảnh. Hãy chụp lại từ tab nguồn.",
    saveError: "Không tạo được ảnh PNG. Hãy thử lại."
  },
  en: {
    title: "Screenshot", 
    arrow: "Arrow", text: "Text", arrowColor: "Arrow color", textColor: "Text color",
    undo: "Undo", save: "Download PNG", copyImage: "Copy image", close: "Close",
    loading: "Opening screenshot…",
    rect: "Rectangle", circle: "Circle", oval: "Oval", shapeColor: "Shape color",
    rectHint: "Drag diagonally to draw a rectangle.", circleHint: "Drag to draw a circle.", ovalHint: "Drag diagonally to draw an oval.",
    blur: "Blur", blurHint: "Drag over sensitive content (emails, tokens, phone numbers) to blur it.",
    arrowHint: "Drag from the tail to the tip of the arrow.", textHint: "Click where you want to place the text.",
    textEntry: "Type here. Press Enter to apply or Esc to cancel.",
    copied: "Image copied",
    copyError: "Could not copy the image. You can download the PNG.",
    loadError: "Could not open the image. Capture it again from the source tab.",
    saveError: "Could not create the PNG. Try again."
  }
};

let copy = messages.vi;
let parentOrigin;

const get = id => document.getElementById(id);
const canvas = get("image");
const ctx = canvas.getContext("2d");
const hint = get("hint");
const textValue = get("text-value");
const feedback = get("feedback");
const annotations = [];
let image;
let region;
let gesture;
let textDraft;
let feedbackTimer;
let mode = "arrow";

function point(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.round(Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * canvas.width / rect.width))),
    y: Math.round(Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * canvas.height / rect.height)))
  };
}

function bounds(start, end) {
  return {
    x: Math.min(start.x, end.x), y: Math.min(start.y, end.y),
    width: Math.abs(start.x - end.x), height: Math.abs(start.y - end.y)
  };
}

// Pixelates the base image under the box. It reads the original image, never the canvas,
// so the result cannot be undone by removing other annotations.
function drawMosaic(item) {
  const box = bounds(item.start, item.end);
  if (box.width < 1 || box.height < 1) return;
  const cols = Math.max(1, Math.ceil(box.width / item.size));
  const rows = Math.max(1, Math.ceil(box.height / item.size));
  const small = new OffscreenCanvas(cols, rows);
  const smallCtx = small.getContext("2d");
  smallCtx.imageSmoothingQuality = "high";
  smallCtx.drawImage(image, region.x + box.x, region.y + box.y, box.width, box.height, 0, 0, cols, rows);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, cols, rows, box.x, box.y, box.width, box.height);
  ctx.restore();
}

function drawAnnotation(item) {
  if (item.kind === "blur") {
    drawMosaic(item);
    return;
  }
  ctx.save();
  ctx.fillStyle = item.color;
  ctx.strokeStyle = item.color;
  if (item.kind === "arrow") {
    const { start, end } = item;
    const distance = Math.hypot(end.x - start.x, end.y - start.y);
    if (distance < 1) {
      ctx.restore();
      return;
    }
    const dx = (end.x - start.x) / distance;
    const dy = (end.y - start.y) / distance;
    const length = Math.min(distance, item.size * 4);
    const baseX = end.x - dx * length;
    const baseY = end.y - dy * length;
    const wing = length * .44;
    const tail = Math.min(item.size / 2, wing);
    ctx.beginPath();
    ctx.moveTo(start.x - dy * tail, start.y + dx * tail);
    ctx.lineTo(baseX - dy * tail, baseY + dx * tail);
    ctx.lineTo(baseX - dy * wing, baseY + dx * wing);
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(baseX + dy * wing, baseY - dx * wing);
    ctx.lineTo(baseX + dy * tail, baseY - dx * tail);
    ctx.lineTo(start.x + dy * tail, start.y - dx * tail);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(1, item.size * .4);
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.fill();
  } else if (item.kind === "rect" || item.kind === "circle" || item.kind === "oval") {
    let { start, end } = item;
    if (item.kind === "circle") {
      const side = Math.max(Math.abs(end.x - start.x), Math.abs(end.y - start.y));
      end = { x: start.x + Math.sign(end.x - start.x || 1) * side, y: start.y + Math.sign(end.y - start.y || 1) * side };
    }
    const box = bounds(start, end);
    ctx.lineWidth = item.size;
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (item.kind === "rect") ctx.rect(box.x, box.y, box.width, box.height);
    else ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.font = `600 ${item.size}px "Segoe UI", sans-serif`;
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(2, item.size * .12);
    const [r, g, b] = item.color.slice(1).match(/../g).map(channel => Number.parseInt(channel, 16));
    ctx.strokeStyle = r * .299 + g * .587 + b * .114 > 170 ? "#2e1b3d" : "#fff";
    ctx.strokeText(item.value, item.start.x, item.start.y);
    ctx.fillText(item.value, item.start.x, item.start.y);
  }
  ctx.restore();
}

function redraw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, region.x, region.y, region.width, region.height, 0, 0, canvas.width, canvas.height);
  annotations.forEach(drawAnnotation);
  if (gesture) drawAnnotation(gesture);
}

function finishText(keep = true) {
  if (!textDraft) return;
  const draft = textDraft;
  textDraft = null;
  const value = textValue.value.trim();
  textValue.hidden = true;
  textValue.value = "";
  if (keep && value) addAnnotation({ ...draft, value });
  hint.textContent = copy.textHint;
  redraw();
}

function selectMode(next) {
  finishText();
  mode = next;
  gesture = null;
  ["arrow", "rect", "circle", "oval", "blur", "text"].forEach(id => get(id).setAttribute("aria-pressed", String(mode === id)));
  hint.textContent = copy[mode + "Hint"];
  redraw();
}

function useRegion(next) {
  region = { ...next };
  canvas.width = region.width;
  canvas.height = region.height;
  get("edit-tools").hidden = false;
  selectMode("arrow");
  get("arrow").focus();
}

function addAnnotation(item) {
  annotations.push(item);
  get("undo").disabled = false;
}

function imageSize(cssPixels) {
  return cssPixels * canvas.width / canvas.getBoundingClientRect().width;
}

canvas.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || !image) return;
  const start = point(event);
  if (mode === "text") {
    // Keep the browser's pointer focus change from overriding the input focus.
    event.preventDefault();
    finishText();
    const rect = canvas.getBoundingClientRect();
    const color = get("text-color").value;
    textDraft = { kind: "text", start, size: imageSize(22), color };
    textValue.style.left = `${start.x / canvas.width * 100}%`;
    textValue.style.top = `${start.y / canvas.height * 100}%`;
    textValue.style.setProperty("--entry-width", `${Math.max(40, rect.width * (1 - start.x / canvas.width))}px`);
    textValue.style.color = color;
    textValue.hidden = false;
    hint.textContent = copy.textEntry;
    textValue.focus();
    return;
  }
  canvas.setPointerCapture(event.pointerId);
  gesture = { kind: mode, pointer: event.pointerId, start, end: start };
  if (mode === "arrow") {
    gesture.color = get("arrow-color").value;
    gesture.size = imageSize(4);
  } else if (mode === "blur") {
    gesture.size = imageSize(12); // mosaic block size
  } else {
    gesture.color = get("shape-color").value;
    gesture.size = imageSize(3);
  }
  redraw();
});

canvas.addEventListener("pointermove", event => {
  if (gesture?.pointer !== event.pointerId) return;
  gesture.end = point(event);
  redraw();
});

canvas.addEventListener("pointerup", event => {
  if (gesture?.pointer !== event.pointerId) return;
  gesture.end = point(event);
  const minimum = gesture.kind === "blur" ? 4 : 2;
  const dx = Math.abs(gesture.end.x - gesture.start.x);
  const dy = Math.abs(gesture.end.y - gesture.start.y);
  if (gesture.kind === "blur" ? dx >= minimum && dy >= minimum : Math.hypot(dx, dy) >= minimum) {
    addAnnotation(gesture);
  }
  gesture = null;
  redraw();
});

canvas.addEventListener("lostpointercapture", event => {
  if (gesture?.pointer !== event.pointerId) return;
  gesture = null;
  redraw();
});

get("arrow").addEventListener("click", () => selectMode("arrow"));
get("text").addEventListener("click", () => selectMode("text"));
["rect", "circle", "oval", "blur"].forEach(id => get(id).addEventListener("click", () => selectMode(id)));
textValue.addEventListener("blur", () => finishText());
textValue.addEventListener("keydown", event => {
  if (event.isComposing || !["Enter", "Escape"].includes(event.key)) return;
  event.preventDefault();
  finishText(event.key === "Enter");
  get("text").focus();
});
function undo() {
  if (!annotations.length) return;
  annotations.pop();
  get("undo").disabled = !annotations.length;
  redraw();
}

get("undo").addEventListener("click", undo);
window.addEventListener("keydown", event => {
  if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "z") return;
  // Let the text field keep its native undo while typing.
  if (textDraft || event.isComposing || gesture) return;
  event.preventDefault();
  undo();
});
function report(message) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedback.hidden = false;
  feedbackTimer = setTimeout(() => { feedback.hidden = true; }, 2800);
}

function renderPng() {
  finishText();
  gesture = null;
  redraw();
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error()), "image/png");
  });
}

get("copy-image").addEventListener("click", async () => {
  try {
    if (typeof ClipboardItem !== "function" || !navigator.clipboard?.write) throw new Error();
    await navigator.clipboard.write([new ClipboardItem({ "image/png": renderPng() })]);
    report(copy.copied);
  } catch {
    report(copy.copyError);
  }
});

get("save").addEventListener("click", async () => {
  try {
    const blob = await renderPng();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dev-workbench-screenshot.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    report(copy.saveError);
  }
});

async function initialize(dataUrl, language) {
  const lang = language === "en" ? "en" : "vi";
  copy = messages[lang];
  document.documentElement.lang = lang;
  document.title = `${copy.title} · Dev Workbench`;
  document.querySelectorAll("[data-label]").forEach(node => {
    const label = copy[node.dataset.label];
    node.title = label;
    node.setAttribute("aria-label", label);
  });
  hint.textContent = copy.loading;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    image = await createImageBitmap(blob);
    get("stage").hidden = false;
    useRegion({ x: 0, y: 0, width: image.width, height: image.height });
  } catch {
    report(copy.loadError);
  }
}

function closeEditor() {
  if (parentOrigin) window.parent.postMessage({ type: "dev-workbench-screenshot-close" }, parentOrigin);
}

get("close-editor").addEventListener("click", closeEditor);
window.addEventListener("keydown", event => {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  if (textDraft) finishText(false);
  else closeEditor();
});

window.addEventListener("message", function receive(event) {
  if (event.source !== window.parent || event.data?.type !== "dev-workbench-screenshot-image") return;
  const { image, language } = event.data;
  if (typeof image !== "string" || !image.startsWith("data:image/png;base64,")) return;
  window.removeEventListener("message", receive);
  parentOrigin = event.origin;
  initialize(image, language);
});
if (window.parent !== window) window.parent.postMessage({ type: "dev-workbench-screenshot-ready" }, "*");
else report(copy.loadError);
