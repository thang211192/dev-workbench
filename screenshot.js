const messages = {
  vi: {
    title: "Chụp màn hình",
    preview: "Xem ảnh", previewFit: "Vừa chiều rộng", previewActual: "Kích thước thật (100%)",
    previewOut: "Thu nhỏ", previewIn: "Phóng to", previewLevel: "Mức thu phóng",
    previewClose: "Đóng chế độ xem ảnh", previewImage: "Ảnh chụp màn hình", previewError: "Không mở được chế độ xem ảnh.",
    select: "Chọn và chỉnh sửa", selectHint: "Bấm vào một chú thích để chọn. Kéo để di chuyển, kéo ô vuông để đổi kích thước, nhấn Delete để xóa. Bấm đúp vào chữ để sửa.",
    share: "Chia sẻ: ghi chú kỹ thuật, mã nhúng, ghép ảnh",
    shareNotes: "Ghi chú", notesFormat: "Định dạng ghi chú", notes0: "Markdown (GitHub, GitLab)", notes1: "Jira", notes2: "Văn bản",
    copyNotes: "Sao chép ghi chú kỹ thuật để dán vào issue",
    notesCopied: "Đã sao chép ghi chú. Dán ảnh riêng bằng Ctrl+V.", notesError: "Không sao chép được ghi chú.",
    notesTitle: "Mô tả lỗi", notesSteps: "Các bước tái hiện", notesExpected: "Kết quả mong đợi", notesActual: "Kết quả thực tế",
    notesEnv: "Môi trường", notesShot: "Ảnh chụp màn hình", notesPaste: "(dán ảnh bằng Ctrl+V)",
    envUrl: "URL", envTime: "Thời gian", envBrowser: "Trình duyệt", envViewport: "Cửa sổ", envLanguage: "Ngôn ngữ",
    shareEmbed: "Mã nhúng", embedFormat: "Định dạng mã nhúng", embed0: "Data URL", embed1: "Markdown", embed2: "HTML",
    copyEmbed: "Sao chép mã nhúng Base64",
    embedCopied: kb => `Đã sao chép mã nhúng (${kb} KB).`,
    embedBig: kb => `Mã nhúng dài ${kb} KB, khá lớn: một số trang hoặc email có thể từ chối. Thử JPEG hoặc WebP với chất lượng thấp hơn.`,
    embedError: "Không tạo được mã nhúng.",
    combine: "Ghép ảnh", combineTip: "Ghép với một ảnh chụp trước để so sánh trước/sau", combineTitle: "Chọn ảnh để ghép",
    combineLayout: "Cách ghép", combine0: "Cạnh nhau", combine1: "Trên – dưới", combineLabels: "Gắn nhãn Trước / Sau", combineSwap: "Đảo thứ tự",
    combineBefore: "Trước", combineAfter: "Sau", combineEmpty: "Cần ít nhất một ảnh chụp khác trong lịch sử để ghép.",
    fxEnv: "Thông tin môi trường",
    redacted: n => `Đã tự che ${n} vùng nhạy cảm. Hoàn tác để bỏ, hoặc chọn từng vùng rồi xóa.`,
    magnifier: "Kính lúp", magnifierHint: "Kéo để tạo kính lúp phóng to 2× vùng ảnh bên dưới.",
    beautify: "Làm đẹp ảnh: nền, bóng, viền, khung trình duyệt",
    bgLabel: "Nền", bg0: "Không", bg1: "Tím hồng", bg2: "Xanh biển", bg3: "Cam đỏ", bg4: "Xám tối", bg5: "Sáng",
    padLabel: "Lề", pad0: "Nhỏ", pad1: "Vừa", pad2: "Lớn",
    fxShadow: "Bóng", fxRound: "Bo góc", fxBorder: "Viền", fxBrowser: "Khung trình duyệt",
    history: "Ảnh chụp gần đây", historyTitle: "Ảnh chụp gần đây", historyClose: "Đóng danh sách",
    historyKeep: "Lưu ảnh chụp gần đây trên máy này (tối đa 10)", historyClear: "Xóa tất cả", historyDelete: "Xóa ảnh này",
    historyEmpty: "Chưa có ảnh nào. Ảnh bạn chụp sẽ xuất hiện ở đây.", historyHint: "Chọn một ảnh để chỉnh sửa tiếp.",
    historyError: "Không lưu được ảnh vào lịch sử (hết dung lượng?).",
    crop: "Cắt ảnh", cropHint: "Kéo để chọn vùng giữ lại, rồi nhấn Enter hoặc nút Áp dụng.", cropApply: "Áp dụng cắt",
    arrow: "Mũi tên", text: "Văn bản", color: "Màu chú thích",
    line: "Đường thẳng", lineHint: "Kéo từ điểm đầu đến điểm cuối của đường thẳng.",
    pen: "Bút vẽ", penHint: "Giữ chuột và kéo để vẽ tự do.",
    size: "Độ dày nét và cỡ chữ", size0: "Nhỏ", size1: "Vừa", size2: "Lớn", size3: "Rất lớn",
    frameFill: "Tô nền khung", frameRound: "Bo góc (hình chữ nhật)", frameDash: "Nét đứt",
    textStyle: "Kiểu chữ", textStyle0: "Viền", textStyle1: "Nền đặc", textStyle2: "Bóng",
    format: "Định dạng khi tải", quality: "Chất lượng ảnh",
    undo: "Hoàn tác", redo: "Làm lại", delete: "Xóa chú thích",
    save: "Tải ảnh", copyImage: "Sao chép ảnh (PNG)", close: "Đóng",
    loading: "Đang mở ảnh chụp…",
    rect: "Hình chữ nhật", circle: "Hình tròn", oval: "Hình ôvan",
    rectHint: "Kéo chéo để vẽ khung chữ nhật.", circleHint: "Kéo để vẽ khung hình tròn.", ovalHint: "Kéo chéo để vẽ khung ôvan.",
    highlight: "Bút dạ quang", highlightHint: "Kéo qua chữ cần nhấn mạnh để tô nền vàng trong suốt.",
    step: "Đánh số bước", stepHint: "Bấm để đặt số bước; số tự tăng dần (1, 2, 3…).",
    blur: "Làm mờ", blurHint: "Kéo qua nội dung nhạy cảm (email, token, số điện thoại) để làm mờ.",
    arrowHint: "Kéo từ đuôi đến đầu mũi tên.", textHint: "Bấm vị trí muốn đặt chữ. Bấm vào chữ đã đặt để sửa.",
    textEntry: "Nhập chữ tại đây. Nhấn Enter để lưu hoặc Esc để hủy.",
    copied: "Đã sao chép ảnh",
    copyError: "Không sao chép được ảnh. Bạn có thể tải ảnh.",
    loadError: "Không mở được ảnh. Hãy chụp lại từ tab nguồn.",
    saveError: "Không tạo được ảnh. Hãy thử lại.",
    scaled: "Ảnh đã được thu nhỏ để giữ toàn bộ chiều dài trang."
  },
  en: {
    title: "Screenshot",
    preview: "View image", previewFit: "Fit width", previewActual: "Actual size (100%)",
    previewOut: "Zoom out", previewIn: "Zoom in", previewLevel: "Zoom level",
    previewClose: "Close image preview", previewImage: "Screenshot", previewError: "Could not open the image preview.",
    select: "Select and edit", selectHint: "Click an annotation to select it. Drag to move, drag a square handle to resize, press Delete to remove. Double-click text to edit it.",
    share: "Share: technical notes, embed code, combine images",
    shareNotes: "Notes", notesFormat: "Notes format", notes0: "Markdown (GitHub, GitLab)", notes1: "Jira", notes2: "Plain text",
    copyNotes: "Copy technical notes to paste into an issue",
    notesCopied: "Notes copied. Paste the image separately with Ctrl+V.", notesError: "Could not copy the notes.",
    notesTitle: "Description", notesSteps: "Steps to reproduce", notesExpected: "Expected result", notesActual: "Actual result",
    notesEnv: "Environment", notesShot: "Screenshot", notesPaste: "(paste the image with Ctrl+V)",
    envUrl: "URL", envTime: "Time", envBrowser: "Browser", envViewport: "Window", envLanguage: "Language",
    shareEmbed: "Embed", embedFormat: "Embed code format", embed0: "Data URL", embed1: "Markdown", embed2: "HTML",
    copyEmbed: "Copy Base64 embed code",
    embedCopied: kb => `Embed code copied (${kb} KB).`,
    embedBig: kb => `The embed code is ${kb} KB, which is large: some sites or emails may reject it. Try JPEG or WebP at a lower quality.`,
    embedError: "Could not create the embed code.",
    combine: "Combine", combineTip: "Combine with an earlier capture for a before/after comparison", combineTitle: "Choose an image to combine",
    combineLayout: "Layout", combine0: "Side by side", combine1: "Top and bottom", combineLabels: "Label Before / After", combineSwap: "Swap order",
    combineBefore: "Before", combineAfter: "After", combineEmpty: "You need at least one other capture in the history to combine.",
    fxEnv: "Environment details",
    redacted: n => `${n} sensitive area${n === 1 ? "" : "s"} blurred automatically. Undo to remove them, or select one and delete it.`,
    magnifier: "Magnifier", magnifierHint: "Drag to add a magnifier that zooms the image underneath 2×.",
    beautify: "Beautify: background, shadow, border, browser frame",
    bgLabel: "Background", bg0: "None", bg1: "Purple pink", bg2: "Ocean", bg3: "Sunset", bg4: "Dark slate", bg5: "Light",
    padLabel: "Margin", pad0: "Small", pad1: "Medium", pad2: "Large",
    fxShadow: "Shadow", fxRound: "Rounded", fxBorder: "Border", fxBrowser: "Browser frame",
    history: "Recent captures", historyTitle: "Recent captures", historyClose: "Close list",
    historyKeep: "Keep recent captures on this device (up to 10)", historyClear: "Clear all", historyDelete: "Delete this capture",
    historyEmpty: "No captures yet. Screenshots you take will appear here.", historyHint: "Choose a capture to keep editing.",
    historyError: "Could not save the capture to history (out of space?).",
    crop: "Crop image", cropHint: "Drag to choose the area to keep, then press Enter or Apply.", cropApply: "Apply crop",
    arrow: "Arrow", text: "Text", color: "Annotation color",
    line: "Line", lineHint: "Drag from the start to the end of the line.",
    pen: "Pen", penHint: "Press and drag to draw freehand.",
    size: "Stroke width and text size", size0: "Small", size1: "Medium", size2: "Large", size3: "X-large",
    frameFill: "Fill the shape", frameRound: "Rounded corners (rectangle)", frameDash: "Dashed line",
    textStyle: "Text style", textStyle0: "Outline", textStyle1: "Solid background", textStyle2: "Shadow",
    format: "Download format", quality: "Image quality",
    undo: "Undo", redo: "Redo", delete: "Delete annotation",
    save: "Download image", copyImage: "Copy image (PNG)", close: "Close",
    loading: "Opening screenshot…",
    rect: "Rectangle", circle: "Circle", oval: "Oval",
    rectHint: "Drag diagonally to draw a rectangle.", circleHint: "Drag to draw a circle.", ovalHint: "Drag diagonally to draw an oval.",
    highlight: "Highlighter", highlightHint: "Drag over the text to emphasize with a translucent yellow highlight.",
    step: "Number steps", stepHint: "Click to place a step number; it increases automatically (1, 2, 3…).",
    blur: "Blur", blurHint: "Drag over sensitive content (emails, tokens, phone numbers) to blur it.",
    arrowHint: "Drag from the tail to the tip of the arrow.", textHint: "Click where you want to place the text. Click placed text to edit it.",
    textEntry: "Type here. Press Enter to apply or Esc to cancel.",
    copied: "Image copied",
    copyError: "Could not copy the image. You can download it.",
    loadError: "Could not open the image. Capture it again from the source tab.",
    saveError: "Could not create the image. Try again.",
    scaled: "The image was scaled down to include the full length of the page."
  }
};

