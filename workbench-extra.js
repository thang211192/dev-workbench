import { extraTools } from "./workbench-extra-catalog.js";
import { extraExamples, extraFields, extraNotes } from "./workbench-extra-fields.js";
import { inspectPage } from "./workbench-page.js";
import { injectConsoleMonitor } from "./console-monitor.js";
import { blocker, checkLinks, checkRedirect, checkSitemap, fetchArticle, fetchWithLimit, httpUrl, requestOptions } from "./workbench-network.js";

const copy = {
  vi: { run: "Chạy", scan: "Quét", send: "Gửi yêu cầu", start: "Bắt đầu", read: "Đọc kết quả", stop: "Dừng và đặt lại",
    closed: "Đóng", cancel: "Hủy", confirm: "Xác nhận", clear: "Xóa", copy: "Sao chép", example: "Ví dụ", save: "Tải xuống", output: "Kết quả",
    busy: "Đang xử lý…", done: "Đã cập nhật kết quả.", empty: "Chưa có dữ liệu để hiển thị.", failed: "Không thể hoàn thành. Hãy kiểm tra dữ liệu, quyền hoặc kết nối rồi thử lại.",
    invalid: "Dữ liệu đầu vào không hợp lệ hoặc vượt giới hạn.", timeout: "Đã hết thời gian xử lý.", canceled: "Đã hủy.",
    copied: "Đã sao chép.", active: "Đang hoạt động trong tab này.", stopped: "Đã đặt lại trong tab này.",
    tab: "Hãy mở công cụ trên tab HTTP hoặc HTTPS.", mutate: "Yêu cầu này có thể thay đổi dữ liệu trên máy chủ. Gửi yêu cầu?",
    mock: "Áp dụng phản hồi giả trong tab kiểm thử này?", highlight: "Đánh dấu trên trang",
    jump: "Nhảy cấp đề mục", missing: "Thiếu dữ liệu", same: "Giống nhau", different: "Khác nhau", textOnly: "Tệp nhị phân. Dùng nút tải xuống.",
    limit: "Đầu ra đã đạt giới hạn hiển thị.", noChain: "Trình duyệt chưa cung cấp chi tiết cho toàn bộ chuỗi.",
    title: "Tiêu đề", description: "Sapo / mô tả", content: "Nội dung", author: "Tác giả", media: "Đa phương tiện",
    response: "Nội dung phản hồi",
    minify: "Nén mã", pasteCode: "Hãy dán mã nguồn hoặc URL cần nén.", codeMinified: "Đã nén mã.",
    codeLineBreaks: "Đã nén mã và giữ các dấu xuống dòng cần thiết.",
    codeInvalid: "Không thể nén. Hãy kiểm tra cú pháp và loại mã đã chọn.",
    codeLoading: "Đang tải mã nguồn…", codeFetchFailed: "Không thể tải mã từ URL này.",
    codePage: "URL trả về trang HTML. Hãy dùng link trực tiếp đến mã CSS hoặc JavaScript.",
    codeTooLarge: "Mã tải về vượt quá giới hạn 6 MB." },
  en: { run: "Run", scan: "Scan", send: "Send request", start: "Start", read: "Read results", stop: "Stop and reset",
    closed: "Close", cancel: "Cancel", confirm: "Confirm", clear: "Clear", copy: "Copy", example: "Example", save: "Download", output: "Results",
    busy: "Working…", done: "Results updated.", empty: "No data to display.", failed: "Could not finish. Check the input, permissions or connection and try again.",
    invalid: "Input is invalid or exceeds a limit.", timeout: "The operation timed out.", canceled: "Canceled.",
    copied: "Copied.", active: "Running in this tab.", stopped: "Reset in this tab.",
    tab: "Open this tool on an HTTP or HTTPS tab.", mutate: "This request may change server data. Send it?",
    mock: "Apply the mock response in this test tab?", highlight: "Highlight on the page",
    jump: "Skipped heading level", missing: "Missing data", same: "Same", different: "Different", textOnly: "Binary file. Use the download button.",
    limit: "Output reached the display limit.", noChain: "The browser did not provide details for the full chain.",
    title: "Title", description: "Standfirst / description", content: "Content", author: "Author", media: "Media",
    response: "Response body",
    minify: "Minify", pasteCode: "Paste source code or a URL to minify.", codeMinified: "Code minified.",
    codeLineBreaks: "Code minified with required line breaks preserved.",
    codeInvalid: "Could not minify the code. Check the syntax and selected code type.",
    codeLoading: "Downloading source code…", codeFetchFailed: "Could not download code from this URL.",
    codePage: "This URL returned an HTML page. Use a direct CSS or JavaScript URL.",
    codeTooLarge: "The downloaded source exceeds the 6 MB limit." }
};
const group = {
  NET: ["API & Debug", "API & Debug"],
  SEO: ["SEO & hiệu năng", "SEO & Performance"],
  DATA: ["Tiện ích dữ liệu", "Data"],
  NEWS: ["Báo điện tử", "News"]
};
const pageTools = new Set(["NET-12", "NET-13", "SEO-02", "SEO-03", "SEO-04", "SEO-05", "SEO-06",
  "SEO-07", "SEO-08", "SEO-09", "SEO-11", "SEO-12", "NEWS-02", "NEWS-06"]);
