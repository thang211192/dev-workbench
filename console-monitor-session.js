import { injectConsoleMonitor } from "./console-monitor.js";

const monitors = new Map();
const entryLimit = 500;
const responsePreviewLimit = 100000;
const pageOrigin = value => /^https?:\/\//i.test(value ?? "") ? new URL(value).origin : null;
const targetOptions = {
  autoAttach: true,
  waitForDebuggerOnStart: false,
  flatten: true,
  filter: [{ type: "iframe" }, { type: "worker" }]
};

function previewValue(value) {
  if (value.type === "string") return value.value ?? "";
  if (value.preview) {
    const { properties, overflow, subtype } = value.preview;
    const array = subtype === "array";
    const values = properties.slice(0, 12).map(property =>
      (array ? "" : property.name + ": ") + (property.value ?? property.type));
    if (overflow || properties.length > 12) values.push("…");
    return array ? "[" + values.join(", ") + "]" : "{" + values.join(", ") + "}";
  }
  return value.unserializableValue ?? value.description ?? String(value.value);
}

function consoleEntry(method, params) {
  if (method === "Runtime.consoleAPICalled") {
    const { type, args, timestamp, stackTrace } = params;
    const frame = stackTrace?.callFrames?.find(frame => frame.url);
    const level = ["error", "assert"].includes(type) ? "error" : type === "warning" ? "warning" :
      ["debug", "verbose", "trace"].includes(type) ? "debug" : type === "info" ? "info" : "log";
    return {
      level, time: timestamp,
      text: args.slice(0, 40).map(value => previewValue(value).slice(0, 4000)).join(" "),
      url: frame?.url, line: frame?.lineNumber
    };
  }
  if (method === "Runtime.exceptionThrown") {
    const { exception, text, url, lineNumber } = params.exceptionDetails;
    return { level: "error", text: exception?.description ?? text, time: params.timestamp, url, line: lineNumber };
  }
  if (method === "Log.entryAdded") {
    const { level, text, timestamp, url, lineNumber } = params.entry;
    return { level: level === "verbose" ? "debug" : level, text, time: timestamp, url, line: lineNumber };
  }
}

async function enable(target, session) {
  await Promise.all([
    chrome.debugger.sendCommand(target, "Runtime.enable"),
    chrome.debugger.sendCommand(target, "Log.enable"),
    chrome.debugger.sendCommand(target, "Network.enable", {
      maxTotalBufferSize: 16 * 1024 * 1024, maxResourceBufferSize: 2 * 1024 * 1024
    })
      .then(() => session.networkTargets.add(target.sessionId)).catch(() => {}),
    chrome.debugger.sendCommand(target, "Target.setAutoAttach", targetOptions).catch(() => {})
  ]);
}

function send(session, message) {
  try { session.port?.postMessage(message); } catch {}
}

function release(session, message) {
  const { tabId } = session.target;
  if (monitors.get(tabId) !== session) return;
  clearTimeout(session.timer);
  monitors.delete(tabId);
  send(session, message);
}

async function stop(session, message = { state: "stopped" }) {
  if (session.stopping) return;
  session.stopping = true;
  clearTimeout(session.timer);
  // Detach as soon as attach completes, even if domain setup is still pending.
  if (!session.attached) await session.attaching.catch(() => {});
  if (monitors.get(session.target.tabId) !== session) return;
  if (session.attached) await chrome.debugger.detach(session.target).catch(() => {});
  release(session, message);
}

function start(tabId, origin, preferences) {
  const session = {
    target: { tabId }, origin, port: null, entries: [], pending: [], requests: new Map(), networkTargets: new Set(),
    api: new Map(), pendingApi: new Map(), responseSources: new Map(), nextRequestId: 0,
    timer: null, attached: false, stopping: false, state: "starting",
    view: { minimized: false, level: "all", section: preferences.section === "api" ? "api" : "console",
      sameHost: preferences.sameHost !== false, query: "" }
  };
  monitors.set(tabId, session);
  session.attaching = chrome.debugger.attach(session.target, "1.3").then(() => {
    session.attached = true;
  });
  void (async () => {
    try {
      await session.attaching;
      if (session.stopping || monitors.get(tabId) !== session) return;
      await enable(session.target, session);
      if (session.stopping || monitors.get(tabId) !== session) return;
      session.state = "live";
      send(session, { state: "live" });
    } catch {
      if (!session.stopping && monitors.get(tabId) === session) {
        await stop(session, { state: "failed" });
      }
    }
  })();
  return session;
}

