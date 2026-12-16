import { activeWebTab } from "./workbench-tab.js";

export const reportCopy = {
  vi: { reportScan: "Quét", reportExport: "Tải JSON", reportSelector: "Selector vùng bài viết (tùy chọn)" },
  en: { reportScan: "Scan", reportExport: "Download JSON", reportSelector: "Article container selector (optional)" }
};
const labels = {
  vi: { loading: "Đang đọc tài liệu…", unsupported: "Hãy mở trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể đọc tài liệu.", invalid: "Selector không hợp lệ.", ambiguous: "Nhập selector khớp đúng một vùng bài viết.",
    ready: "Đã quét khung chính.", missing: "Chưa xác định", manual: "Nhập thủ công" },
  en: { loading: "Reading the document…", unsupported: "Open an accessible HTTP/HTTPS page.",
    error: "Could not read the document.", invalid: "Invalid selector.", ambiguous: "Enter a selector that matches one article container.",
    ready: "Main frame scanned.", missing: "Unknown", manual: "Manually entered" }
};

export function setupReport({ language, id, inspect, render, args = () => [] }) {
  const view = document.querySelector("#" + id + "-view");
  const form = view.querySelector("form");
  const status = view.querySelector('[role="status"]');
  const selector = form.querySelector('input[type="text"]');
  const scanButton = form.querySelector('button[type="submit"]');
  const download = view.querySelector("[data-export]");
  const output = view.querySelector("[data-output]");
  let state = "";
  let data;
  let busy = false;
  const downloads = new Set();

  function update() {
    const copy = labels[language.value];
    scanButton.disabled = busy;
    download.disabled = !data || busy;
    status.textContent = copy[state] ?? "";
    output.replaceChildren();
    if (data) render(output, data, language.value, copy);
  }

  async function scan() {
    if (busy) return;
    busy = true;
    state = "loading";
    data = undefined;
    update();
    try {
      const tab = await activeWebTab();
      if (!tab) { state = "unsupported"; return; }
      const [injection] = await chrome.scripting.executeScript({
        target: { tabId: tab.id }, func: inspect, args: [selector.value.trim(), ...args()]
      });
      const result = injection.result;
      state = result.error ?? "ready";
      data = result.data;
    } catch { state = "error"; }
    finally { busy = false; update(); }
  }

  form.addEventListener("submit", event => { event.preventDefault(); scan(); });
  document.querySelector('[data-tool="' + id + '"]').addEventListener("click", scan);
  language.addEventListener("change", update);
  download.addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    downloads.add(url);
    const link = document.createElement("a");
    link.href = url;
    link.download = id + ".json";
    link.click();
    setTimeout(() => { URL.revokeObjectURL(url); downloads.delete(url); }, 1000);
  });
  window.addEventListener("pagehide", () => { for (const url of downloads) URL.revokeObjectURL(url); });
}