const mainWorld = new Set(["NET-12", "NET-13", "NEWS-02"]);
const monitors = new Set(["NET-10", "NET-13", "SEO-08", "NEWS-02"]);
const readTools = new Set(["NET-10", "SEO-08", "NEWS-02"]);

function element(tag, value) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}

function button(fn, className) {
  const node = element("button");
  node.type = "button";
  if (className) node.className = className;
  if (fn) node.addEventListener("click", fn);
  return node;
}

function bounded(value, min, max, integer = false) {
  const number = Number(value);
  if (!String(value).trim() || !Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number))) {
    throw new RangeError();
  }
  return number;
}

async function readPage(tab, id, action, input, locale) {
  if (!tab?.id || !/^https?:\/\//i.test(tab.url ?? "")) throw new Error("tab");
  const target = { tabId: tab.id };
  if (id === "SEO-12") {
    await chrome.scripting.executeScript({ target, files: ["vendor/axe.min.js"] });
  }
  const results = await chrome.scripting.executeScript({ target, world: mainWorld.has(id) ? "MAIN" : "ISOLATED",
    func: inspectPage, args: [id, action, input, locale] });
  return results.find(item => item.frameId === 0)?.result;
}

function regexResult(input, signal) {
  return new Promise((resolve, reject) => {
    if (input.input.length > 200000 || input.pattern.length > 5000 || input.replacement.length > 5000) return reject(new RangeError());
    const worker = new Worker(chrome.runtime.getURL("workbench-regex-worker.js"));
    const finish = (callback, value) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
      worker.terminate();
      callback(value);
    };
    const timer = setTimeout(() => finish(reject, new Error("timeout")), 1000);
    const abort = () => finish(reject, signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    worker.onmessage = ({ data }) => data ? finish(resolve, data) : finish(reject, new RangeError());
    worker.onerror = () => finish(reject, new RangeError());
    worker.postMessage(input);
  });
}

function qrCanvas(code) {
  const canvas = element("canvas");
  const size = code.getModuleCount();
  const scale = 6;
  canvas.width = canvas.height = (size + 8) * scale;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (code.isDark(row, col)) ctx.fillRect((col + 4) * scale, (row + 4) * scale, scale, scale);
    }
  }
  return canvas;
}

function renderDiff(parent, parts) {
  const pre = element("pre");
  for (const part of parts) {
    const span = element("span", (part.added || part.removed ? part.value.replace(/^(.+)/gm, part.added ? "+ $1" : "- $1") : part.value));
    if (part.added) span.className = "extra-diff-add";
    if (part.removed) span.className = "extra-diff-remove";
    pre.append(span);
  }
  parent.append(pre);
  return pre.textContent;
}

function isCodeUrl(value) {
  return /^https?:\/\/\S+$/i.test(value.trim());
}

