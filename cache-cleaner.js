import { activeWebTab } from "./workbench-tab.js";

export const cacheCopy = {
  vi: {
    cacheTitle: "Dọn bộ đệm trang", cacheSummary: "Xóa Cache Storage đã chọn của nguồn trang hiện tại",
    cacheScope: "Chỉ Cache Storage của nguồn bên dưới. Chọn các mục cần xóa.",
    reloadCaches: "Tải lại danh sách", reviewCaches: "Xem lại trước khi xóa",
    deleteCaches: "Xác nhận xóa", cancelCaches: "Hủy"
  },
  en: {
    cacheTitle: "Cache Cleaner", cacheSummary: "Remove selected Cache Storage entries for the current origin",
    cacheScope: "Only Cache Storage for the origin below. Select the caches to delete.",
    reloadCaches: "Refresh list", reviewCaches: "Review deletion",
    deleteCaches: "Confirm deletion", cancelCaches: "Cancel"
  }
};

const statusCopy = {
  vi: {
    loading: "Đang đọc danh sách…", empty: "Nguồn này chưa có Cache Storage.",
    unsupported: "Hãy mở trang HTTPS hoặc localhost có thể truy cập.",
    error: "Không thể truy cập bộ đệm. Hãy tải lại danh sách và thử lại.",
    waiting: "Đang xóa các bộ đệm đã chọn…", review: "Xóa các bộ đệm sau? Thao tác này không thể hoàn tác.",
    result: "Số bộ đệm đã xóa", failed: "Số mục xóa thất bại"
  },
  en: {
    loading: "Reading caches…", empty: "This origin has no Cache Storage.",
    unsupported: "Open an accessible HTTPS or localhost page.",
    error: "Could not access the caches. Refresh the list and try again.",
    waiting: "Deleting selected caches…", review: "Delete the following caches? This action cannot be undone.",
    result: "Caches removed", failed: "Failed to remove"
  }
};

async function inspectCaches(names, expectedOrigin) {
  if (!isSecureContext || !globalThis.caches) return { unsupported: true };
  if (expectedOrigin && location.origin !== expectedOrigin) return { unsupported: true };
  if (!names) return { origin: location.origin, names: await caches.keys() };
  const results = await Promise.allSettled(names.map(name => caches.delete(name)));
  return {
    removed: results.filter(result => result.status === "fulfilled" && result.value).length,
    failed: results.filter(result => result.status === "rejected").length
  };
}

export function setupCacheCleaner(language) {
  const byId = id => document.getElementById(id);
  const list = byId("cache-list");
  const status = byId("cache-status");
  const origin = byId("cache-origin");
  const reload = byId("cache-reload");
  const review = byId("cache-review");
  const confirmation = byId("cache-confirmation");
  const warning = byId("cache-warning");
  const confirmationList = byId("cache-confirmation-list");
  const confirm = byId("cache-confirm");
  const cancel = byId("cache-cancel");
  let target;
  let selected = [];
  let busy = false;
  let message = [];
  let refreshId = 0;

  function report() {
    const copy = statusCopy[language.value];
    warning.textContent = copy.review;
    status.textContent = message.map(([key, count]) => copy[key] + (count === undefined ? "" : " " + count)).join(" · ");
  }

  function sync() {
    const reviewing = !confirmation.hidden;
    reload.disabled = busy;
    confirm.disabled = cancel.disabled = busy;
    review.disabled = busy || reviewing || !list.querySelector("input:checked");
    list.disabled = busy || reviewing;
    report();
  }

  async function read(result) {
    const id = ++refreshId;
    target = null;
    origin.textContent = "";
    list.replaceChildren();
    confirmation.hidden = true;
    busy = true;
    message = [["loading"]];
    sync();
    try {
      const tab = await activeWebTab();
      if (!tab) { message = [["unsupported"]]; return; }
      const [injection] = await chrome.scripting.executeScript({
        target: { tabId: tab.id }, func: inspectCaches, args: [null, new URL(tab.url).origin]
      });
      if (id !== refreshId) return;
      const data = injection.result;
      if (data.unsupported) { message = [["unsupported"]]; return; }
      target = { tabId: tab.id, documentIds: [injection.documentId] };
      origin.textContent = data.origin;
      for (const name of data.names) {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = name;
        label.append(input, " ", JSON.stringify(name));
        list.append(label);
      }
      message = result ? [["result", result.removed], ["failed", result.failed]] : data.names.length ? [] : [["empty"]];
    } catch {
      if (id === refreshId) message = [["error"]];
    } finally {
      if (id === refreshId) { busy = false; sync(); }
    }
  }

  const launch = document.querySelector('[data-tool="cache"]');
  launch.addEventListener("click", () => read());
  reload.addEventListener("click", () => read());
  list.addEventListener("change", sync);
  language.addEventListener("change", report);
  review.addEventListener("click", () => {
    selected = [...list.querySelectorAll("input:checked")].map(input => input.value);
    confirmationList.replaceChildren(...selected.map(name => {
      const item = document.createElement("li");
      item.textContent = JSON.stringify(name);
      return item;
    }));
    confirmation.hidden = false;
    sync();
    cancel.focus();
  });
  cancel.addEventListener("click", () => {
    confirmation.hidden = true;
    selected = [];
    sync();
    review.focus();
  });
  confirm.addEventListener("click", async () => {
    if (!target || busy || confirmation.hidden || !selected.length) return;
    busy = true;
    message = [["waiting"]];
    sync();
    try {
      const [injection] = await chrome.scripting.executeScript({
        target, func: inspectCaches, args: [selected, origin.textContent]
      });
      if (!injection?.result || injection.result.unsupported) throw new Error();
      await read(injection.result);
    } catch {
      confirmation.hidden = true;
      message = [["error"]];
      busy = false;
      sync();
    }
  });
}