// Size presets multiply each tool's base size (CSS pixels on the displayed image).
const SCALES = [.65, 1, 1.6, 2.5];
const BASE_SIZE = { arrow: 4, line: 3, pen: 3, rect: 3, circle: 3, oval: 3, magnifier: 3, step: 14, text: 22 };
const MODES = ["select", "crop", "arrow", "line", "pen", "rect", "circle", "oval", "magnifier", "step", "highlight", "blur", "text"];
const SHORTCUTS = { v: "select", x: "crop", a: "arrow", l: "line", p: "pen", r: "rect", c: "circle", o: "oval", m: "magnifier", n: "step", h: "highlight", b: "blur", t: "text" };
const EXTRA_KEYS = { "copy-image": "Enter", undo: "Ctrl+Z", redo: "Ctrl+Shift+Z", delete: "Delete", save: "Ctrl+S" };
const BOX_KINDS = ["rect", "circle", "oval", "magnifier", "highlight", "blur"];
const FRAME_KINDS = ["rect", "circle", "oval"];
const LINE_KINDS = ["arrow", "line"];
const HISTORY_LIMIT = 100;
const EXTENSIONS = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg" };
// Presentation options applied around the image when sharing (preview in CSS, export in compose()).
const BACKGROUNDS = [null, ["#7c3aed", "#ec4899"], ["#06b6d4", "#3b82f6"], ["#f59e0b", "#ef4444"], ["#111827", "#475569"], ["#f8fafc", "#cbd5e1"]];
const PADS = [24, 48, 80]; // CSS pixels around the image
const BAR_HEIGHT = 36; // CSS pixels of the browser frame's address bar
const ENV_HEIGHT = 28; // CSS pixels of the environment details strip
const RECENT_LIMIT = 10;

let copy = messages.vi;
let parentOrigin;

const get = id => document.getElementById(id);
const canvas = get("image");
const ctx = canvas.getContext("2d");
const preview = get("preview");
const previewImage = get("preview-image");
const previewScroll = get("preview-scroll");
const hint = get("hint");
const textValue = get("text-value");
const feedback = get("feedback");
const annotations = [];
// Each entry is the crop area plus the full list of annotations after one change,
// so Undo/Redo just swap snapshots.
const history = [];
let cursor = 0;
let image;
let region;
let gesture; // annotation (or crop box) being drawn
let drag; // selected annotation being moved or resized
let selected = -1;
let cropBox;
let textDraft;
let feedbackTimer;
let mode = "arrow";
const frameFlags = { fill: false, rounded: false, dashed: false };
let saveFormat = { type: "image/png", quality: .92 };
const look = { on: false, bg: 1, pad: 1, shadow: true, round: true, border: false, browser: false, env: false };
let shareOpen = false;
let env = null; // browser and page details sent with the capture
let historyMode = "open"; // what a click on a recent capture does: "open" it or "combine" with it
let lastExport = { width: 0, height: 0 };
let pageUrl = ""; // address of the captured page, for the browser frame and file names
let currentId = null; // entry of the recent captures list that edits are saved to
let persistTimer;
let historyOn = true;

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

function squareEnd(start, end) {
  const side = Math.max(Math.abs(end.x - start.x), Math.abs(end.y - start.y));
  return { x: start.x + Math.sign(end.x - start.x || 1) * side, y: start.y + Math.sign(end.y - start.y || 1) * side };
}

const hasColor = kind => kind !== "highlight" && kind !== "blur";
const hasDash = kind => FRAME_KINDS.includes(kind) || kind === "line";
const textFont = item => `600 ${item.size}px "Segoe UI", sans-serif`;
const currentScale = () => SCALES[Number(get("size").value)] ?? 1;