async function runMinifier(source, type, signal, locale) {
  if (!source.trim()) return { value: null, statusKey: "pasteCode" };
  let codeType;
  if (isCodeUrl(source)) {
    try {
      const url = httpUrl(source.trim());
      const { response, body, truncated } = await fetchWithLimit(url, {}, signal, 8000, 6000000);
      if (!response.ok) {
        return { value: null, status: `${copy[locale].codeFetchFailed} (HTTP ${response.status})` };
      }
      if (truncated) return { value: null, statusKey: "codeTooLarge" };
      const mime = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
      if (mime === "text/html" || mime === "application/xhtml+xml" ||
        /^\s*<(?:!doctype\s+html\b|html\b)/i.test(body)) {
        return { value: null, statusKey: "codePage" };
      }
      const path = new URL(response.url || url.href).pathname;
      if (mime === "text/css") codeType = "css";
      else if (/\/(?:x-)?(?:java|ecma)script$/.test(mime ?? "")) codeType = "js";
      else if (/\.css$/i.test(path)) codeType = "css";
      else if (/\.[cm]?js$/i.test(path)) codeType = "js";
      source = body;
    } catch (error) {
      signal.throwIfAborted();
      if (error.name === "TimeoutError") throw error;
      return { value: null, statusKey: "codeFetchFailed" };
    }
  }
  try {
    let value;
    if ((codeType ?? type) === "js") {
      const { minify } = await import("./vendor/terser.js");
      signal.throwIfAborted();
      ({ code: value } = await minify(source, { compress: false, mangle: false, format: { comments: false } }));
    } else {
      const { minifyCss } = await import("./workbench-data.js");
      signal.throwIfAborted();
      value = minifyCss(source);
    }
    const statusKey = /[\r\n\u2028\u2029]/.test(value) ? "codeLineBreaks" : "codeMinified";
    return { value: value || null, statusKey, codeType };
  } catch {
    signal.throwIfAborted();
    return { value: null, statusKey: "codeInvalid" };
  }
}

async function runData(id, input, signal, locale) {
  if (id === "DATA-08") return { value: await regexResult(input, signal) };
  const source = input.input ?? "";
  if (source.length > 6000000 || (input.target?.length ?? 0) > 6000000) throw new RangeError();
  if (id === "DATA-15") return runMinifier(source, input.type, signal, locale);
  const data = await import("./workbench-data.js");
  signal.throwIfAborted();
  try {
    switch (id) {
      case "DATA-02": return { value: data.formatHtml(source, input.mode === "minify") };
      case "DATA-03": return { value: data.formatCss(source, input.mode === "minify") };
      case "DATA-04": {
        if (input.file?.size > 4 * 1024 * 1024) throw new RangeError();
        if (input.mode === "encode") {
          const bytes = input.file ? new Uint8Array(await input.file.arrayBuffer()) : new TextEncoder().encode(source);
          return { value: data.encodeBase64(bytes) };
        }
        const bytes = data.decodeBase64(input.file ? await input.file.text() : source);
        let value;
        try { value = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
        catch { value = copy[locale].textOnly; }
        return { value, files: [["decoded.bin", new Blob([bytes])]] };
      }
      case "DATA-05": {
        const codec = input.mode === "encode" ? (input.type === "url" ? encodeURI : encodeURIComponent) :
          (input.type === "url" ? decodeURI : decodeURIComponent);
        return { value: codec(source) };
      }
      case "DATA-06": return { value: data.timestamp(source.trim(), input.unit, input.zone.trim(), locale) };
      case "DATA-07": {
        const parts = data.diffLines(source, input.target, { ignoreWhitespace: input.ignore, timeout: 300 });
        if (!parts) throw new Error("timeout");
        return { diff: parts };
      }
      case "DATA-09": return { value: Array.from({ length: bounded(input.count, 1, 500, true) }, () => crypto.randomUUID()).join("\n") };
      case "DATA-10": return { value: data.convertText(source, input.mode) };
      case "DATA-11": return { value: data.convertTable(source, input.from, input.to) };
      case "DATA-12": {
        const factors = { px: 1, rem: bounded(input.root, 0.001, 100000), em: bounded(input.parent, 0.001, 100000),
          vw: bounded(input.width, 0.001, 100000) / 100, vh: bounded(input.height, 0.001, 100000) / 100 };
        const value = bounded(input.value, -1e12, 1e12) * factors[input.from] / factors[input.to];
        return { value: Number(value.toPrecision(12)) + input.to };
      }
      case "DATA-13": {
        const code = data.generateQr(source);
        const canvas = qrCanvas(code);
        const png = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
        return { canvas, files: [["qr.png", png], ["qr.svg", new Blob([code.createSvgTag(6, 24)], { type: "image/svg+xml" })]] };
      }
      case "DATA-14": {
        const parts = source.trim().split(".");
        if (parts.length !== 3 || (parts[2] && !/^[\w-]+$/.test(parts[2]))) throw new RangeError();
        const [header, payload] = parts.slice(0, 2).map(part =>
          JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(data.decodeBase64(part, true))));
        return { value: { header, payload } };
      }
      case "NEWS-05": {
        const { html, counts } = data.cleanHtml(source, input.images, input.frames, input.removeEmbedded);
        const status = locale === "vi"
          ? `Đã bỏ ${counts.removed} thẻ, ${counts.attributes} thuộc tính. Phát hiện ${counts.embedded} ảnh base64.`
          : `Removed ${counts.removed} elements and ${counts.attributes} attributes. Found ${counts.embedded} base64 images.`;
        return { value: html, status, files: [["clean.html", new Blob([html], { type: "text/plain;charset=utf-8" })]] };
      }
    }
  } catch (error) {
    if (error.message === "timeout") throw error;
    throw new RangeError();
  }
}

