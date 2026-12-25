import { activeWebTab } from "./workbench-tab.js";

export const storageCopy = {
  vi: {
    storageTitle: "Quản lý Web Storage", storageSummary: "Xem và sửa localStorage hoặc sessionStorage",
    storageRefresh: "Tải lại", storageKey: "Khóa", storageValue: "Giá trị thay thế",
    storageSave: "Ghi giá trị", storageDelete: "Xóa khóa", storageConfirm: "Xác nhận xóa",
    storageCancel: "Hủy", storageNote: "Giá trị hiện tại hiển thị cạnh từng khóa. Ghi giá trị sẽ tạo hoặc thay thế khóa."
  },
  en: {
    storageTitle: "Web Storage Manager", storageSummary: "Inspect and edit localStorage or sessionStorage",
    storageRefresh: "Refresh", storageKey: "Key", storageValue: "Replacement value",
    storageSave: "Write value", storageDelete: "Delete key", storageConfirm: "Confirm deletion",
    storageCancel: "Cancel", storageNote: "The current value appears next to each key. Writing a value creates or replaces the key."
  }
};
const statusCopy = {
  vi: { loading: "Đang đọc…", unsupported: "Hãy mở trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể truy cập Web Storage. Hãy kiểm tra trang nguồn rồi thử lại.",
    empty: "Không có khóa.", saved: "Đã ghi giá trị.", deleted: "Đã xóa khóa.",
    verify: "Xóa khóa này?", emptyValue: "(Giá trị trống)", keys: "Số khóa hiển thị" },
  en: { loading: "Reading…", unsupported: "Open an accessible HTTP/HTTPS page.",
    error: "Could not access Web Storage. Check the source page and try again.",
    empty: "No keys found.", saved: "Value written.", deleted: "Key deleted.",
    verify: "Delete this key?", emptyValue: "(Empty value)", keys: "Keys shown" }
};

function accessStorage(kind, operation, expectedOrigin, key, value) {
  if (location.origin !== expectedOrigin) throw new Error();
  const storage = kind === "sessionStorage" ? sessionStorage : localStorage;
  if (operation === "write") storage.setItem(key, value);
  if (operation === "delete") storage.removeItem(key);
  const entries = [];
  for (let index = 0; index < Math.min(storage.length, 500); index++) {
    const name = storage.key(index);
    if (name === null) continue;
    const currentValue = storage.getItem(name);
    if (currentValue !== null) entries.push([name, currentValue]);
  }
  return entries;
}

export function setupStorageManager(language) {
  const byId = id => document.getElementById("storage-" + id);
  const kind = byId("kind");
  const key = byId("key");
  const value = byId("value");
  const list = byId("list");
  const status = byId("status");
  const origin = byId("origin");
  const confirmation = byId("confirmation");
  const prompt = byId("prompt");
  let target;
  let busy = false;
  let chosenKey = null;
  let message = "loading";
  let entries = new Map();

  function sync() {
    const copy = statusCopy[language.value];
    const reviewing = !confirmation.hidden;
    status.textContent = message ? copy[message] : copy.keys + " " + entries.size;
    prompt.textContent = copy.verify + " " + JSON.stringify(chosenKey);
    byId("refresh").disabled = kind.disabled = busy;
    byId("save").disabled = !target || busy || reviewing;
    byId("delete").disabled = !target || busy || reviewing || !entries.has(key.value);
    byId("confirm").disabled = busy;
    byId("cancel").disabled = busy;
    byId("key").disabled = byId("value").disabled = busy || reviewing;
    for (const button of list.querySelectorAll("button")) button.disabled = busy || reviewing;
  }

  function render() {
    list.replaceChildren();
    for (const [name, currentValue] of entries) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = JSON.stringify(name);
      button.addEventListener("click", () => {
        key.value = name;
        value.value = "";
        sync();
      });
      const item = document.createElement("li");
      const displayedValue = document.createElement("span");
      displayedValue.className = "storage-current-value";
      displayedValue.textContent = currentValue || statusCopy[language.value].emptyValue;
      item.append(button, " ", displayedValue);
      list.append(item);
    }
    sync();
  }

  async function run(operation) {
    if (busy) return;
    busy = true;
    confirmation.hidden = true;
    message = "loading";
    sync();
    try {
      if (operation === "list") {
        target = undefined;
        entries.clear();
        origin.textContent = "";
        key.value = value.value = "";
        const tab = await activeWebTab();
        if (!tab) { message = "unsupported"; return; }
        const expectedOrigin = new URL(tab.url).origin;
        const [injection] = await chrome.scripting.executeScript({
          target: { tabId: tab.id }, func: accessStorage, args: [kind.value, operation, expectedOrigin]
        });
        target = { tabId: tab.id, documentIds: [injection.documentId] };
        origin.textContent = expectedOrigin;
        entries = new Map(injection.result);
        message = entries.size ? "" : "empty";
      } else {
        const [injection] = await chrome.scripting.executeScript({
          target, func: accessStorage, args: [kind.value, operation, origin.textContent, key.value, value.value]
        });
        entries = new Map(injection.result);
        message = operation === "write" ? "saved" : "deleted";
        value.value = "";
      }
    } catch {
      message = "error";
      target = undefined;
      entries.clear();
      origin.textContent = "";
    } finally {
      busy = false;
      chosenKey = null;
      render();
    }
  }

  document.querySelector('[data-tool="storage"]').addEventListener("click", () => run("list"));
  byId("refresh").addEventListener("click", () => run("list"));
  kind.addEventListener("change", () => run("list"));
  key.addEventListener("input", sync);
  language.addEventListener("change", render);
  byId("save").addEventListener("click", () => run("write"));
  byId("delete").addEventListener("click", () => {
    if (!entries.has(key.value)) return;
    chosenKey = key.value;
    confirmation.hidden = false;
    sync();
    byId("cancel").focus();
  });
  byId("cancel").addEventListener("click", () => {
    chosenKey = null;
    confirmation.hidden = true;
    sync();
    byId("delete").focus();
  });
  byId("confirm").addEventListener("click", () => {
    if (chosenKey === key.value) run("delete");
  });
}