function contrastInk(color) {
  const [r, g, b] = color.slice(1).match(/../g).map(channel => Number.parseInt(channel, 16));
  return r * .299 + g * .587 + b * .114 > 170 ? "#2e1b3d" : "#fff";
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
  if (item.kind === "highlight") {
    const box = bounds(item.start, item.end);
    ctx.save();
    ctx.globalAlpha = .4;
    ctx.fillStyle = "#ffe600";
    ctx.fillRect(box.x, box.y, box.width, box.height);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.fillStyle = item.color;
  ctx.strokeStyle = item.color;
  if (item.kind === "step") {
    const radius = item.size;
    const label = String(item.number);
    ctx.beginPath();
    ctx.arc(item.start.x, item.start.y, radius, 0, Math.PI * 2);
    ctx.lineWidth = Math.max(2, radius * .16);
    ctx.strokeStyle = "#fff";
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = contrastInk(item.color);
    ctx.font = `700 ${radius * (label.length > 2 ? .8 : label.length > 1 ? 1.05 : 1.25)}px "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, item.start.x, item.start.y + radius * .06);
  } else if (item.kind === "arrow") {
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
  } else if (item.kind === "line") {
    ctx.lineCap = item.dashed ? "butt" : "round";
    ctx.lineWidth = item.size;
    if (item.dashed) ctx.setLineDash([item.size * 3, item.size * 2]);
    ctx.beginPath();
    ctx.moveTo(item.start.x, item.start.y);
    ctx.lineTo(item.end.x, item.end.y);
    ctx.stroke();
  } else if (item.kind === "pen") {
    const points = item.points;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = item.size;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    if (points.length === 1) ctx.lineTo(points[0].x, points[0].y);
    for (let index = 1; index < points.length - 1; index++) {
      const mid = { x: (points[index].x + points[index + 1].x) / 2, y: (points[index].y + points[index + 1].y) / 2 };
      ctx.quadraticCurveTo(points[index].x, points[index].y, mid.x, mid.y);
    }
    if (points.length > 1) ctx.lineTo(points.at(-1).x, points.at(-1).y);
    ctx.stroke();
  } else if (item.kind === "magnifier") {
    const box = itemBox(item);
    const r = box.width / 2;
    const cx = box.x + r;
    const cy = box.y + r;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(r, .5), 0, Math.PI * 2);
    ctx.shadowColor = "rgba(0, 0, 0, .45)";
    ctx.shadowBlur = item.size * 3;
    ctx.shadowOffsetY = item.size;
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.save();
    ctx.clip();
    // Zooms the original image (2x), not the other annotations, like the blur tool.
    ctx.drawImage(image, region.x + cx - r / 2, region.y + cy - r / 2, r, r, box.x, box.y, r * 2, r * 2);
    ctx.restore();
    ctx.lineWidth = item.size * 1.5;
    ctx.stroke();
  } else if (FRAME_KINDS.includes(item.kind)) {
    const box = itemBox(item);
    ctx.lineWidth = item.size;
    ctx.lineJoin = "round";
    if (item.dashed) ctx.setLineDash([item.size * 3, item.size * 2]);
    ctx.beginPath();
    if (item.kind === "rect") {
      if (item.rounded) ctx.roundRect(box.x, box.y, box.width, box.height, Math.min(item.size * 5, box.width / 2, box.height / 2));
      else ctx.rect(box.x, box.y, box.width, box.height);
    } else {
      ctx.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2, 0, 0, Math.PI * 2);
    }
    if (item.fill) {
      ctx.globalAlpha = .25;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.stroke();
  } else {
    ctx.font = textFont(item);
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    const style = item.style ?? "outline";
    if (style === "solid") {
      // The background is the color that reads best against the text color.
      const pad = item.size * .3;
      ctx.fillStyle = contrastInk(item.color);
      ctx.beginPath();
      ctx.roundRect(item.start.x - pad, item.start.y - pad * .4, ctx.measureText(item.value).width + pad * 2, item.size * 1.2 + pad * .8, pad);
      ctx.fill();
      ctx.fillStyle = item.color;
      ctx.fillText(item.value, item.start.x, item.start.y);
    } else if (style === "shadow") {
      ctx.shadowColor = "rgba(0, 0, 0, .7)";
      ctx.shadowBlur = item.size * .25;
      ctx.shadowOffsetX = ctx.shadowOffsetY = item.size * .06;
      ctx.fillText(item.value, item.start.x, item.start.y);
    } else {
      ctx.lineWidth = Math.max(2, item.size * .12);
      ctx.strokeStyle = contrastInk(item.color);
      ctx.strokeText(item.value, item.start.x, item.start.y);
      ctx.fillText(item.value, item.start.x, item.start.y);
    }
  }
  ctx.restore();
}

// Bounding box of an annotation in image pixels.
function itemBox(item) {
  if (item.kind === "pen") {
    const xs = item.points.map(p => p.x);
    const ys = item.points.map(p => p.y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
  }
  if (item.kind === "step") return { x: item.start.x - item.size, y: item.start.y - item.size, width: item.size * 2, height: item.size * 2 };
  if (item.kind === "text") {
    ctx.save();
    ctx.font = textFont(item);
    const width = ctx.measureText(item.value).width;
    ctx.restore();
    return { x: item.start.x, y: item.start.y, width, height: item.size * 1.2 };
  }
  return bounds(item.start, item.kind === "circle" || item.kind === "magnifier" ? squareEnd(item.start, item.end) : item.end);
}

const inflate = (box, amount) => ({ x: box.x - amount, y: box.y - amount, width: box.width + amount * 2, height: box.height + amount * 2 });
const inside = (box, p) => box.width >= 0 && box.height >= 0 && p.x >= box.x && p.x <= box.x + box.width && p.y >= box.y && p.y <= box.y + box.height;

function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared)) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function hitItem(item, p, tolerance) {
  const reach = Math.max(tolerance, (item.size ?? 0) / 2);
  switch (item.kind) {
    case "arrow":
    case "line":
      return distanceToSegment(p, item.start, item.end) <= reach;
    case "pen":
      return item.points.length === 1
        ? Math.hypot(p.x - item.points[0].x, p.y - item.points[0].y) <= reach
        : item.points.some((q, index) => index && distanceToSegment(p, item.points[index - 1], q) <= reach);
    case "rect": {
      const box = itemBox(item);
      // A hollow frame is picked by its outline; a filled one by its whole area.
      return inside(inflate(box, reach), p) && (item.fill || !inside(inflate(box, -reach), p));
    }
    case "circle":
    case "oval": {
      const box = itemBox(item);
      const rx = Math.max(1, box.width / 2);
      const ry = Math.max(1, box.height / 2);
      const d = Math.hypot((p.x - box.x - rx) / rx, (p.y - box.y - ry) / ry);
      const distance = (d - 1) * Math.min(rx, ry);
      return item.fill ? distance <= reach : Math.abs(distance) <= reach;
    }
    case "step":
      return Math.hypot(p.x - item.start.x, p.y - item.start.y) <= item.size + tolerance;
    case "magnifier": {
      const box = itemBox(item);
      return Math.hypot(p.x - box.x - box.width / 2, p.y - box.y - box.height / 2) <= box.width / 2 + tolerance;
    }
    default:
      return inside(inflate(itemBox(item), tolerance / 2), p);
  }
}

function corners(box) {
  return [
    { x: box.x, y: box.y }, { x: box.x + box.width, y: box.y },
    { x: box.x + box.width, y: box.y + box.height }, { x: box.x, y: box.y + box.height }
  ];
}

// Resize handles: both ends of a line or arrow, the four corners of boxes and freehand strokes.
function handlesFor(item) {
  if (LINE_KINDS.includes(item.kind)) return [item.start, item.end];
  if (BOX_KINDS.includes(item.kind) || item.kind === "pen") return corners(itemBox(item));
  return [];
}

function resized(origin, index, p) {
  const next = structuredClone(origin);
  if (LINE_KINDS.includes(origin.kind)) {
    next[index === 0 ? "start" : "end"] = p;
  } else if (origin.kind === "pen") {
    const all = corners(itemBox(origin));
    const anchor = all[(index + 2) % 4];
    const corner = all[index];
    const sx = Math.abs(corner.x - anchor.x) < 1 ? 1 : (p.x - anchor.x) / (corner.x - anchor.x);
    const sy = Math.abs(corner.y - anchor.y) < 1 ? 1 : (p.y - anchor.y) / (corner.y - anchor.y);
    next.points = origin.points.map(q => ({ x: anchor.x + (q.x - anchor.x) * sx, y: anchor.y + (q.y - anchor.y) * sy }));
  } else {
    next.start = corners(itemBox(origin))[(index + 2) % 4];
    next.end = p;
  }
  return next;
}

function moved(origin, dx, dy) {
  const next = structuredClone(origin);
  for (const p of [next.start, next.end, ...(next.points ?? [])]) {
    if (!p) continue;
    p.x += dx;
    p.y += dy;
  }
  return next;
}

function drawSelection(item) {
  const unit = imageSize(1);
  ctx.save();
  ctx.strokeStyle = "#2563eb";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = Math.max(1, unit * 1.5);
  if (!LINE_KINDS.includes(item.kind)) {
    const box = inflate(itemBox(item), unit * 4);
    ctx.setLineDash([unit * 5, unit * 3]);
    ctx.strokeRect(box.x, box.y, box.width, box.height);
    ctx.setLineDash([]);
  }
  const half = unit * 4;
  for (const h of handlesFor(item)) {
    ctx.fillRect(h.x - half, h.y - half, half * 2, half * 2);
    ctx.strokeRect(h.x - half, h.y - half, half * 2, half * 2);
  }
  ctx.restore();
}

// Dims everything outside the crop box and shows its size in pixels.
function drawCrop(box) {
  const unit = imageSize(1);
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, .5)";
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, canvas.height);
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.fill("evenodd");
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = Math.max(1, unit);
  ctx.setLineDash([unit * 5, unit * 3]);
  ctx.strokeRect(box.x, box.y, box.width, box.height);
  ctx.setLineDash([]);
  ctx.font = `600 ${unit * 12}px "Segoe UI", sans-serif`;
  ctx.textBaseline = "top";
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "rgba(0, 0, 0, .8)";
  ctx.shadowBlur = unit * 3;
  ctx.fillText(`${box.width}×${box.height}`, box.x + unit * 6, box.y + unit * 6);
  ctx.restore();
}

// ui=false renders the clean image for export (no selection outline, handles or crop overlay).
function redraw(ui = true) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, region.x, region.y, region.width, region.height, 0, 0, canvas.width, canvas.height);
  let step = 0;
  annotations.forEach((item, index) => {
    if (item.kind === "step") item.number = ++step; // numbers follow what still exists
    if (index !== textDraft?.index) drawAnnotation(item); // the text being edited is shown by its input
  });
  if (gesture && gesture.kind !== "crop") drawAnnotation(gesture);
  if (!ui) return;
  if (annotations[selected] && selected !== textDraft?.index) drawSelection(annotations[selected]);
  const crop = gesture?.kind === "crop" ? bounds(gesture.start, gesture.end) : cropBox;
  if (crop) drawCrop(crop);
}

function syncControls() {
  get("undo").disabled = cursor === 0;
  get("redo").disabled = cursor === history.length - 1;
  get("delete").disabled = selected < 0;
  get("crop-apply").hidden = !cropBox;
}

function snapshot() {
  return structuredClone({ region, items: annotations });
}

function commit() {
  history.length = cursor + 1;
  history.push(snapshot());
  if (history.length > HISTORY_LIMIT + 1) history.shift();
  cursor = history.length - 1;
  syncControls();
  persistSoon();
}

function restore(index) {
  cursor = index;
  const state = structuredClone(history[index]);
  region = state.region;
  canvas.width = region.width;
  canvas.height = region.height;
  annotations.splice(0, annotations.length, ...state.items);
  selected = -1;
  cropBox = null;
  syncControls();
  redraw();
  persistSoon();
}

function undo() {
  if (cursor > 0) restore(cursor - 1);
}

function redo() {
  if (cursor < history.length - 1) restore(cursor + 1);
}

function addAnnotation(item) {
  annotations.push(item);
  commit();
}

function removeSelected() {
  if (selected < 0) return;
  annotations.splice(selected, 1);
  selected = -1;
  commit();
  redraw();
}

// Keeps the part of the original image inside the crop box; annotations move with it.
function applyCrop() {
  finishText();
  if (!cropBox || cropBox.width < 4 || cropBox.height < 4) return;
  const box = cropBox;
  region = { x: region.x + box.x, y: region.y + box.y, width: box.width, height: box.height };
  annotations.forEach((item, index) => { annotations[index] = moved(item, -box.x, -box.y); });
  canvas.width = region.width;
  canvas.height = region.height;
  cropBox = null;
  selected = -1;
  commit();
  selectMode("arrow");
}

function openTextEntry({ start, size, scale, color, value = "" }) {
  const rect = canvas.getBoundingClientRect();
  textValue.style.left = `${start.x / canvas.width * 100}%`;
  textValue.style.top = `${start.y / canvas.height * 100}%`;
  textValue.style.fontSize = `${size * rect.width / canvas.width}px`;
  textValue.style.setProperty("--entry-width", `${Math.max(40, rect.width * (1 - start.x / canvas.width))}px`);
  textValue.style.color = color;
  textValue.value = value;
  textValue.hidden = false;
  hint.textContent = copy.textEntry;
  textValue.focus();
  textValue.select();
}

function editText(index) {
  finishText();
  const item = annotations[index];
  if (item?.kind !== "text") return;
  selected = -1;
  textDraft = { index };
  syncControls();
  redraw();
  openTextEntry(item);
}

function finishText(keep = true) {
  if (!textDraft) return;
  const draft = textDraft;
  textDraft = null;
  const value = textValue.value.trim();
  textValue.hidden = true;
  textValue.value = "";
  if (keep) {
    if (draft.index === undefined) {
      if (value) addAnnotation({ ...draft, value });
    } else if (!value) {
      annotations.splice(draft.index, 1);
      selected = -1;
      commit();
    } else if (value !== annotations[draft.index].value) {
      annotations[draft.index] = { ...annotations[draft.index], value };
      commit();
    }
  }
  hint.textContent = copy[mode + "Hint"];
  redraw();
}

function selectMode(next) {
  finishText();
  mode = next;
  gesture = null;
  drag = null;
  selected = -1;
  cropBox = null;
  canvas.style.cursor = mode === "select" ? "default" : "";
  MODES.forEach(id => get(id).setAttribute("aria-pressed", String(mode === id)));
  hint.textContent = copy[mode + "Hint"];
  syncControls();
  redraw();
}

// Shows `image` cropped to `next`, with any saved annotations, as a fresh editing session.
function showImage(next, items = []) {
  finishText(false);
  region = { ...next };
  canvas.width = region.width;
  canvas.height = region.height;
  annotations.splice(0, annotations.length, ...items);
  history.length = 0;
  history.push(snapshot());
  cursor = 0;
  get("stage").hidden = false;
  get("open-preview").hidden = false;
  get("edit-tools").hidden = false;
  selectMode("arrow");
  applyLook();
  get("arrow").focus();
}

function imageSize(cssPixels) {
  return cssPixels * canvas.width / canvas.getBoundingClientRect().width;
}

// Shows the selected annotation's color, size and style in the shared controls.
function syncFromSelected() {
  const item = annotations[selected];
  if (!item) return;
  if (hasColor(item.kind) && /^#[0-9a-f]{6}$/i.test(item.color)) get("color").value = item.color;
  if (item.scale) {
    let best = 0;
    SCALES.forEach((scale, index) => { if (Math.abs(scale - item.scale) < Math.abs(SCALES[best] - item.scale)) best = index; });
    get("size").value = String(best);
  }
  if (item.kind === "text") get("text-style").value = item.style ?? "outline";
  if (hasDash(item.kind)) setFrameFlag("dashed", Boolean(item.dashed));
  if (FRAME_KINDS.includes(item.kind)) {
    setFrameFlag("fill", Boolean(item.fill));
    setFrameFlag("rounded", Boolean(item.rounded));
  }
}

const FLAG_BUTTONS = { fill: "frame-fill", rounded: "frame-round", dashed: "frame-dash" };
function setFrameFlag(flag, value) {
  frameFlags[flag] = value;
  get(FLAG_BUTTONS[flag]).setAttribute("aria-pressed", String(value));
}

function hoverCursor(p) {
  const item = annotations[selected];
  const reach = imageSize(8);
  if (item && handlesFor(item).some(h => Math.abs(h.x - p.x) <= reach && Math.abs(h.y - p.y) <= reach)) canvas.style.cursor = "pointer";
  else canvas.style.cursor = annotations.some(candidate => hitItem(candidate, p, imageSize(6))) ? "move" : "default";
}

function topHit(p) {
  for (let index = annotations.length - 1; index >= 0; index--) {
    if (hitItem(annotations[index], p, imageSize(6))) return index;
  }
  return -1;
}

function startSelect(event, start) {
  const item = annotations[selected];
  const reach = imageSize(8);
  const handle = item ? handlesFor(item).findIndex(h => Math.abs(h.x - start.x) <= reach && Math.abs(h.y - start.y) <= reach) : -1;
  if (handle < 0) {
    selected = topHit(start);
    syncFromSelected();
  }
  syncControls();
  if (selected >= 0) {
    canvas.setPointerCapture(event.pointerId);
    drag = {
      pointer: event.pointerId, index: selected, handle, from: start,
      origin: structuredClone(annotations[selected]), changed: false
    };
  }
  redraw();
}

function updateDrag(p) {
  const dx = p.x - drag.from.x;
  const dy = p.y - drag.from.y;
  if (drag.handle < 0) annotations[drag.index] = moved(drag.origin, dx, dy);
  else annotations[drag.index] = resized(drag.origin, drag.handle, p);
  drag.changed ||= dx !== 0 || dy !== 0;
  redraw();
}

canvas.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || !image) return;
  const start = point(event);
  if (mode === "select") {
    startSelect(event, start);
    return;
  }
  selected = -1;
  cropBox = null;
  syncControls();
  if (mode === "crop") {
    canvas.setPointerCapture(event.pointerId);
    gesture = { kind: "crop", pointer: event.pointerId, start, end: start };
    redraw();
    return;
  }
  if (mode === "text") {
    // Keep the browser's pointer focus change from overriding the input focus.
    event.preventDefault();
    finishText();
    const existing = topHit(start);
    if (existing >= 0 && annotations[existing].kind === "text") {
      editText(existing);
      return;
    }
    const scale = currentScale();
    textDraft = {
      kind: "text", start, size: imageSize(BASE_SIZE.text * scale), scale,
      color: get("color").value, style: get("text-style").value
    };
    redraw();
    openTextEntry(textDraft);
    return;
  }
  if (mode === "step") {
    const scale = currentScale();
    addAnnotation({ kind: "step", start, color: get("color").value, scale, size: imageSize(BASE_SIZE.step * scale) });
    redraw();
    return;
  }
  canvas.setPointerCapture(event.pointerId);
  gesture = { kind: mode, pointer: event.pointerId, start, end: start };
  if (mode === "pen") gesture.points = [start];
  if (hasColor(mode)) {
    const scale = currentScale();
    gesture.color = get("color").value;
    gesture.scale = scale;
    gesture.size = imageSize(BASE_SIZE[mode] * scale);
    if (hasDash(mode) && frameFlags.dashed) gesture.dashed = true;
    if (FRAME_KINDS.includes(mode)) {
      if (frameFlags.fill) gesture.fill = true;
      if (frameFlags.rounded) gesture.rounded = true;
    }
  } else if (mode === "blur") {
    gesture.size = imageSize(12); // mosaic block size
  }
  redraw();
});

canvas.addEventListener("pointermove", event => {
  if (drag?.pointer === event.pointerId) {
    updateDrag(point(event));
    return;
  }
  if (gesture?.pointer === event.pointerId) {
    gesture.end = point(event);
    if (gesture.kind === "pen") {
      const last = gesture.points.at(-1);
      if (Math.hypot(gesture.end.x - last.x, gesture.end.y - last.y) >= imageSize(1.5)) gesture.points.push(gesture.end);
    }
    redraw();
    return;
  }
  if (mode === "select" && image && !drag) hoverCursor(point(event));
});

canvas.addEventListener("pointerup", event => {
  if (drag?.pointer === event.pointerId) {
    updateDrag(point(event));
    if (drag.changed) commit();
    drag = null;
    redraw();
    return;
  }
  if (gesture?.pointer !== event.pointerId) return;
  gesture.end = point(event);
  if (gesture.kind === "crop") {
    const box = bounds(gesture.start, gesture.end);
    cropBox = box.width >= 4 && box.height >= 4 ? box : null;
    gesture = null;
    syncControls();
    redraw();
    return;
  }
  const dx = Math.abs(gesture.end.x - gesture.start.x);
  const dy = Math.abs(gesture.end.y - gesture.start.y);
  const area = ["blur", "highlight", "magnifier"].includes(gesture.kind);
  if (gesture.kind === "pen") {
    const last = gesture.points.at(-1);
    if (last.x !== gesture.end.x || last.y !== gesture.end.y) gesture.points.push(gesture.end);
  }
  if (area ? dx >= 4 && dy >= 4 : Math.hypot(dx, dy) >= 2 || (gesture.kind === "pen" && gesture.points.length > 1)) {
    const { pointer, ...item } = gesture;
    addAnnotation(item);
  }
  gesture = null;
  redraw();
});

canvas.addEventListener("lostpointercapture", event => {
  if (drag?.pointer === event.pointerId) {
    annotations[drag.index] = drag.origin;
    drag = null;
    redraw();
    return;
  }
  if (gesture?.pointer !== event.pointerId) return;
  gesture = null;
  redraw();
});

canvas.addEventListener("dblclick", event => {
  if (mode !== "select" || !image) return;
  const index = topHit(point(event));
  if (index >= 0 && annotations[index].kind === "text") editText(index);
});

MODES.forEach(id => get(id).addEventListener("click", event => {
  selectMode(id);
  // After a mouse click, hand the keyboard back to the page so shortcuts such as Enter keep working.
  if (event.detail) event.currentTarget.blur();
}));
get("crop-apply").addEventListener("click", applyCrop);
textValue.addEventListener("blur", () => finishText());
textValue.addEventListener("keydown", event => {
  if (event.isComposing || !["Enter", "Escape"].includes(event.key)) return;
  event.preventDefault();
  finishText(event.key === "Enter");
  textValue.blur();
});

// Color, size and style controls also restyle the selected annotation; each is one history step.
function restyleSelected(apply, kinds) {
  const item = annotations[selected];
  if (!item || (kinds && !kinds(item.kind))) return false;
  apply(item);
  return true;
}
get("color").addEventListener("input", () => {
  if (restyleSelected(item => { item.color = get("color").value; }, hasColor)) redraw();
});
get("color").addEventListener("change", () => {
  const item = annotations[selected];
  if (item && hasColor(item.kind)) commit();
});
get("size").addEventListener("change", () => {
  const scale = currentScale();
  if (restyleSelected(item => {
    item.size = item.size / item.scale * scale;
    item.scale = scale;
  }, () => Boolean(annotations[selected]?.scale))) {
    commit();
    redraw();
  }
});
get("text-style").addEventListener("change", () => {
  if (restyleSelected(item => { item.style = get("text-style").value; }, kind => kind === "text")) {
    commit();
    redraw();
  }
});
for (const [flag, id] of Object.entries(FLAG_BUTTONS)) {
  get(id).addEventListener("click", event => {
    setFrameFlag(flag, !frameFlags[flag]);
    if (event.detail) event.currentTarget.blur();
    const allowed = flag === "dashed" ? hasDash : kind => FRAME_KINDS.includes(kind);
    if (restyleSelected(item => { item[flag] = frameFlags[flag]; }, allowed)) {
      commit();
      redraw();
    }
  });
}

get("undo").addEventListener("click", undo);
get("redo").addEventListener("click", redo);
get("delete").addEventListener("click", removeSelected);
window.addEventListener("keydown", event => {
  // Let the text field keep its native undo while typing.
  if (preview.open || !image || textDraft || event.isComposing || gesture || drag || event.altKey) return;
  const key = event.key.toLowerCase();
  const target = event.target.tagName;
  const field = target === "INPUT" || target === "SELECT" || target === "TEXTAREA";
  if (event.ctrlKey || event.metaKey) {
    if (key === "z" && !event.shiftKey) {
      event.preventDefault();
      undo();
    } else if ((key === "z" && event.shiftKey) || (key === "y" && !event.shiftKey)) {
      event.preventDefault();
      redo();
    } else if (key === "s" && !event.shiftKey) {
      event.preventDefault();
      saveImage();
    }
  } else if ((key === "delete" || key === "backspace") && selected >= 0) {
    event.preventDefault();
    removeSelected();
  } else if (!field && !event.shiftKey && !event.repeat && SHORTCUTS[key]) {
    event.preventDefault();
    selectMode(SHORTCUTS[key]);
  } else if (key === "enter" && !field && target !== "BUTTON") {
    event.preventDefault();
    if (cropBox) applyCrop();
    else copyImage();
  }
});

function report(message) {
  clearTimeout(feedbackTimer);
  feedback.textContent = message;
  feedback.hidden = false;
  feedbackTimer = setTimeout(() => { feedback.hidden = true; }, 2800);
}

const pad2 = value => String(value).padStart(2, "0");

// example.com-2026-12-02-143005.png
function fileName(extension) {
  let host = "screenshot";
  try {
    host = new URL(pageUrl).hostname.replace(/^www\./, "") || host;
  } catch {
    // No page address: keep the generic name.
  }
  const now = new Date();
  const day = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const time = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}`;
  return `${host.replace(/[^a-z0-9.-]/gi, "-")}-${day}-${time}.${extension}`;
}

function dateLabel(time, minutesEast) {
  const shifted = new Date(time + minutesEast * 60000);
  const day = `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
  return { day, clock: `${pad2(shifted.getUTCHours())}:${pad2(shifted.getUTCMinutes())}:${pad2(shifted.getUTCSeconds())}` };
}

function zoneLabel(minutesEast) {
  const sign = minutesEast < 0 ? "-" : "+";
  const total = Math.abs(minutesEast);
  return `UTC${sign}${Math.floor(total / 60)}${total % 60 ? ":" + pad2(total % 60) : ""}`;
}

// One line of page and browser details, drawn under the image when asked.
function envLine() {
  if (!env) return "";
  let page = env.url ?? pageUrl;
  try {
    const url = new URL(page);
    page = url.host + (url.pathname === "/" ? "" : url.pathname);
  } catch {
    // Show the text as it is.
  }
  const when = dateLabel(env.time, env.timezone);
  return [page, env.viewport ? `${env.viewport[0]}×${env.viewport[1]} @${env.dpr}x` : "", env.browser, env.os, `${when.day} ${when.clock.slice(0, 5)}`]
    .filter(Boolean).join(" · ");
}

// Bug report text with the environment filled in, ready for an issue tracker.
function buildNotes(format) {
  const details = env ?? { url: pageUrl, time: Date.now(), timezone: -new Date().getTimezoneOffset() };
  const when = dateLabel(details.time, details.timezone);
  const rows = [
    [copy.envUrl, details.url ?? pageUrl],
    [copy.envTime, `${when.day} ${when.clock} (${zoneLabel(details.timezone)})`],
    details.browser && [copy.envBrowser, [details.browser, details.os].filter(Boolean).join(" · ")],
    details.viewport && [copy.envViewport, `${details.viewport[0]}×${details.viewport[1]} px, @${details.dpr}x`],
    details.language && [copy.envLanguage, details.language]
  ].filter(row => row && row[1]);
  const steps = Math.max(2, annotations.filter(item => item.kind === "step").length);
  const numbered = marker => Array.from({ length: steps }, (_, index) => `${marker === "#" ? "#" : `${index + 1}.`} `).join("\n");
  if (format === "jira") {
    return [
      `h3. ${copy.notesTitle}`, "", `h3. ${copy.notesSteps}`, numbered("#"), "", `h3. ${copy.notesExpected}`, "", `h3. ${copy.notesActual}`, "",
      `h3. ${copy.notesEnv}`, ...rows.map(([name, value]) => `* *${name}:* ${value}`), "", `h3. ${copy.notesShot}`, copy.notesPaste, ""
    ].join("\n");
  }
  if (format === "text") {
    return [
      `${copy.notesTitle}:`, "", `${copy.notesSteps}:`, numbered("1"), "", `${copy.notesExpected}:`, "", `${copy.notesActual}:`, "",
      `${copy.notesEnv}:`, ...rows.map(([name, value]) => `- ${name}: ${value}`), "", `${copy.notesShot}: ${copy.notesPaste}`, ""
    ].join("\n");
  }
  return [
    `### ${copy.notesTitle}`, "", `### ${copy.notesSteps}`, numbered("1"), "", `### ${copy.notesExpected}`, "", `### ${copy.notesActual}`, "",
    `### ${copy.notesEnv}`, ...rows.map(([name, value]) => `- **${name}:** ${value}`), "", `### ${copy.notesShot}`, copy.notesPaste, ""
  ].join("\n");
}

async function writeText(text) {
  if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
  else await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([text], { type: "text/plain" }) })]);
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// An SVG that only wraps the picture: it opens anywhere an image does, but it is not a vector drawing.
function svgWrapper(dataUrl, width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`
    + `<image width="${width}" height="${height}" href="${dataUrl}" xlink:href="${dataUrl}"/></svg>\n`;
}

get("copy-notes").addEventListener("click", async () => {
  try {
    await writeText(buildNotes(get("notes-format").value));
    report(copy.notesCopied);
  } catch {
    report(copy.notesError);
  }
});

get("copy-embed").addEventListener("click", async () => {
  try {
    // SVG would only wrap a PNG here, so the embed code uses the PNG itself.
    const type = saveFormat.type === "image/svg+xml" ? "image/png" : saveFormat.type;
    const url = await blobToDataUrl(await renderImage(type, type === "image/png" ? undefined : saveFormat.quality));
    const format = get("embed-format").value;
    const alt = copy.title;
    const text = format === "markdown" ? `![${alt}](${url})`
      : format === "html" ? `<img src="${url}" alt="${alt}" width="${lastExport.width}" height="${lastExport.height}">` : url;
    await writeText(text);
    const kb = Math.round(text.length / 1024);
    report(kb > 1024 ? copy.embedBig(kb) : copy.embedCopied(kb));
  } catch {
    report(copy.embedError);
  }
});

function roundedPath(g, x, y, width, height, radius) {
  g.beginPath();
  if (radius > 0) g.roundRect(x, y, width, height, Math.min(radius, width / 2, height / 2));
  else g.rect(x, y, width, height);
}

function displayUrl() {
  try {
    const url = new URL(pageUrl);
    return url.host + (url.pathname === "/" ? "" : url.pathname);
  } catch {
    return pageUrl;
  }
}

// The picture as it is shared: the canvas, optionally inside a browser frame, over a background with a shadow.
// Sizes are in CSS pixels of the preview scaled by k, so the export matches what is shown.
function compose(type) {
  if (!look.on) return canvas;
  const k = canvas.width / canvas.getBoundingClientRect().width;
  const margin = Math.round(PADS[look.pad] * k);
  const bar = look.browser && pageUrl ? Math.round(BAR_HEIGHT * k) : 0;
  const strip = look.env && env ? Math.round(ENV_HEIGHT * k) : 0;
  const width = canvas.width;
  const height = canvas.height + bar + strip;
  const out = document.createElement("canvas");
  out.width = width + margin * 2;
  out.height = height + margin * 2;
  const g = out.getContext("2d");
  const colors = BACKGROUNDS[look.bg];
  if (colors) {
    const gradient = g.createLinearGradient(0, 0, out.width, out.height);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
    g.fillStyle = gradient;
    g.fillRect(0, 0, out.width, out.height);
  } else if (type !== "image/png") {
    g.fillStyle = "#fff"; // JPEG has no transparency
    g.fillRect(0, 0, out.width, out.height);
  }
  const radius = look.round ? 10 * k : 0;
  g.save();
  if (look.shadow) {
    g.shadowColor = "rgba(0, 0, 0, .35)";
    g.shadowBlur = 24 * k;
    g.shadowOffsetY = 8 * k;
  }
  g.fillStyle = "#fff";
  roundedPath(g, margin, margin, width, height, radius);
  g.fill();
  g.restore();
  g.save();
  roundedPath(g, margin, margin, width, height, radius);
  g.clip();
  if (bar) {
    g.fillStyle = "#f1f3f4";
    g.fillRect(margin, margin, width, bar);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((color, index) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(margin + (18 + index * 18) * k, margin + bar / 2, 5.5 * k, 0, Math.PI * 2);
      g.fill();
    });
    const left = margin + 76 * k;
    const right = margin + width - 14 * k;
    g.fillStyle = "#fff";
    roundedPath(g, left, margin + bar / 2 - 12 * k, right - left, 24 * k, 12 * k);
    g.fill();
    g.fillStyle = "#5f6368";
    g.font = `${13 * k}px "Segoe UI", sans-serif`;
    g.textBaseline = "middle";
    let text = displayUrl();
    const room = right - left - 24 * k;
    while (text.length > 1 && g.measureText(text).width > room) text = text.slice(0, -2) + "…";
    g.fillText(text, left + 12 * k, margin + bar / 2 + k * .5);
  }
  g.drawImage(canvas, margin, margin + bar);
  if (strip) {
    g.fillStyle = "#f1f3f4";
    g.fillRect(margin, margin + bar + canvas.height, width, strip);
    g.fillStyle = "#5f6368";
    g.font = `${12 * k}px "Segoe UI", sans-serif`;
    g.textBaseline = "middle";
    let text = envLine();
    while (text.length > 1 && g.measureText(text).width > width - 24 * k) text = text.slice(0, -2) + "…";
    g.fillText(text, margin + 12 * k, margin + bar + canvas.height + strip / 2 + k * .5);
  }
  g.restore();
  if (look.border) {
    g.strokeStyle = "rgba(0, 0, 0, .2)";
    g.lineWidth = k;
    roundedPath(g, margin + k / 2, margin + k / 2, width - k, height - k, radius);
    g.stroke();
  }
  return out;
}

function applyLook() {
  const box = get("canvas-box");
  const frame = get("canvas-frame");
  const colors = BACKGROUNDS[look.bg];
  const bar = look.on && look.browser && pageUrl;
  box.style.setProperty("--frame-pad", look.on ? `${PADS[look.pad]}px` : "0px");
  box.style.setProperty("--bar", bar ? `${BAR_HEIGHT}px` : "0px");
  box.style.background = look.on && colors ? `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` : "";
  frame.style.boxShadow = look.on && look.shadow ? "0 8px 24px rgba(0, 0, 0, .35)" : "";
  frame.style.borderRadius = look.on && look.round ? "10px" : "";
  frame.style.outline = look.on && look.border ? "1px solid rgba(0, 0, 0, .2)" : "";
  frame.style.outlineOffset = "-1px";
  get("browser-bar").hidden = !bar;
  get("browser-url").textContent = displayUrl();
  get("fx-browser").disabled = !pageUrl;
  get("fx-env").disabled = !env;
  const strip = look.on && look.env && env;
  get("env-bar").hidden = !strip;
  get("env-bar").textContent = strip ? envLine() : "";
  box.style.setProperty("--env", strip ? `${ENV_HEIGHT}px` : "0px");
  get("share-tools").hidden = !shareOpen;
  get("share").setAttribute("aria-pressed", String(shareOpen));
  get("beautify-tools").hidden = !look.on;
  get("beautify").setAttribute("aria-pressed", String(look.on));
  get("stage").style.setProperty("--tools", `${36 * (1 + (look.on ? 1 : 0) + (shareOpen ? 1 : 0))}px`);
}

function readLook() {
  look.bg = Number(get("bg-style").value);
  look.pad = Number(get("bg-pad").value);
  look.shadow = get("fx-shadow").checked;
  look.round = get("fx-round").checked;
  look.border = get("fx-border").checked;
  look.browser = get("fx-browser").checked && Boolean(pageUrl);
  look.env = get("fx-env").checked && Boolean(env);
  applyLook();
}

get("share").addEventListener("click", event => {
  shareOpen = !shareOpen;
  if (event.detail) event.currentTarget.blur();
  applyLook();
});
get("beautify").addEventListener("click", event => {
  look.on = !look.on;
  if (event.detail) event.currentTarget.blur();
  applyLook();
});
["bg-style", "bg-pad"].forEach(id => get(id).addEventListener("change", readLook));
["fx-shadow", "fx-round", "fx-border", "fx-browser", "fx-env"].forEach(id => get(id).addEventListener("change", readLook));

const MIN_PREVIEW_ZOOM = .1;
const MAX_PREVIEW_ZOOM = 4;
const PREVIEW_ZOOM_STEP = 1.25;
const previewScale = () => previewImage.getBoundingClientRect().width / previewImage.width;

function updatePreviewZoom() {
  if (!preview.open) return;
  const scale = previewScale();
  get("preview-level").value = new Intl.NumberFormat(document.documentElement.lang, { style: "percent" }).format(scale);
  get("preview-out").disabled = scale <= MIN_PREVIEW_ZOOM;
  get("preview-in").disabled = scale >= MAX_PREVIEW_ZOOM;
}

function setPreviewZoom(scale) {
  const viewport = previewScroll.getBoundingClientRect();
  const centerX = viewport.left + previewScroll.clientWidth / 2;
  const centerY = viewport.top + previewScroll.clientHeight / 2;
  const before = previewImage.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (centerX - before.left) / before.width));
  const y = Math.max(0, Math.min(1, (centerY - before.top) / before.height));
  previewImage.classList.toggle("zoomed", scale !== null);
  previewImage.style.width = scale === null ? "" : `${previewImage.width * scale}px`;
  const after = previewImage.getBoundingClientRect();
  previewScroll.scrollBy(after.left - centerX + after.width * x, after.top - centerY + after.height * y);
  updatePreviewZoom();
}

get("open-preview").addEventListener("click", () => {
  if (!image || gesture || drag) return;
  finishText();
  redraw(false);
  try {
    const source = compose("image/png");
    previewImage.width = source.width;
    previewImage.height = source.height;
    previewImage.getContext("2d").drawImage(source, 0, 0);
    preview.showModal();
    previewScroll.scrollTo(0, 0);
    updatePreviewZoom();
  } catch {
    previewImage.width = previewImage.height = 1;
    report(copy.previewError);
  } finally {
    redraw();
  }
});
get("preview-fit").addEventListener("click", () => setPreviewZoom(null));
get("preview-actual").addEventListener("click", () => setPreviewZoom(1));
get("preview-out").addEventListener("click", () => setPreviewZoom(Math.max(MIN_PREVIEW_ZOOM, previewScale() / PREVIEW_ZOOM_STEP)));
get("preview-in").addEventListener("click", () => setPreviewZoom(Math.min(MAX_PREVIEW_ZOOM, previewScale() * PREVIEW_ZOOM_STEP)));
get("preview-close").addEventListener("click", () => preview.close());
preview.addEventListener("close", () => {
  previewImage.classList.remove("zoomed");
  previewImage.style.width = "";
  previewImage.width = previewImage.height = 1;
});
new ResizeObserver(updatePreviewZoom).observe(previewImage);

function renderImage(type = "image/png", quality) {
  finishText();
  gesture = null;
  redraw(false);
  // toBlob copies the bitmap when called, so the selection can be drawn again right after.
  const source = compose(type);
  lastExport = { width: source.width, height: source.height };
  const blob = new Promise((resolve, reject) => {
    source.toBlob(result => result ? resolve(result) : reject(new Error()), type, quality);
  });
  redraw();
  return blob;
}

async function copyImage() {
  try {
    if (typeof ClipboardItem !== "function" || !navigator.clipboard?.write) throw new Error();
    // The clipboard only reliably accepts PNG, whatever format is chosen for downloads.
    await navigator.clipboard.write([new ClipboardItem({ "image/png": renderImage() })]);
    report(copy.copied);
  } catch {
    report(copy.copyError);
  }
}

async function saveImage() {
  try {
    let blob;
    if (saveFormat.type === "image/svg+xml") {
      const png = await renderImage("image/png");
      blob = new Blob([svgWrapper(await blobToDataUrl(png), lastExport.width, lastExport.height)], { type: "image/svg+xml" });
    } else {
      blob = await renderImage(saveFormat.type, saveFormat.type === "image/png" ? undefined : saveFormat.quality);
    }
    // Browsers fall back to PNG for formats they cannot encode.
    const extension = EXTENSIONS[blob.type] ?? "png";
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName(extension);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    report(copy.saveError);
  }
}

get("copy-image").addEventListener("click", copyImage);
get("save").addEventListener("click", saveImage);

const storage = globalThis.chrome?.storage?.local;
const preferences = storage;
function syncSaveControls() {
  get("format").value = saveFormat.type;
  get("quality").value = String(saveFormat.quality);
  get("quality").hidden = saveFormat.type === "image/png" || saveFormat.type === "image/svg+xml";
}
function persistSaveFormat() {
  saveFormat = { type: get("format").value, quality: Number(get("quality").value) };
  syncSaveControls();
  preferences?.set({ screenshotSave: saveFormat }).catch(() => {});
}
get("format").addEventListener("change", persistSaveFormat);
get("quality").addEventListener("change", persistSaveFormat);

async function loadSaveFormat() {
  try {
    const { screenshotSave } = (await preferences?.get("screenshotSave")) ?? {};
    if (EXTENSIONS[screenshotSave?.type] && [1, .92, .8, .6].includes(screenshotSave.quality)) saveFormat = screenshotSave;
  } catch {
    // Keep the defaults when storage is unavailable.
  }
  syncSaveControls();
}

// ---- recent captures: the original image and the editing state are kept in extension storage ----
const recentKey = id => `screenshot:${id}`;

async function readIndex() {
  const { screenshotIndex } = await storage.get("screenshotIndex");
  return Array.isArray(screenshotIndex) ? screenshotIndex : [];
}

async function thumbnail(bitmap) {
  const scale = Math.min(1, 220 / bitmap.width);
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(bitmap.width * scale));
  small.height = Math.max(1, Math.round(bitmap.height * scale));
  small.getContext("2d").drawImage(bitmap, 0, 0, small.width, small.height);
  return small.toDataURL("image/jpeg", .6);
}

async function recordCapture(dataUrl) {
  currentId = null;
  if (!storage || !historyOn) return;
  try {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await storage.set({ [recentKey(id)]: dataUrl });
    const entry = {
      id, time: Date.now(), url: pageUrl, width: image.width, height: image.height,
      thumb: await thumbnail(image), region: { ...region }, items: [], env
    };
    const index = [entry, ...await readIndex()];
    const dropped = index.splice(RECENT_LIMIT);
    await storage.set({ screenshotIndex: index });
    if (dropped.length) await storage.remove(dropped.map(item => recentKey(item.id)));
    currentId = id;
  } catch {
    report(copy.historyError);
  }
}

// Saves the crop and annotations of the open capture shortly after each change.
function persistSoon() {
  if (!currentId) return;
  clearTimeout(persistTimer);
  persistTimer = setTimeout(flushPersist, 500);
}

async function flushPersist() {
  clearTimeout(persistTimer);
  if (!currentId || !storage) return;
  try {
    const index = await readIndex();
    const entry = index.find(item => item.id === currentId);
    if (!entry) return;
    entry.region = { ...region };
    entry.items = structuredClone(annotations);
    await storage.set({ screenshotIndex: index });
  } catch {
    report(copy.historyError);
  }
}

async function openRecent(id) {
  const entry = (await readIndex()).find(item => item.id === id);
  const data = (await storage.get(recentKey(id)))[recentKey(id)];
  if (!entry || typeof data !== "string" || !data.startsWith("data:image/png;base64,")) {
    report(copy.loadError);
    return;
  }
  await flushPersist();
  image = await createImageBitmap(await (await fetch(data)).blob());
  pageUrl = entry.url ?? "";
  env = entry.env ?? null;
  currentId = id;
  showImage(entry.region, entry.items);
  setHistoryPanel(false);
}

// Draws a stored capture, with its crop and annotations, onto a new canvas without disturbing the open one.
async function renderEntry(entry, data) {
  const saved = { image, region, items: structuredClone(annotations), width: canvas.width, height: canvas.height, crop: cropBox };
  try {
    image = await createImageBitmap(await (await fetch(data)).blob());
    region = { ...entry.region };
    canvas.width = region.width;
    canvas.height = region.height;
    annotations.splice(0, annotations.length, ...structuredClone(entry.items));
    cropBox = null;
    redraw(false);
    const copyCanvas = document.createElement("canvas");
    copyCanvas.width = canvas.width;
    copyCanvas.height = canvas.height;
    copyCanvas.getContext("2d").drawImage(canvas, 0, 0);
    return copyCanvas;
  } finally {
    image = saved.image;
    region = saved.region;
    canvas.width = saved.width;
    canvas.height = saved.height;
    annotations.splice(0, annotations.length, ...saved.items);
    cropBox = saved.crop;
    redraw();
  }
}

// Two pictures in one, with optional Before / After labels.
function composePair(first, second, layout, labels) {
  const gap = 24;
  const side = layout === "side";
  const common = side ? Math.min(first.height, second.height) : Math.min(first.width, second.width);
  const fit = picture => side
    ? { width: Math.round(picture.width * common / picture.height), height: common }
    : { width: common, height: Math.round(picture.height * common / picture.width) };
  const a = fit(first);
  const b = fit(second);
  const out = document.createElement("canvas");
  out.width = side ? a.width + gap + b.width : common;
  out.height = side ? common : a.height + gap + b.height;
  const g = out.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, out.width, out.height);
  const placed = [[first, a, 0, 0, copy.combineBefore], [second, b, side ? a.width + gap : 0, side ? 0 : a.height + gap, copy.combineAfter]];
  const fontSize = Math.max(14, Math.round(Math.min(out.width, out.height) * .03));
  for (const [picture, size, x, y, label] of placed) {
    g.drawImage(picture, x, y, size.width, size.height);
    if (!labels) continue;
    g.font = `600 ${fontSize}px "Segoe UI", sans-serif`;
    g.textBaseline = "middle";
    const chipHeight = fontSize * 1.8;
    const chipWidth = g.measureText(label).width + fontSize * 1.2;
    g.fillStyle = "rgba(17, 24, 39, .85)";
    roundedPath(g, x + fontSize * .6, y + fontSize * .6, chipWidth, chipHeight, chipHeight / 2);
    g.fill();
    g.fillStyle = "#fff";
    g.fillText(label, x + fontSize * 1.2, y + fontSize * .6 + chipHeight / 2 + 1);
  }
  return out;
}

// The chosen older capture is "Before"; the one open now is "After" (or the other way round when swapped).
async function combineWith(id) {
  try {
    const entry = (await readIndex()).find(item => item.id === id);
    const data = (await storage.get(recentKey(id)))[recentKey(id)];
    if (!entry || typeof data !== "string" || !data.startsWith("data:image/png;base64,")) throw new Error();
    finishText();
    redraw(false);
    const current = document.createElement("canvas");
    current.width = canvas.width;
    current.height = canvas.height;
    current.getContext("2d").drawImage(canvas, 0, 0);
    redraw();
    await flushPersist();
    const other = await renderEntry(entry, data);
    const [first, second] = get("combine-swap").checked ? [current, other] : [other, current];
    const merged = composePair(first, second, get("combine-layout").value, get("combine-labels").checked);
    setHistoryPanel(false);
    await openCapture(merged.toDataURL("image/png"));
  } catch {
    report(copy.loadError);
  }
}

async function renderRecent() {
  const list = get("history-list");
  list.replaceChildren();
  const entries = storage ? await readIndex() : [];
  const shown = historyMode === "combine" ? entries.filter(entry => entry.id !== currentId) : entries;
  get("history-empty").hidden = shown.length > 0;
  get("history-empty").textContent = historyMode === "combine" ? copy.combineEmpty : copy.historyEmpty;
  get("history-clear").disabled = entries.length === 0;
  for (const entry of entries) {
    if (historyMode === "combine" && entry.id === currentId) continue;
    const item = document.createElement("li");
    const open = document.createElement("button");
    open.type = "button";
    open.className = "recent-open";
    const thumb = document.createElement("img");
    thumb.alt = "";
    thumb.src = entry.thumb;
    const label = document.createElement("span");
    let host = "";
    try {
      host = new URL(entry.url).hostname;
    } catch {
      host = copy.title;
    }
    label.textContent = `${host} · ${new Date(entry.time).toLocaleString(document.documentElement.lang)} · ${entry.width}×${entry.height}`;
    open.append(thumb, label);
    open.addEventListener("click", () => (historyMode === "combine" ? combineWith(entry.id) : openRecent(entry.id)));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "recent-delete";
    remove.title = copy.historyDelete;
    remove.setAttribute("aria-label", copy.historyDelete);
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>';
    remove.addEventListener("click", async () => {
      if (entry.id === currentId) currentId = null;
      await storage.set({ screenshotIndex: (await readIndex()).filter(other => other.id !== entry.id) });
      await storage.remove(recentKey(entry.id));
      renderRecent();
    });
    item.append(open, remove);
    list.append(item);
  }
}

function setHistoryPanel(open, mode = "open") {
  historyMode = mode;
  get("history-panel").hidden = !open;
  get("open-history").setAttribute("aria-expanded", String(open));
  get("history-title").textContent = mode === "combine" ? copy.combineTitle : copy.historyTitle;
  get("combine-options").hidden = mode !== "combine";
  get("history-keep-row").hidden = mode === "combine";
  if (open) {
    renderRecent();
    hint.textContent = mode === "combine" ? copy.combineTitle : copy.historyHint;
  }
}

get("combine-open").addEventListener("click", () => {
  if (image) setHistoryPanel(true, "combine");
});

get("open-history").addEventListener("click", () => setHistoryPanel(get("history-panel").hidden));
get("history-close").addEventListener("click", () => setHistoryPanel(false));
get("history-keep").addEventListener("change", () => {
  historyOn = get("history-keep").checked;
  storage?.set({ screenshotHistoryOn: historyOn }).catch(() => {});
});
get("history-clear").addEventListener("click", async () => {
  const entries = await readIndex();
  currentId = null;
  await storage.remove(["screenshotIndex", ...entries.map(entry => recentKey(entry.id))]);
  renderRecent();
});
window.addEventListener("pagehide", flushPersist);

async function loadHistoryPrefs() {
  try {
    const { screenshotHistoryOn } = (await storage?.get("screenshotHistoryOn")) ?? {};
    historyOn = screenshotHistoryOn !== false;
  } catch {
    historyOn = true;
  }
  get("history-keep").checked = historyOn;
}

// Blur annotations for sensitive text the capture tool found; one history step, so Undo removes them all.
function applyRedactions(list) {
  const margin = 2;
  const items = list.slice(0, 600).map(r => {
    const x = Math.max(0, r.x - margin);
    const y = Math.max(0, r.y - margin);
    const right = Math.min(canvas.width, r.x + r.width + margin);
    const bottom = Math.min(canvas.height, r.y + r.height + margin);
    return {
      kind: "blur", start: { x, y }, end: { x: right, y: bottom },
      size: Math.max(5, Math.min(16, Math.round(r.height / 2.2)))
    };
  }).filter(item => item.end.x - item.start.x >= 2 && item.end.y - item.start.y >= 2);
  if (!items.length) return 0;
  annotations.push(...items);
  commit();
  redraw();
  report(copy.redacted(items.length));
  return items.length;
}

// Opens a new picture as a fresh capture: shows it, blurs what was marked, and adds it to the recent list.
async function openCapture(dataUrl, redactionRects = [], notice) {
  image = await createImageBitmap(await (await fetch(dataUrl)).blob());
  showImage({ x: 0, y: 0, width: image.width, height: image.height });
  if (notice === "scaled") report(copy.scaled);
  const blurred = redactionRects.length ? applyRedactions(redactionRects) : 0;
  recordCapture(dataUrl).then(() => { if (blurred) flushPersist(); });
}

const isRect = r => r && ["x", "y", "width", "height"].every(key => Number.isFinite(r[key]));
const cleanEnv = value => {
  if (!value || typeof value !== "object") return null;
  const text = key => (typeof value[key] === "string" ? value[key].slice(0, 300) : "");
  const number = (key, fallback) => (Number.isFinite(value[key]) ? value[key] : fallback);
  return {
    url: text("url"), time: number("time", Date.now()), timezone: number("timezone", 0), browser: text("browser"), os: text("os"),
    language: text("language"), dpr: number("dpr", 1),
    viewport: Array.isArray(value.viewport) && value.viewport.length === 2 && value.viewport.every(Number.isFinite) ? value.viewport : null
  };
};

// dataUrl is null when the editor is opened only to browse recent captures.
async function initialize(dataUrl, language, notice, url = "", details = null, redactionRects = []) {
  const lang = language === "en" ? "en" : "vi";
  copy = messages[lang];
  pageUrl = typeof url === "string" ? url : "";
  env = cleanEnv(details);
  document.documentElement.lang = lang;
  document.title = `${copy.title} · Dev Workbench`;
  document.querySelectorAll("[data-label]").forEach(node => {
    const label = copy[node.dataset.label];
    node.title = label;
    node.setAttribute("aria-label", label);
  });
  document.querySelectorAll("[data-text]").forEach(node => { node.textContent = copy[node.dataset.text]; });
  // Show each tool's keyboard shortcut in its tooltip.
  for (const [letter, id] of Object.entries(SHORTCUTS)) {
    get(id).title = `${copy[id]} (${letter.toUpperCase()})`;
    get(id).setAttribute("aria-keyshortcuts", letter.toUpperCase());
  }
  for (const [id, shortcut] of Object.entries(EXTRA_KEYS)) {
    get(id).title = `${get(id).title} (${shortcut})`;
    get(id).setAttribute("aria-keyshortcuts", shortcut);
  }
  [["size", 4], ["text-style", 3], ["bg-style", 6], ["bg-pad", 3], ["notes-format", 3], ["embed-format", 3], ["combine-layout", 2]].forEach(([id, count]) => {
    const key = {
      size: "size", "text-style": "textStyle", "bg-style": "bg", "bg-pad": "pad",
      "notes-format": "notes", "embed-format": "embed", "combine-layout": "combine"
    }[id];
    [...get(id).options].slice(0, count).forEach((option, index) => { option.textContent = copy[key + index]; });
  });
  hint.textContent = copy.loading;
  await Promise.all([loadSaveFormat(), loadHistoryPrefs()]);
  if (!dataUrl) {
    hint.textContent = copy.historyHint;
    setHistoryPanel(true);
    return;
  }
  try {
    await openCapture(dataUrl, Array.isArray(redactionRects) ? redactionRects.filter(isRect) : [], notice);
  } catch {
    report(copy.loadError);
  }
}

function closeEditor() {
  if (parentOrigin) window.parent.postMessage({ type: "dev-workbench-screenshot-close" }, parentOrigin);
}

get("close-editor").addEventListener("click", closeEditor);
window.addEventListener("keydown", event => {
  if (preview.open || event.key !== "Escape" || event.defaultPrevented) return;
  if (!get("history-panel").hidden) setHistoryPanel(false);
  else if (textDraft) finishText(false);
  else if (cropBox || selected >= 0) {
    cropBox = null;
    selected = -1;
    syncControls();
    redraw();
  } else closeEditor();
});

window.addEventListener("message", function receive(event) {
  if (event.source !== window.parent || event.data?.type !== "dev-workbench-screenshot-image") return;
  const { image, language, notice, pageUrl: url, env: details, redactions: marks } = event.data;
  const browseOnly = notice === "history" && image === null;
  if (!browseOnly && (typeof image !== "string" || !image.startsWith("data:image/png;base64,"))) return;
  window.removeEventListener("message", receive);
  parentOrigin = event.origin;
  initialize(image, language, notice, url, details, marks);
});
if (window.parent !== window) window.parent.postMessage({ type: "dev-workbench-screenshot-ready" }, "*");
else report(copy.loadError);