async function execute(id, action, input, tab, locale, signal, permission) {
  if (id.startsWith("DATA-") || id === "NEWS-05") return runData(id, input, signal, locale);
  if (id === "NET-02") {
    const request = requestOptions(input);
    const start = performance.now();
    const result = await fetchWithLimit(request.url, request.options, signal, bounded(input.timeout, 1, 60000, true), 524288);
    const elapsed = Math.round(performance.now() - start);
    let body = result.body;
    let isJson = false;
    if (!result.truncated) {
      await import("./json-engine.js");
      const engine = globalThis.devWorkbenchJsonEngine;
      try {
        body = engine.format(engine.tokenize(body), 2);
        isJson = true;
      } catch {}
    }
    return { value: { url: request.url.href, status: result.response.status, ms: elapsed,
      headers: Object.fromEntries(result.response.headers), format: isJson ? "JSON" : "text", truncated: result.truncated }, body };
  }
  if (id === "NET-10") {
    if (!tab?.url || !/^https?:\/\//i.test(tab.url)) throw new Error("tab");
    const value = await blocker(tab.id, new URL(tab.url).origin, input, action);
    return action === "stop" ? { statusKey: "stopped" } : { value };
  }
  if (id === "NET-11") {
    const observed = await permission;
    signal.throwIfAborted();
    const value = await checkRedirect(input.url, signal, observed);
    return { value, statusKey: value.redirected && !value.redirects.length ? "noChain" : "done" };
  }
  if (id === "NET-13" && action === "start") {
    input.url = httpUrl(input.url, tab?.url).href;
    input.status = bounded(input.status, 200, 599, true);
    input.delay = bounded(input.delay, 0, 30000, true);
    if ((input.body && [204, 205, 304].includes(input.status)) || !input.contentType.trim()) throw new RangeError();
    new Headers({ "Content-Type": input.contentType });
  }
  if (id === "SEO-10") return { value: await checkSitemap(input.site, input.sitemap, signal) };
  if (id === "NEWS-07") {
    const [{ diffLines }, first, second] = await Promise.all([
      import("./workbench-data.js"), fetchArticle(input.url, signal), fetchArticle(input.target, signal)
    ]);
    return { comparison: Object.keys(first).map(key => ({
      key, missing: [!first[key], !second[key]], same: first[key] === second[key],
      diff: diffLines(first[key], second[key], { timeout: 150 }) ?? [
        { value: first[key], removed: true }, { value: second[key], added: true }
      ]
    })) };
  }
  const value = await readPage(tab, id, action, input, locale);
  if (id === "SEO-06") return { value: await checkLinks(value, signal, locale) };
  if (action === "stop") return { statusKey: "stopped" };
  if (action === "start" && id !== "NEWS-02") return { statusKey: "active" };
  return { value };
}

function download(name, blob) {
  const url = URL.createObjectURL(blob);
  const anchor = element("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function openTool(tool, locale) {
  const [id, vi, en] = tool;
  const autoScan = id === "SEO-05";
  const autoConsole = id === "NET-05";
  const label = copy[locale];
  const local = (a, b) => locale === "vi" ? a : b;
  const tabPromise = chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => tab).catch(() => null);
  const dialog = element("dialog");
  dialog.className = "extra-dialog";
  dialog.dataset.extraTool = id;
  dialog.setAttribute("aria-labelledby", "extra-title");
  const title = element("h2", local(vi, en));
  title.id = "extra-title";
  const close = button(() => dialog.close());
  close.textContent = label.closed;
  const header = element("header");
  header.append(title, close);
  const form = element("form");
  form.noValidate = true;
  const controls = new Map();
  for (const field of extraFields[id] ?? []) {
    const node = element(field.type === "textarea" ? "textarea" : field.choices ? "select" : "input");
    node.name = field.key;
    node.autocomplete = "off";
    node.spellcheck = false;
    if (node.tagName === "INPUT") node.type = field.type;
    if (field.type === "number") node.step = "any";
    for (const [value, vi, en] of field.choices ?? []) {
      const option = element("option", local(vi, en));
      option.value = value;
      node.append(option);
    }
    if (field.type === "checkbox") node.checked = Boolean(field.value);
    else node.value = field.value;
    const wrapper = element("label");
    if (field.type === "checkbox") wrapper.className = "extra-check";
    wrapper.append(element("span", local(field.vi, field.en)), node);
    form.append(wrapper);
    controls.set(field.key, { node, field });
  }
  const actions = element("div");
  actions.className = "extra-actions";
  const primary = button(null, "extra-primary");
  primary.type = "submit";
  primary.textContent = id === "DATA-15" ? label.minify
    : monitors.has(id) ? label.start : id === "NET-02" ? label.send : pageTools.has(id) ? label.scan : label.run;
  const cancel = button(() => job?.abort());
  cancel.textContent = label.cancel;
  cancel.disabled = true;
  if (!autoScan && !autoConsole) actions.append(primary);
  if (readTools.has(id)) addAction(label.read, () => run("read"));
  if (monitors.has(id)) addAction(label.stop, () => run("stop"));
  if (extraExamples[id]) addAction(label.example, () => {
    for (const [key, value] of Object.entries(extraExamples[id])) {
      controls.get(key).node.value = value;
    }
  });
  if (controls.size) addAction(label.clear, clear);
  actions.append(cancel);
  form.append(actions);
  const status = element("p");
  status.className = "extra-status";
  status.setAttribute("role", "status");
  const region = element("section");
  region.hidden = true;
  region.setAttribute("aria-label", label.output);
  const resultContent = element("div");
  const resultActions = element("div");
  resultActions.className = "extra-actions";
  region.append(element("h3", label.output), resultContent, resultActions);
  const note = extraNotes[id];
  const help = note ? element("p", local(...note)) : null;
  if (help) help.className = "extra-note";
  const approval = element("section");
  approval.hidden = true;
  approval.setAttribute("aria-labelledby", "extra-confirm-question");
  dialog.append(header, ...(help ? [help] : []), form, approval, status, region);
  document.body.append(dialog);
  form.addEventListener("submit", event => {
    event.preventDefault();
    run(monitors.has(id) ? "start" : "scan");
  });
  if (id === "DATA-15") {
    const source = controls.get("input").node;
    source.addEventListener("input", event => {
      if (event.inputType === "insertFromPaste" && isCodeUrl(source.value)) form.requestSubmit();
    });
  }
  let job;
  dialog.addEventListener("close", () => {
    job?.abort();
    dialog.remove();
  });
  dialog.showModal();
  if (autoScan || autoConsole) run("scan");
  tabPromise.then(tab => {
    if (!dialog.open || job || !tab?.url || !/^https?:\/\//i.test(tab.url)) return;
    const defaultKey = id === "SEO-10" ? "site" : id === "NET-11" || id === "NEWS-07" ? "url" : null;
    if (defaultKey && !controls.get(defaultKey).node.value) controls.get(defaultKey).node.value = tab.url;
  });

  function addAction(text, handler) {
    const action = button(handler);
    action.textContent = text;
    actions.append(action);
  }

  function clear() {
    for (const { node, field } of controls.values()) {
      if (field.type === "checkbox") node.checked = Boolean(field.value);
      else node.value = field.value;
    }
    region.hidden = true;
    resultContent.replaceChildren();
    resultActions.replaceChildren();
    status.textContent = "";
  }

  async function run(action, approvedInput) {
    if (job || !approval.hidden) return;
    const input = approvedInput ?? Object.fromEntries([...controls].map(([key, { node, field }]) => [
      key, field.type === "checkbox" ? node.checked : field.type === "file" ? node.files[0] : node.value
    ]));
    const needsMutationApproval = id === "NET-02" && !["GET", "HEAD", "OPTIONS"].includes(input.method);
    const needsMockApproval = id === "NET-13" && action === "start";
    if (!approvedInput && (needsMutationApproval || needsMockApproval)) {
      form.inert = true;
      approval.hidden = false;
      const question = element("p", needsMutationApproval ? label.mutate : label.mock);
      question.id = "extra-confirm-question";
      const finish = () => {
        approval.hidden = true;
        approval.replaceChildren();
        form.inert = false;
        primary.focus();
      };
      const approve = button(() => { finish(); run(action, input); }, "extra-primary");
      approve.textContent = label.confirm;
      const dismiss = button(finish);
      dismiss.textContent = label.cancel;
      const choice = element("div");
      choice.className = "extra-actions";
      choice.append(dismiss, approve);
      approval.replaceChildren(question, choice);
      dismiss.focus();
      return;
    }
    const active = new AbortController();
    job = active;
    status.textContent = id === "DATA-15" && isCodeUrl(input.input) ? label.codeLoading : label.busy;
    region.hidden = true;
    resultContent.replaceChildren();
    resultActions.replaceChildren();
    const lock = [...form.querySelectorAll("button,input,select,textarea")];
    lock.forEach(node => { node.disabled = node !== cancel || action === "start" || action === "stop"; });
    try {
      if (id === "NET-11") httpUrl(input.url);
      const permission = id === "NET-11" ? chrome.permissions.request({ permissions: ["webRequest"] }).catch(() => false) : false;
      const tab = await tabPromise;
      active.signal.throwIfAborted();
      if (id === "NET-05") {
        if (!tab?.id || !/^https?:\/\//i.test(tab.url ?? "")) throw new Error("tab");
        const settings = await chrome.storage.local.get({ consoleMonitorSection: "console", consoleMonitorSameHost: true });
        active.signal.throwIfAborted();
        await injectConsoleMonitor(tab.id, locale, false, {
          section: settings.consoleMonitorSection, sameHost: settings.consoleMonitorSameHost
        });
        dialog.close();
        window.close();
        return;
      }
      const result = await execute(id, action, input, tab, locale, active.signal, permission);
      active.signal.throwIfAborted();
      if (result.codeType) controls.get("type").node.value = result.codeType;
      status.textContent = result.status ?? label[result.statusKey ?? "done"];
      renderResult(result, tab);
    } catch (error) {
      status.textContent = active.signal.aborted ? label.canceled : error instanceof RangeError ? label.invalid :
        error.name === "TimeoutError" || error.message === "timeout" ? label.timeout : error.message === "tab" ? label.tab : label.failed;
    } finally {
      lock.forEach(node => { node.disabled = node === cancel; });
      if (autoScan || autoConsole) form.remove();
      job = null;
    }
  }

  function renderResult(result, tab) {
    const { value, canvas, diff, comparison, files } = result;
    let clipboard = "";
    region.hidden = false;
    if (value === undefined && (result.statusKey === "active" || result.statusKey === "stopped")) {
      region.hidden = true;
      return;
    }
    if (canvas) {
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", local("Mã QR đã tạo", "Generated QR code"));
      resultContent.append(canvas);
    } else if (diff) {
      clipboard = renderDiff(resultContent, diff);
    } else if (comparison) {
      clipboard = comparison.map(item => {
        const section = element("details");
        const completeness = item.missing.some(Boolean)
          ? label.missing + " (" + item.missing.map((empty, index) => empty ? (index + 1) : "").filter(Boolean).join(", ") + ")"
          : item.same ? label.same : label.different;
        const summary = label[item.key] + " · " + completeness;
        section.append(element("summary", summary));
        resultContent.append(section);
        return summary + "\n" + renderDiff(section, item.diff);
      }).join("\n\n");
    } else if (value == null || (Array.isArray(value) && !value.length)) {
      resultContent.append(element("p", label.empty));
    } else if (id === "SEO-03") {
      const list = element("ol");
      list.className = "extra-headings";
      for (const heading of value) {
        const item = element("li");
        item.style.marginInlineStart = (heading.level - 1) * 10 + "px";
        const highlight = button(async () => {
          try {
            if (!await readPage(tab, id, "highlight", heading, locale)) throw new Error();
            dialog.close();
            window.close();
          } catch { status.textContent = label.failed; }
        });
        const title = `H${heading.level} ${heading.text}` + (heading.jump ? " · " + label.jump : "");
        highlight.textContent = title;
        highlight.setAttribute("aria-label", label.highlight + " · " + title);
        item.append(highlight);
        list.append(item);
        clipboard += title + "\n";
      }
      resultContent.append(list);
    } else if (id === "SEO-05") {
      clipboard = JSON.stringify(value, null, 2);
      for (const card of value) {
        const preview = element("article");
        preview.className = "extra-preview";
        preview.append(element("small", card.platform), element("strong", card.title), element("p", card.description), element("small", card.url));
        if (card.image) {
          const image = element("img");
          image.alt = card.title;
          image.referrerPolicy = "no-referrer";
          image.addEventListener("error", () => { status.textContent = label.failed; });
          image.src = card.image;
          preview.append(image);
        }
        resultContent.append(preview);
      }
    } else {
      clipboard = typeof value === "string" ? value : JSON.stringify(value, null, 2);
      resultContent.append(element("pre", clipboard.slice(0, 200000)));
      if (result.body !== undefined) {
        clipboard += "\n\n" + result.body;
        resultContent.append(element("h3", label.response), element("pre", result.body.slice(0, 200000)));
      }
      if (clipboard.length > 200000) resultContent.append(element("p", label.limit));
    }
    if (clipboard) {
      const copyResult = button(async () => {
        try {
          await navigator.clipboard.writeText(clipboard);
          status.textContent = label.copied;
        } catch { status.textContent = label.failed; }
      });
      copyResult.textContent = label.copy;
      resultActions.append(copyResult);
    }
    const downloads = files ?? (clipboard && (id === "SEO-12" || clipboard.length > 200000)
      ? [[id.toLowerCase() + (typeof value === "object" && result.body === undefined ? ".json" : ".txt"),
        new Blob([clipboard], { type: "text/plain;charset=utf-8" })]] : []);
    for (const [name, blob] of downloads) {
      if (!blob) continue;
      const save = button(() => download(name, blob));
      save.textContent = label.save + " " + name;
      resultActions.append(save);
    }
  }
}

export function setupExtraTools(language) {
  const grid = document.querySelector(".tool-grid");
  return extraTools.map(tool => {
    const [id, titleVi, titleEn, summaryVi, summaryEn] = tool;
    const card = button(() => openTool(tool, language.value), "tool-card extra-card");
    card.id = "extra-" + id;
    const title = element("strong");
    const summary = element("small");
    const content = element("span");
    content.className = "tool-copy";
    content.append(title, summary);
    const symbol = element("span");
    symbol.className = "tool-arrow";
    symbol.setAttribute("aria-hidden", "true");
    card.append(content, symbol);
    const translate = () => {
      title.textContent = language.value === "vi" ? titleVi : titleEn;
      summary.textContent = language.value === "vi" ? summaryVi : summaryEn;
    };
    translate();
    language.addEventListener("change", translate);
    grid.append(card);
    return [id, "#" + card.id, ...group[id.slice(0, id.indexOf("-"))], titleVi, titleEn, summaryVi, summaryEn];
  });
}