chrome.runtime.onConnect.addListener(port => {
  const sender = port.sender;
  const origin = pageOrigin(sender?.url);
  if (port.name !== "dev-workbench-console-monitor" || sender?.id !== chrome.runtime.id ||
    sender.frameId !== 0 || sender.tab?.id == null || !origin) return;
  const tabId = sender.tab.id;
  let session;
  port.onMessage.addListener(message => {
    if (!session) {
      if (message.type !== "open") return;
      const current = monitors.get(tabId) ?? (message.resume ? null : start(tabId, origin, message));
      if (!current || current.stopping || current.origin !== origin) {
        port.postMessage(message.resume ? { dismiss: true } : { state: "failed" });
        return;
      }
      session = current;
      session.port = port;
      session.pending.length = 0;
      session.pendingApi.clear();
      send(session, { state: session.state, entries: session.entries, reset: true,
        api: [...session.api.values()], resetApi: true, view: session.view });
      return;
    }
    if (session.port !== port || monitors.get(tabId) !== session) return;
    if (message.type === "stop") void stop(session);
    if (message.type === "response") void sendResponsePreview(session, port, message.id, message.selection);
    if (message.type === "clear") {
      if (message.section === "api") {
        session.api.clear();
        session.pendingApi.clear();
        session.responseSources.clear();
        for (const request of session.requests.values()) request.hidden = true;
        send(session, { resetApi: true });
      } else {
        session.entries.length = 0;
        session.pending.length = 0;
        send(session, { reset: true });
      }
    }
    if (message.type === "view") {
      const { minimized, level, section, sameHost, query } = message;
      session.view = { minimized, level, section, sameHost, query };
    }
  });
  port.onDisconnect.addListener(() => {
    if (session?.port === port) session.port = null;
  });
});

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  const session = monitors.get(tabId);
  if (!session || session.stopping) return;
  if (change.url && pageOrigin(change.url) !== session.origin) {
    void stop(session);
    return;
  }
  if (change.status !== "complete" || pageOrigin(tab.url) !== session.origin) return;
  void (async () => {
    const { language } = await chrome.storage.local.get("language");
    if (monitors.get(tabId) !== session || session.stopping) return;
    await injectConsoleMonitor(tabId, language ?? "vi", true, session.view);
  })().catch(() => {});
});

chrome.debugger.onDetach.addListener(({ tabId }, reason) => {
  const session = monitors.get(tabId);
  if (!session) return;
  release(session, reason === "canceled_by_user" ? { dismiss: true } : { state: "stopped" });
});

chrome.debugger.onEvent.addListener((target, method, params) => {
  const session = monitors.get(target.tabId);
  if (!session?.attached || session.stopping) return;
  if (method === "Target.attachedToTarget") {
    enable({ tabId: target.tabId, sessionId: params.sessionId }, session).catch(() => {});
    return;
  }
  if (method === "Target.detachedFromTarget") {
    session.networkTargets.delete(params.sessionId);
    for (const key of session.requests.keys()) {
      if (key.startsWith(params.sessionId + ":")) session.requests.delete(key);
    }
    return;
  }
  // Network events provide the URL and status for standard resource errors.
  if (method === "Log.entryAdded" && session.networkTargets.has(target.sessionId) &&
    params.entry.source === "network" && params.entry.text.startsWith("Failed to load resource:")) return;
  const entry = method.startsWith("Network.") ? networkEntry(session, target, method, params) : consoleEntry(method, params);
  if (!entry) return;
  entry.text = entry.text.slice(0, 8000);
  entry.url = entry.url?.slice(0, 2000);
  session.entries.push(entry);
  if (session.entries.length > entryLimit) session.entries.shift();
  if (!session.port) return;
  session.pending.push(entry);
  if (session.pending.length > entryLimit) session.pending.shift();
  scheduleFlush(session);
});

function scheduleFlush(session) {
  if (session.timer !== null) return;
  session.timer = setTimeout(() => {
    session.timer = null;
    const entries = session.pending.splice(0);
    const api = [...session.pendingApi.values()];
    session.pendingApi.clear();
    if (entries.length || api.length) send(session, { entries, api });
  }, 40);
}

