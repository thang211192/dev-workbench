export async function injectConsoleMonitor(tabId, language, resume, preferences) {
  const [injection] = await chrome.scripting.executeScript({
    target: { tabId }, files: ["json-engine.js", "json-tree.js"]
  });
  return chrome.scripting.executeScript({
    target: { tabId, documentIds: [injection.documentId] },
    func: openConsoleMonitor, args: [language, resume, preferences]
  });
}

export function openConsoleMonitor(language, resume = false, preferences = {}) {
  const existing = globalThis.devWorkbenchConsoleMonitor;
  if (resume && existing) return;
  if (existing?.show(language)) return;

  const labels = {
    vi: {
      title: "Theo dõi Console & API", starting: "Đang kết nối…", live: "Đang ghi",
      failed: "Không thể kết nối để theo dõi tab này.", stopped: "Đã ngắt theo dõi.",
      clear: "Xóa log", close: "Đóng", minimize: "Thu gọn", expand: "Mở bảng",
      empty: "Chưa có log.", all: "Tất cả", filter: "Mức log", resource: "Không tải được tài nguyên",
      log: "Log", info: "Thông tin", debug: "Debug", warning: "Cảnh báo", error: "Lỗi",
      section: "Chế độ theo dõi", clearApi: "Xóa yêu cầu", emptyApi: "Chưa có yêu cầu Fetch/XHR.",
      noMatches: "Không có yêu cầu khớp bộ lọc.", urlFilter: "Lọc theo URL",
      sameHost: "Chỉ tên miền hiện tại", pending: "Đang chờ", copy: "Sao chép URL",
      copied: "Đã sao chép URL.", copyFailed: "Không thể sao chép URL.",
      response: "Phản hồi", openResponse: "Mở phản hồi", closeResponse: "Thu gọn phản hồi",
      waitingResponse: "Đang chờ phản hồi hoàn tất…", loadingResponse: "Đang đọc phản hồi…",
      unavailableResponse: "Trình duyệt không còn nội dung phản hồi cho yêu cầu này.",
      externalResponse: "Chỉ có thể xem nội dung phản hồi cùng origin với trang.",
      binaryResponse: "Phản hồi nhị phân không có bản xem dạng văn bản.",
      emptyResponse: "Phản hồi không có nội dung.", truncatedResponse: "Chỉ hiển thị 100.000 ký tự đầu."
    },
    en: {
      title: "Console & API Monitor", starting: "Connecting…", live: "Recording",
      failed: "Could not connect to monitor this tab.", stopped: "Monitoring disconnected.",
      clear: "Clear logs", close: "Close", minimize: "Minimize", expand: "Open panel",
      empty: "No log entries.", all: "All", filter: "Log level", resource: "Failed to load resource",
      log: "Log", info: "Info", debug: "Debug", warning: "Warning", error: "Error",
      section: "Monitor view", clearApi: "Clear requests", emptyApi: "No Fetch/XHR requests yet.",
      noMatches: "No requests match the filters.", urlFilter: "Filter by URL",
      sameHost: "Current hostname only", pending: "Pending", copy: "Copy URL",
      copied: "URL copied.", copyFailed: "Could not copy the URL.",
      response: "Response", openResponse: "Open response", closeResponse: "Collapse response",
      waitingResponse: "Waiting for the response to finish…", loadingResponse: "Reading the response…",
      unavailableResponse: "The browser no longer has the response body for this request.",
      externalResponse: "Response previews are available for the page’s own origin.",
      binaryResponse: "This binary response has no text preview.",
      emptyResponse: "The response body is empty.", truncatedResponse: "Showing the first 100,000 characters."
    }
  };
  const levels = ["all", "log", "info", "debug", "warning", "error"];
  function element(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  let locale = language === "en" ? "en" : "vi";
  let state = "starting";
  let section = preferences.section === "api" ? "api" : "console";
  const entries = [];
  const apiEntries = new Map();
  const apiRows = new Map();
  let selectedResponse;
  let responseSelection = 0;
  const host = element("div");
  host.dataset.devWorkbenchOverlay = "console-monitor";
  host.style.cssText = "all:initial!important;position:fixed!important;inset:auto 12px 12px auto!important;z-index:2147483647!important;display:block!important";
  const root = host.attachShadow({ mode: "open" });
  const style = element("style");
  style.textContent = `
    .panel{
      --workbench-bg:#f8f4fa;--workbench-surface:#fff;--workbench-text:#352048;
      --workbench-muted:#695478;--workbench-border:#e9d9f2;--workbench-accent:#6d35a8;
      --workbench-lilac:#f0e6fc;--workbench-hover:#fdf8ff;--workbench-focus:#b94498;
      box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 24px);
      overflow:auto;color-scheme:light;background:var(--workbench-bg);color:var(--workbench-text);
      border:1px solid var(--workbench-border);border-radius:16px;
      box-shadow:0 8px 30px #35204840;font:13px/1.45 "Segoe UI",sans-serif}
    .panel.compact{width:max-content;max-width:calc(100vw - 24px)}
    header,.toolbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px}
    header{background:linear-gradient(112deg,#fbe1ef,#ebe1ff);border-bottom:1px solid var(--workbench-border)}
    h2{font-size:14px;font-weight:600;margin:0;margin-inline-end:auto}
    [role=status]{color:var(--workbench-muted);overflow-wrap:anywhere}
    .toolbar [role=status]{margin-inline-end:auto}
    button,select,input[type=search]{font:inherit;color:inherit;background:var(--workbench-surface);
      border:1px solid var(--workbench-border);border-radius:10px;padding:3px 7px}
    button{cursor:pointer}
    button:hover{background:var(--workbench-hover);border-color:#bd96e5}
    :focus-visible{outline:2px solid var(--workbench-focus);outline-offset:1px}
    .modes,.filters,.api-meta{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
    .modes button[aria-pressed=true]{background:var(--workbench-lilac);border-color:#bd96e5;color:var(--workbench-accent)}
    .filters{padding:0 10px 8px}
    .filters input[type=search]{box-sizing:border-box;min-width:120px;flex:1}
    .filters label{display:flex;align-items:center;gap:4px}
    .filters input[type=checkbox]{accent-color:var(--workbench-accent)}
    .api-meta button{margin-inline-start:auto;color:var(--workbench-accent)}
    button.api-url{width:100%;display:flex;align-items:baseline;gap:6px;text-align:start;color:inherit;
      background:none;border:0;padding:3px 0;white-space:normal;overflow-wrap:anywhere}
    .api-url::before{content:"";width:5px;height:5px;flex:0 0 auto;border:solid currentColor;
      border-width:0 1.5px 1.5px 0;transform:rotate(-45deg)}
    .api-url[aria-expanded=true]::before{transform:rotate(45deg)}
    .response{margin:5px 0 2px;padding:7px;background:var(--workbench-hover);color:var(--workbench-text);
      border:1px solid var(--workbench-border);border-radius:10px}
    .response h3{margin:0;font-size:12px}
    .response p{margin:4px 0 0}
    .response pre{max-height:185px;overflow:auto;overscroll-behavior:contain;margin:5px 0 0;
      white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.5 ui-monospace,Consolas,monospace}
    .dev-workbench-json-key,.dev-workbench-json-ellipsis{color:#6434a3}
    .dev-workbench-json-string{color:#a12668}
    .dev-workbench-json-number{color:#80511a}
    .dev-workbench-json-literal{color:#404f9d}
    .dev-workbench-json-toggle,.dev-workbench-json-value-toggle{display:inline-block;vertical-align:baseline;
      margin-inline-end:4px;color:var(--workbench-accent);line-height:1.2}
    .dev-workbench-json-toggle{padding:0 3px;background:none;border:0}
    .dev-workbench-json-toggle::before{content:"";display:inline-block;border-block:4px solid transparent;
      border-inline-start:6px solid currentColor}
    .dev-workbench-json-toggle[aria-expanded=true]::before{transform:rotate(90deg)}
    .dev-workbench-json-value-toggle{padding:0 4px;font-size:.9em}
    .dev-workbench-json-value-toggle::before{content:attr(aria-label)}
    .dev-workbench-json-children[hidden] + .dev-workbench-json-ellipsis::before,
    .dev-workbench-json-string-tail[hidden] + .dev-workbench-json-ellipsis::before{content:"…"}
    .copy-link{display:inline-grid;place-items:center;min-width:28px;min-height:26px}
    .copy-icon{position:relative;width:14px;height:15px}
    .copy-icon::before,.copy-icon::after{content:"";position:absolute;box-sizing:border-box;
      width:9px;height:11px;border:1px solid currentColor;border-radius:2px}
    .copy-icon::before{inset:0 auto auto 0}
    .copy-icon::after{inset:auto 0 0 auto;background:var(--workbench-surface)}
    .entry[data-result=ok]{color:#276245}
    .entry[data-result=pending]{color:#795014;background:#fff6df}
    .list{height:min(265px,40dvh);overflow:auto;overscroll-behavior:contain;margin:0;padding:0 8px 8px;list-style:none}
    .entry{margin:3px 0;padding:5px 7px;border:1px solid var(--workbench-border);
      border-inline-start:3px solid currentColor;border-radius:8px;
      color:var(--workbench-text);background:var(--workbench-surface);overflow-wrap:anywhere}
    .entry[data-level=info]{color:#245181;background:#edf5ff}
    .entry[data-level=debug]{color:#5c3b88;background:#f3ebfc}
    .entry[data-level=warning]{color:#795014;background:#fff6df}
    .entry[data-level=error],.entry[data-result=error]{color:#992b47;background:#fcecf1}
    .meta{font-size:11px}
    .message{font:12px/1.45 ui-monospace,Consolas,monospace;white-space:pre-wrap;margin:2px 0 0}
    .empty{padding:5px 10px;color:var(--workbench-muted)}
    [hidden]{display:none!important}
  `;
  const panel = element("section", "panel");
  panel.setAttribute("aria-labelledby", "console-title");
  const header = element("header");
  const title = element("h2");
  title.id = "console-title";
  function button(action) {
    const node = element("button");
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }
  const toggle = button(() => {
    setMinimized(!body.hidden);
    saveView();
  });
  toggle.setAttribute("aria-controls", "console-body");
  const close = button(() => dispose(true));
  header.append(title, toggle, close);
  const body = element("div");
  body.id = "console-body";
  const toolbar = element("div", "toolbar");
  const status = element("span");
  status.setAttribute("role", "status");
  const modes = element("div", "modes");
  modes.setAttribute("role", "group");
  const consoleMode = button(() => chooseSection("console"));
  consoleMode.textContent = "Console";
  const apiMode = button(() => chooseSection("api"));
  apiMode.textContent = "Fetch/XHR";
  modes.append(consoleMode, apiMode);
  const filter = element("select");
  for (const level of levels) {
    const option = element("option");
    option.value = level;
    filter.append(option);
  }
  filter.addEventListener("change", () => {
    render();
    saveView();
  });
  const clear = button(() => {
    if (state === "stopped" || state === "failed") resetSection(section);
    else post({ type: "clear", section });
  });
  toolbar.append(modes, status, filter, clear);
  const apiFilters = element("div", "filters");
  const query = element("input");
  query.type = "search";
  query.addEventListener("input", () => { renderApi(); saveView(); });
  const sameHost = element("input");
  sameHost.type = "checkbox";
  sameHost.checked = preferences.sameHost !== false;
  sameHost.addEventListener("change", () => {
    renderApi();
    saveView();
    chrome.storage.local.set({ consoleMonitorSameHost: sameHost.checked }).catch(() => {});
  });
  const sameHostLabel = element("span");
  const hostLabel = element("label");
  hostLabel.append(sameHost, sameHostLabel);
  apiFilters.append(query, hostLabel);
  const copyStatus = element("span");
  copyStatus.setAttribute("role", "status");
  copyStatus.hidden = true;
  apiFilters.append(copyStatus);
  const list = element("ol", "list");
  list.tabIndex = 0;
  const empty = element("p", "empty");
  const apiList = element("ol", "list");
  apiList.tabIndex = 0;
  apiList.setAttribute("aria-label", "Fetch/XHR");
  const apiEmpty = element("p", "empty");
  body.append(toolbar, empty, list, apiFilters, apiEmpty, apiList);
  panel.append(header, body);
  root.append(style, panel);
  document.documentElement.append(host);
  const port = chrome.runtime.connect({ name: "dev-workbench-console-monitor" });
  let closing = false;

  function post(message) {
    try { port.postMessage(message); } catch {}
  }

  function saveView() {
    post({ type: "view", minimized: body.hidden, level: filter.value, section,
      sameHost: sameHost.checked, query: query.value });
  }

  function chooseSection(next) {
    selectSection(next);
    saveView();
    chrome.storage.local.set({ consoleMonitorSection: section }).catch(() => {});
  }

  function selectSection(next) {
    section = next === "api" ? "api" : "console";
    const showingApi = section === "api";
    consoleMode.setAttribute("aria-pressed", String(!showingApi));
    apiMode.setAttribute("aria-pressed", String(showingApi));
    list.hidden = filter.hidden = showingApi;
    apiFilters.hidden = apiList.hidden = !showingApi;
    copyStatus.hidden = true;
    clear.textContent = labels[locale][showingApi ? "clearApi" : "clear"];
    empty.hidden = showingApi || Boolean(list.childElementCount);
    if (showingApi) renderApi();
    else apiEmpty.hidden = true;
  }

  function resetSection(target) {
    if (target === "api") {
      apiEntries.clear();
      selectedResponse = null;
      renderApi();
    } else {
      entries.length = 0;
      render();
    }
  }

  function createApiRow(entry) {
    const row = element("li", "entry");
    row.dataset.requestId = entry.id;
    const meta = element("div", "meta api-meta");
    const details = element("span");
    const copyLink = button(async event => {
      if (!event.isTrusted) return;
      let copied = false;
      try {
        await navigator.clipboard.writeText(entry.url);
        copied = true;
      } catch {
        const field = element("textarea");
        field.value = entry.url;
        field.style.cssText = "position:fixed;opacity:0";
        root.append(field);
        field.select();
        try { copied = document.execCommand("copy"); }
        catch {}
        finally { field.remove(); copyLink.focus(); }
      }
      copyStatus.textContent = labels[locale][copied ? "copied" : "copyFailed"];
      copyStatus.hidden = false;
    });
    copyLink.className = "copy-link";
    copyLink.setAttribute("aria-label", labels[locale].copy);
    copyLink.title = labels[locale].copy;
    const icon = element("span", "copy-icon");
    icon.setAttribute("aria-hidden", "true");
    copyLink.append(icon);
    const url = button(event => {
      if (!event.isTrusted) return;
      const previous = selectedResponse?.id;
      selectedResponse = previous === entry.id ? null : { id: entry.id, selection: ++responseSelection };
      if (previous != null && previous !== entry.id) updateApiRow(apiEntries.get(previous));
      updateApiRow(apiEntries.get(entry.id));
    });
    url.className = "api-url message";
    url.textContent = entry.url;
    const response = element("section", "response");
    response.id = "api-response-" + entry.id;
    const heading = element("h3");
    heading.id = response.id + "-title";
    heading.textContent = labels[locale].response;
    response.setAttribute("aria-labelledby", heading.id);
    url.setAttribute("aria-controls", response.id);
    const responseStatus = element("p");
    responseStatus.setAttribute("aria-live", "polite");
    const preview = element("pre");
    preview.tabIndex = 0;
    preview.setAttribute("aria-label", labels[locale].response);
    response.append(heading, responseStatus, preview);
    meta.append(details, copyLink);
    row.append(meta, url, response);
    const nodes = { row, details, url, response, responseStatus, preview };
    apiRows.set(entry.id, nodes);
    return nodes;
  }

  function updateApiRow(entry) {
    const matches = (!sameHost.checked || new URL(entry.url).hostname === location.hostname) &&
      entry.url.toLowerCase().includes(query.value.trim().toLowerCase());
    if (!matches) return;
    const existingRow = apiRows.get(entry.id);
    const nodes = existingRow ?? createApiRow(entry);
    const { row, details } = nodes;
    const result = entry.error || entry.status || labels[locale].pending;
    row.dataset.result = entry.error || entry.status >= 400 ? "error" : entry.status ? "ok" : "pending";
    details.textContent = `${entry.method} · ${entry.kind} · ${result}` +
      (entry.duration == null ? "" : ` · ${entry.duration} ms`);
    if (!existingRow) apiList.prepend(row);
    if (!existingRow || !nodes.response.hidden || selectedResponse?.id === entry.id) renderResponse(entry, nodes);
  }

  function renderResponse(entry, { url, response, responseStatus, preview }) {
    const selected = selectedResponse?.id === entry.id ? selectedResponse : null;
    const text = labels[locale];
    url.setAttribute("aria-expanded", String(Boolean(selected)));
    url.title = selected ? text.closeResponse : text.openResponse;
    response.hidden = !selected;
    if (!selected) {
      preview.replaceChildren();
      preview.renderedResponse = null;
      return;
    }
    const result = selected.preview;
    let message = "";
    let content = "";
    if (result?.state === "ready") {
      content = result.text;
      message = result.truncated ? text.truncatedResponse : "";
    } else if (result?.state === "empty") message = text.emptyResponse;
    else if (result?.state === "binary") message = text.binaryResponse;
    else if (result?.state === "unavailable" || entry.responseState === "unavailable" ||
      state === "stopped" || state === "failed") message = text.unavailableResponse;
    else if (entry.responseState === "external") message = text.externalResponse;
    else if (entry.responseState === "ready") {
      message = text.loadingResponse;
      if (!selected.requested) {
        selected.requested = true;
        post({ type: "response", id: entry.id, selection: selected.selection });
      }
    } else message = text.waitingResponse;
    responseStatus.textContent = message;
    responseStatus.hidden = !message;
    if (preview.renderedResponse !== result) {
      preview.renderedResponse = result;
      if (result?.json) {
        globalThis.devWorkbenchJsonTree.render(preview, content, { language: locale, collapseNested: true });
      } else {
        preview.textContent = content;
      }
    } else if (result?.json) {
      globalThis.devWorkbenchJsonTree.setLanguage(preview, locale);
    }
    preview.hidden = !content;
  }

  function renderApi() {
    apiRows.clear();
    apiList.replaceChildren();
    if (section === "api") for (const entry of apiEntries.values()) updateApiRow(entry);
    updateApiEmpty();
  }

  function updateApiEmpty() {
    apiEmpty.hidden = section !== "api" || Boolean(apiList.childElementCount);
    apiEmpty.textContent = labels[locale][apiEntries.size ? "noMatches" : "emptyApi"];
  }

  function setMinimized(minimized) {
    body.hidden = minimized;
    panel.classList.toggle("compact", minimized);
    toggle.textContent = labels[locale][minimized ? "expand" : "minimize"];
    toggle.setAttribute("aria-expanded", String(!minimized));
  }

  function render() {
    list.replaceChildren();
    appendEntries(entries, true);
  }

  function appendEntries(newEntries, follow) {
    for (const entry of newEntries) {
      if (filter.value !== "all" && filter.value !== entry.level) continue;
      const row = element("li", "entry");
      row.dataset.level = entry.level;
      row.entry = entry;
      const meta = element("div", "meta");
      const time = new Date(entry.time).toLocaleTimeString(locale, { hour12: false });
      const location = entry.url ? " · " + entry.url + (entry.line == null ? "" : ":" + (entry.line + 1)) : "";
      meta.textContent = time + " · " + labels[locale][entry.level] + location;
      const message = element("div", "message");
      message.textContent = entry.resource ? labels[locale].resource + ": " + entry.text : entry.text;
      row.append(meta, message);
      list.append(row);
    }
    empty.hidden = section !== "console" || Boolean(list.childElementCount);
    if (follow) list.scrollTop = list.scrollHeight;
  }

  function translate(nextLanguage) {
    locale = nextLanguage === "en" ? "en" : "vi";
    host.lang = locale;
    const text = labels[locale];
    title.textContent = text.title;
    close.textContent = text.close;
    status.textContent = text[state];
    empty.textContent = text.empty;
    filter.setAttribute("aria-label", text.filter);
    modes.setAttribute("aria-label", text.section);
    list.setAttribute("aria-label", "Console");
    query.setAttribute("aria-label", text.urlFilter);
    query.placeholder = text.urlFilter;
    sameHostLabel.textContent = `${text.sameHost} (${location.hostname})`;
    for (const option of filter.options) option.textContent = text[option.value];
    setMinimized(body.hidden);
    selectSection(section);
    render();
  }

  function languageChanged(changes, area) {
    if (area === "local" && changes.language) translate(changes.language.newValue);
  }

  function onPageHide() {
    dispose();
  }

  function dispose(stop = false) {
    removeEventListener("pagehide", onPageHide);
    chrome.storage.onChanged.removeListener(languageChanged);
    if (stop && (state === "live" || state === "starting")) {
      closing = true;
      post({ type: "stop" });
    } else {
      port.disconnect();
    }
    host.remove();
    delete globalThis.devWorkbenchConsoleMonitor;
  }

  port.onMessage.addListener(message => {
    if (message.dismiss) {
      dispose();
      return;
    }
    if (closing) {
      if (message.state === "stopped" || message.state === "failed") port.disconnect();
      return;
    }
    if (message.state) {
      state = message.state;
      status.textContent = labels[locale][state];
      const id = selectedResponse?.id;
      if (section === "api" && id != null && apiRows.has(id)) renderResponse(apiEntries.get(id), apiRows.get(id));
    }
    if (message.view) {
      filter.value = levels.includes(message.view.level) ? message.view.level : "all";
      sameHost.checked = Boolean(message.view.sameHost);
      query.value = message.view.query ?? "";
      selectSection(message.view.section);
      setMinimized(message.view.minimized);
    }
    if (message.reset) resetSection("console");
    if (message.resetApi) resetSection("api");
    if (message.api?.length) {
      for (const entry of message.api) apiEntries.set(entry.id, entry);
      while (apiEntries.size > 500) {
        const first = apiEntries.keys().next().value;
        apiEntries.delete(first);
        apiRows.get(first)?.row.remove();
        apiRows.delete(first);
        if (selectedResponse?.id === first) selectedResponse = null;
      }
      if (section === "api") {
        for (const entry of message.api) if (apiEntries.has(entry.id)) updateApiRow(entry);
        updateApiEmpty();
      }
    }
    if (message.responsePreview && selectedResponse?.id === message.responsePreview.id &&
      selectedResponse.selection === message.responsePreview.selection) {
      selectedResponse.preview = message.responsePreview;
      const id = selectedResponse.id;
      if (section === "api" && apiRows.has(id)) renderResponse(apiEntries.get(id), apiRows.get(id));
    }
    if (!message.entries?.length) return;
    const follow = list.scrollHeight - list.scrollTop - list.clientHeight < 24;
    entries.push(...message.entries);
    if (entries.length > 500) entries.splice(0, entries.length - 500);
    const retained = new Set(entries);
    while (list.firstChild && !retained.has(list.firstChild.entry)) list.firstChild.remove();
    appendEntries(message.entries.filter(entry => retained.has(entry)), follow);
  });
  port.onDisconnect.addListener(() => {
    if (state === "starting") state = "failed";
    else if (state === "live") state = "stopped";
    status.textContent = labels[locale][state];
    const id = selectedResponse?.id;
    if (section === "api" && id != null && apiRows.has(id)) renderResponse(apiEntries.get(id), apiRows.get(id));
  });
  chrome.storage.onChanged.addListener(languageChanged);
  addEventListener("pagehide", onPageHide, { once: true });
  globalThis.devWorkbenchConsoleMonitor = {
    show(nextLanguage) {
      if (state === "failed" || state === "stopped") {
        dispose();
        return false;
      }
      translate(nextLanguage);
      setMinimized(false);
      saveView();
      toggle.focus();
      return true;
    }
  };
  translate(locale);
  post({ type: "open", resume, section, sameHost: sameHost.checked });
}
