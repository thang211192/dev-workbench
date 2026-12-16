import { activeWebTab } from "./workbench-tab.js";

export const mediaCopy = {
  vi: { mediaTitle: "Trích xuất media", mediaSummary: "Liệt kê nguồn ảnh, video, âm thanh và khung nhúng",
    mediaRescan: "Quét lại", mediaType: "Loại nguồn", mediaCopy: "Sao chép URL", mediaExport: "Tải JSON" },
  en: { mediaTitle: "Media Extractor", mediaSummary: "List observed image, video, audio and embedded sources",
    mediaRescan: "Rescan", mediaType: "Source type", mediaCopy: "Copy URLs", mediaExport: "Download JSON" }
};
const copy = {
  vi: { all: "Tất cả", image: "Hình ảnh", video: "Video", audio: "Âm thanh", iframe: "Khung nhúng", youtube: "YouTube",
    loading: "Đang quét media…", empty: "Không có nguồn khớp.", count: "Số nguồn quan sát được",
    unsupported: "Hãy mở trang HTTP/HTTPS có thể truy cập.", error: "Không thể đọc nguồn media.",
    copied: "Đã sao chép URL.", copyError: "Không thể sao chép URL.", limited: "Đã đạt giới hạn mẫu.",
    blob: "URL blob cục bộ; chưa xác định nguồn gốc." },
  en: { all: "All", image: "Image", video: "Video", audio: "Audio", iframe: "Embedded frame", youtube: "YouTube",
    loading: "Scanning media…", empty: "No matching sources.", count: "Observed sources",
    unsupported: "Open an accessible HTTP/HTTPS page.", error: "Could not read media sources.",
    copied: "URLs copied.", copyError: "Could not copy URLs.", limited: "Sample limit reached.",
    blob: "Local blob URL; original source is unknown." }
};

function collectMedia() {
  const nodes = document.querySelectorAll("img, video, audio, source, iframe");
  const records = new Map();
  let limited = nodes.length > 2000;
  for (let i = 0; i < nodes.length && i < 2000 && records.size < 500; i++) {
    const node = nodes[i];
    const context = node.localName === "source" ? node.parentElement?.localName : node.localName;
    const baseType = { img: "image", picture: "image", video: "video", audio: "audio", iframe: "iframe" }[context];
    if (!baseType) continue;
    const sources = [["currentSrc", node.currentSrc], ["src", node.getAttribute("src")],
      ["srcset", node.getAttribute("srcset")], ["poster", node.getAttribute("poster")]];
    for (const [attribute, rawValue] of sources) {
      if (!rawValue || rawValue.length > 8192) continue;
      const url = attribute === "srcset" ? null : URL.parse(rawValue, node.baseURI);
      if (attribute !== "srcset" && (!url || !["http:", "https:", "blob:"].includes(url.protocol) || url.username || url.password)) continue;
      const type = attribute === "poster" ? "image" : url && baseType === "iframe" &&
        /(^|\.)youtube(?:-nocookie)?\.com$/i.test(url.hostname) ? "youtube" : baseType;
      const format = url && /\.(m3u8|webm|mp4)$/i.exec(url.pathname)?.[1]?.toLowerCase();
      const record = { type, attribute, url: url?.href ?? null, srcset: url ? null : rawValue,
        format: format === "m3u8" ? "HLS" : format ?? null, blob: url?.protocol === "blob:" };
      const key = JSON.stringify(record);
      if (records.has(key)) continue;
      records.set(key, record);
      if (records.size === 500) { limited = true; break; }
    }
  }
  return { records: [...records.values()], limited };
}

export function setupMediaExtractor(language) {
  const byId = id => document.getElementById("media-" + id);
  const filter = byId("filter");
  const status = byId("status");
  const list = byId("results");
  const refresh = byId("rescan");
  const types = ["all", "image", "video", "audio", "iframe", "youtube"];
  let records = [];
  let visible = [];
  let state = "empty";
  let limited = false;
  let busy = false;
  const downloadUrls = new Set();

  function show() {
    const labels = copy[language.value];
    for (const option of filter.options) option.textContent = labels[option.value];
    visible = records.filter(item => filter.value === "all" || item.type === filter.value);
    byId("copy").disabled = busy || !visible.some(item => item.url);
    byId("export").disabled = busy || !visible.length;
    status.textContent = state === "ready" ? (visible.length ? labels.count + " " + visible.length : labels.empty) +
      (limited ? " · " + labels.limited : "") : labels[state];
    list.replaceChildren(...visible.map(item => {
      const row = document.createElement("li");
      row.textContent = [labels[item.type], item.attribute, item.format, item.url ?? item.srcset,
        item.blob ? labels.blob : null].filter(Boolean).join(" · ");
      return row;
    }));
  }

  async function scan() {
    if (busy) return;
    busy = refresh.disabled = true;
    records = [];
    state = "loading";
    show();
    try {
      const tab = await activeWebTab();
      if (!tab) { state = "unsupported"; return; }
      const [result] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: collectMedia });
      ({ records, limited } = result.result);
      state = "ready";
    } catch { state = "error"; }
    finally { busy = refresh.disabled = false; show(); }
  }

  for (const type of types) filter.add(new Option("", type));
  language.addEventListener("change", show);
  filter.addEventListener("change", show);
  refresh.addEventListener("click", scan);
  document.querySelector('[data-tool="media"]').addEventListener("click", scan);
  byId("copy").addEventListener("click", async () => {
    const urls = [...new Set(visible.map(item => item.url).filter(Boolean))];
    try { await navigator.clipboard.writeText(urls.join("\n")); status.textContent = copy[language.value].copied; }
    catch { status.textContent = copy[language.value].copyError; }
  });
  byId("export").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(visible, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "media.json";
    downloadUrls.add(url);
    link.click();
    setTimeout(() => { URL.revokeObjectURL(url); downloadUrls.delete(url); }, 1000);
  });
  window.addEventListener("pagehide", () => { for (const url of downloadUrls) URL.revokeObjectURL(url); });
  show();
}