function recordApi(session, request, type, changes = {}) {
  if (!request || request.hidden || !request.fromPageOrigin) return;
  if (type === "Fetch" || type === "XHR") request.kind = type;
  if (!["Fetch", "XHR"].includes(request.kind) || !/^https?:\/\//i.test(request.url)) return;
  if (request.published && !session.api.has(request.id)) return;
  request.published = true;
  Object.assign(request, changes);
  const { id, url, method, kind, status, error, duration, responseState } = request;
  const row = { id, url, method, kind, status, error, duration, responseState };
  session.api.set(id, row);
  if (session.api.size > entryLimit) {
    const oldest = session.api.keys().next().value;
    session.api.delete(oldest);
    session.responseSources.delete(oldest);
  }
  if (!session.port) return;
  session.pendingApi.set(id, row);
  if (session.pendingApi.size > entryLimit) session.pendingApi.delete(session.pendingApi.keys().next().value);
  scheduleFlush(session);
}

function networkEntry(session, target, method, params) {
  const key = `${target.sessionId ?? ""}:${params.requestId}`;
  const current = session.requests.get(key);
  const duration = current && Number.isFinite(params.timestamp)
    ? Math.max(0, Math.round((params.timestamp - current.started) * 1000)) : undefined;
  switch (method) {
    case "Network.requestWillBeSent": {
      if (params.redirectResponse) {
        recordApi(session, current, params.type, { status: params.redirectResponse.status, duration, responseState: "unavailable" });
      }
      const request = { id: ++session.nextRequestId, url: params.request.url, method: params.request.method,
        started: params.timestamp, fromPageOrigin: pageOrigin(params.documentURL) === session.origin,
        responseState: pageOrigin(params.request.url) === session.origin ? "pending" : "external" };
      session.requests.set(key, request);
      if (session.requests.size > 1500) session.requests.delete(session.requests.keys().next().value);
      recordApi(session, request, params.type);
      break;
    }
    case "Network.responseReceived":
      if (current) {
        current.responseMime = params.response.mimeType;
        current.responseState = pageOrigin(params.response.url) === session.origin ? current.responseState : "external";
      }
      recordApi(session, current, params.type, { status: params.response.status, duration });
      if (params.response.status >= 400) {
        return { level: "error", time: Date.now(), resource: true, text: "HTTP " + params.response.status,
          url: params.response.url };
      }
      break;
    case "Network.loadingFailed": {
      session.requests.delete(key);
      recordApi(session, current, params.type, { error: params.errorText, duration, responseState: "unavailable" });
      if (!params.canceled || params.blockedReason) {
        return { level: "error", time: Date.now(), resource: true, text: params.errorText, url: current?.url };
      }
      break;
    }
    case "Network.loadingFinished": {
      session.requests.delete(key);
      if (!current) break;
      const responseState = current.responseState === "external" ? "external" :
        current.status == null ? "unavailable" : "ready";
      recordApi(session, current, undefined, { duration, responseState });
      if (responseState === "ready" && session.api.has(current.id)) {
        session.responseSources.set(current.id, { target, requestId: params.requestId, mime: current.responseMime });
      }
      break;
    }
  }
}

async function sendResponsePreview(session, port, id, selection) {
  const source = session.responseSources.get(id);
  let preview = { state: "unavailable" };
  if (source && !session.stopping) {
    try {
      const { body, base64Encoded } = await chrome.debugger.sendCommand(
        source.target, "Network.getResponseBody", { requestId: source.requestId }
      );
      const mime = source.mime ?? "";
      if (base64Encoded && !/^(?:text\/|.*(?:json|xml|javascript)$)/i.test(mime)) {
        preview = { state: "binary" };
      } else {
        const text = base64Encoded ? new TextDecoder().decode(Uint8Array.from(atob(body), char => char.charCodeAt(0))) : body;
        let json = false;
        if (text.length <= responsePreviewLimit && (/(?:^|[+/])json$/i.test(mime) || /^\s*[\[{]/.test(text))) {
          try {
            JSON.parse(text);
            json = true;
          } catch {}
        }
        preview = text.length ? {
          state: "ready", text: text.slice(0, responsePreviewLimit), json, truncated: text.length > responsePreviewLimit
        } : { state: "empty" };
      }
    } catch {}
  }
  if (session.port !== port || monitors.get(session.target.tabId) !== session || session.stopping) return;
  if (source && session.responseSources.get(id) !== source) return;
  send(session, { responsePreview: { id, selection, ...preview } });
}
