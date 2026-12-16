import { activeWebTab } from "./workbench-tab.js";

export const liveJsCopy = {
  vi: {
    liveJsTitle: "JavaScript trực tiếp", liveJsSummary: "Chạy một đoạn JavaScript trên tab hiện tại",
    liveJsSource: "JavaScript", liveJsRun: "Chạy một lần", liveJsResult: "Kết quả",
    liveJsNote: "Chỉ chạy mã bạn tin cậy trên trang được phép thử. Tải lại trang để bỏ thay đổi DOM tạm thời."
  },
  en: {
    liveJsTitle: "Live JS Editor", liveJsSummary: "Run a JavaScript snippet on the current tab",
    liveJsSource: "JavaScript", liveJsRun: "Run once", liveJsResult: "Result",
    liveJsNote: "Run trusted code on a page you’re allowed to test. Reload to discard temporary DOM changes."
  }
};

const messages = {
  vi: {
    loading: "Đang xác định trang hiện tại…", unavailable: "Bật Cho phép tập lệnh người dùng trong trang chi tiết tiện ích và mở lại công cụ. Nếu không có tùy chọn này, dùng Snippets trong DevTools.",
    unsupported: "Hãy mở trang HTTP/HTTPS có thể truy cập.", ready: "Nhập đoạn mã để chạy trong khung chính.",
    empty: "Hãy nhập JavaScript.", running: "Đang chạy…", success: "Đã chạy đoạn mã.",
    failed: "Không thể chạy đoạn mã. Kiểm tra quyền, lỗi cú pháp hoặc mở lại công cụ nếu trang đã đổi.",
    thrown: "Đoạn mã báo lỗi:", noValue: "Không có giá trị trả về.", truncated: "… (đã rút gọn)"
  },
  en: {
    loading: "Identifying the current document…", unavailable: "Enable Allow User Scripts in the extension details and reopen the tool. If this setting is unavailable, use DevTools Snippets.",
    unsupported: "Open an accessible HTTP/HTTPS page.", ready: "Enter a snippet to run in the main frame.",
    empty: "Enter JavaScript.", running: "Running…", success: "Snippet ran.",
    failed: "Could not run the snippet. Check site access and syntax, or reopen the tool if the page has changed.",
    thrown: "The snippet threw an error:", noValue: "No return value.", truncated: "… (truncated)"
  }
};

const resultLimit = 4000;

// The value of the snippet's last expression is structured-cloned by the browser; show a bounded text preview.
export function describeResult(value, copy) {
  if (value === undefined) return copy.noValue;
  let text;
  try {
    text = typeof value === "string" ? JSON.stringify(value) : JSON.stringify(value, null, 2);
  } catch {
    text = undefined;
  }
  text ??= String(value);
  return text.length > resultLimit ? text.slice(0, resultLimit) + copy.truncated : text;
}

// Edge/Chrome resolve userScripts.execute with result null and no error when a snippet throws.
// A prelude in the same USER_SCRIPT world records uncaught errors; a second call reads them and removes the listeners.
const errorPrelude = `(() => {
  const old = globalThis.__devWorkbenchLiveJs;
  if (old) { removeEventListener("error", old.onError); removeEventListener("unhandledrejection", old.onReject); }
  const session = { errors: [] };
  session.onError = event => session.errors.push(String(event.error?.stack ?? event.message));
  session.onReject = event => session.errors.push(String(event.reason?.stack ?? event.reason));
  addEventListener("error", session.onError);
  addEventListener("unhandledrejection", session.onReject);
  globalThis.__devWorkbenchLiveJs = session;
})();`;
const errorCollector = `(() => {
  const session = globalThis.__devWorkbenchLiveJs;
  if (!session) return [];
  removeEventListener("error", session.onError);
  removeEventListener("unhandledrejection", session.onReject);
  delete globalThis.__devWorkbenchLiveJs;
  return [...new Set(session.errors)].slice(0, 5);
})()`;

function getExecutor() {
  try {
    return typeof chrome.userScripts?.execute === "function" ? chrome.userScripts : null;
  } catch {
    return null;
  }
}

export function setupLiveJsEditor(language) {
  const view = document.querySelector("#live-js-view");
  const open = document.querySelector('[data-tool="live-js"]');
  const form = view.querySelector("form");
  const source = view.querySelector("textarea");
  const run = form.querySelector("button");
  const status = view.querySelector("[role=status]");
  const scope = view.querySelector("output");
  const resultBox = view.querySelector("[data-result]");
  const resultText = resultBox.querySelector("pre");
  let target;
  let busy = false;
  let state = "loading";
  let outcome;

  function report(next) {
    state = next;
    const copy = messages[language.value];
    status.textContent = copy[state];
    run.disabled = busy || !target;
    resultBox.hidden = !outcome;
    if (outcome) resultText.textContent = outcome.error !== undefined
      ? copy.thrown + "\n" + outcome.error : describeResult(outcome.value, copy);
  }

  open.addEventListener("click", async () => {
    if (busy) return;
    target = undefined;
    outcome = undefined;
    scope.textContent = "";
    source.value = "";
    busy = true;
    report("loading");
    let next = "failed";
    try {
      const tab = await activeWebTab();
      if (!tab) { next = "unsupported"; return; }
      if (!getExecutor()) { next = "unavailable"; return; }
      const [document] = await chrome.scripting.executeScript({
        target: { tabId: tab.id }, func: () => location.href
      });
      if (!document?.documentId || document.result !== tab.url) return;
      const url = new URL(tab.url);
      scope.textContent = url.origin + url.pathname;
      target = { tabId: tab.id, documentIds: [document.documentId] };
      next = "ready";
    } catch {
      next = "failed";
    } finally {
      busy = false;
      report(next);
    }
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !target) return;
    const code = source.value.trim();
    if (!code) { report("empty"); return; }
    const executor = getExecutor();
    if (!executor) { target = undefined; report("unavailable"); return; }
    busy = true;
    outcome = undefined;
    report("running");
    let next = "failed";
    try {
      const [result] = await executor.execute({ target, js: [{ code: errorPrelude }, { code }], world: "USER_SCRIPT" });
      let errors = [];
      try {
        const [collected] = await executor.execute({ target, js: [{ code: errorCollector }], world: "USER_SCRIPT" });
        if (Array.isArray(collected?.result)) errors = collected.result;
      } catch {}
      if (result?.error !== undefined) errors.unshift(String(result.error));
      if (errors.length) outcome = { error: errors.join("\n\n") };
      else if (result) {
        outcome = { value: result.result };
        next = "success";
      }
    } catch {
      next = "failed";
    } finally {
      busy = false;
      report(next);
    }
  });
  language.addEventListener("change", () => report(state));
}
