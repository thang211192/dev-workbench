export function httpUrl(value, base) {
  const url = new URL(value, base);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error();
  url.hash = "";
  return url;
}

export function requestOptions(input) {
  const url = httpUrl(input.url);
  for (const [name, value] of new URLSearchParams(input.query)) url.searchParams.append(name, value);
  const headers = new Headers();
  for (const line of input.headers.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const colon = line.indexOf(":");
    if (colon < 1) throw new Error();
    headers.append(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  return { url, options: { method: input.method, headers, credentials: "omit", redirect: "error",
    body: ["GET", "HEAD"].includes(input.method) ? undefined : input.body || undefined } };
}

export async function fetchWithLimit(url, options, signal, timeout = 8000, limit = 0) {
  const response = await fetch(url, { credentials: "omit", ...options,
    signal: AbortSignal.any([signal, AbortSignal.timeout(timeout)]) });
  if (!limit || !response.body) {
    await response.body?.cancel();
    return { response, body: "", truncated: false };
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let body = "";
  let count = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return { response, body: body + decoder.decode(), truncated: false };
      body += decoder.decode(value.subarray(0, limit - count), { stream: true });
      count += value.length;
      if (count > limit) return { response, body: body + decoder.decode(), truncated: true };
    }
  } finally {
    await reader.cancel();
  }
}

export async function checkRedirect(value, signal, observe) {
  const url = httpUrl(value);
  const redirects = [];
  let requestId;
  const extensionOrigin = chrome.runtime.getURL("").slice(0, -1);
  const filter = { urls: ["http://*/*", "https://*/*"], types: ["xmlhttprequest"] };
  const onStart = details => {
    if (requestId === undefined && details.initiator === extensionOrigin && details.url === url.href) {
      requestId = details.requestId;
    }
  };
  const onRedirect = details => {
    if (details.requestId === requestId) {
      redirects.push({ from: details.url, status: details.statusCode, to: details.redirectUrl });
    }
  };
  try {
    if (observe) {
      chrome.webRequest.onBeforeRequest.addListener(onStart, filter);
      chrome.webRequest.onBeforeRedirect.addListener(onRedirect, filter);
    }
    const { response } = await fetchWithLimit(url, { redirect: "follow", cache: "no-store" }, signal);
    return { start: url.href, redirects, final: response.url, status: response.status, redirected: response.redirected };
  } catch (error) {
    if (!redirects.length || signal.aborted) throw error;
    return { start: url.href, redirects, final: null, status: null };
  } finally {
    if (observe) {
      chrome.webRequest.onBeforeRequest.removeListener(onStart);
      chrome.webRequest.onBeforeRedirect.removeListener(onRedirect);
    }
  }
}

export async function checkLinks(urls, signal, locale) {
  const selected = urls.slice(0, 50);
  const results = new Array(selected.length);
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(4, selected.length) }, async () => {
    while (index < selected.length) {
      signal.throwIfAborted();
      const current = index++;
      const url = selected[current];
      let status = null;
      let reason = null;
      try {
        let result = await fetchWithLimit(url, { method: "HEAD" }, signal);
        if ([405, 501].includes(result.response.status)) result = await fetchWithLimit(url, { method: "GET" }, signal);
        status = result.response.status;
      } catch (error) {
        signal.throwIfAborted();
        if (error.name === "TimeoutError") reason = locale === "vi" ? "Quá thời gian" : "Timed out";
      }
      const vi = locale === "vi";
      const state = status >= 200 && status < 400 ? (vi ? "Truy cập được" : "Reachable") :
        [404, 410].includes(status) ? (vi ? "Hỏng" : "Broken") : (vi ? "Chưa xác minh" : "Unverified");
      results[current] = { url, status, [vi ? "Kết quả" : "Result"]: state, ...(reason ? { [vi ? "Lý do" : "Reason"]: reason } : {}) };
    }
  }));
  return results;
}

export async function checkSitemap(value, sitemap, signal) {
  const site = httpUrl(value);
  const robotsUrl = new URL("/robots.txt", site);
  const pending = [];
  if (sitemap) pending.push(httpUrl(sitemap, site).href);
  try {
    const { response, body } = await fetchWithLimit(robotsUrl, {}, signal, 5000, 262144);
    if (response.ok) {
      for (const match of body.matchAll(/^sitemap:\s*(\S+)/gim)) {
        try { pending.push(httpUrl(match[1], response.url).href); } catch {}
      }
    }
  } catch { signal.throwIfAborted(); }
  if (!pending.length) pending.push(new URL("/sitemap.xml", site).href);
  const visited = new Set();
  const urls = new Set();
  const files = [];
  while (pending.length && files.length < 10 && urls.size < 500) {
    signal.throwIfAborted();
    const url = pending.shift();
    if (visited.has(url)) continue;
    visited.add(url);
    try {
      const { response, body, truncated } = await fetchWithLimit(url, {}, signal, 5000, 2097152);
      const xml = new DOMParser().parseFromString(body, "application/xml");
      const type = xml.documentElement.localName;
      files.push({ url, status: response.status, type: ["urlset", "sitemapindex"].includes(type) ? type : null, truncated });
      if (!response.ok || truncated) continue;
      for (const item of xml.documentElement.children) {
        if (!((type === "urlset" && item.localName === "url") || (type === "sitemapindex" && item.localName === "sitemap"))) continue;
        const loc = [...item.children].find(child => child.localName === "loc");
        if (!loc?.textContent.trim()) continue;
        let entry;
        try { entry = httpUrl(loc.textContent.trim(), response.url).href; } catch { continue; }
        if (type === "sitemapindex" && pending.length < 100) pending.push(entry);
        if (type === "urlset") urls.add(entry);
        if (urls.size >= 500) break;
      }
    } catch {
      signal.throwIfAborted();
      files.push({ url, status: null });
    }
  }
  return { robots: robotsUrl.href, files, urls: [...urls], capped: pending.length > 0 || urls.size === 500 };
}

export async function blocker(tabId, origin, input, action) {
  const dnr = chrome.declarativeNetRequest;
  const all = await dnr.getSessionRules();
  const existing = all.find(rule => rule.action.type === "block" && rule.condition.tabIds?.[0] === tabId);
  if (action === "read") {
    if (!existing) return null;
    let matchCount = null;
    try {
      const { rulesMatchedInfo } = await dnr.getMatchedRules({ tabId });
      matchCount = rulesMatchedInfo.filter(match => match.rule.ruleId === existing.id &&
        match.rule.rulesetId === dnr.SESSION_RULESET_ID).length;
    } catch {
      // The browser grants feedback only for an activeTab gesture or an explicit permission.
    }
    return { ...existing.condition, matchCount };
  }
  if (action === "stop") {
    if (existing) await dnr.updateSessionRules({ removeRuleIds: [existing.id] });
    return true;
  }
  const match = input.filter.trim();
  if (!/^[\x21-\x7e]{1,256}$/.test(match)) throw new RangeError();
  let id = 2147483647;
  const used = new Set(all.map(rule => rule.id));
  while (used.has(id)) id--;
  const condition = { urlFilter: match, tabIds: [tabId], initiatorDomains: [new URL(origin).hostname],
    resourceTypes: input.type === "all" ? ["script", "image", "stylesheet", "font", "media", "xmlhttprequest", "sub_frame"] : [input.type] };
  await dnr.updateSessionRules({ removeRuleIds: existing ? [existing.id] : [],
    addRules: [{ id, priority: 1, action: { type: "block" }, condition }] });
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (!tab) await dnr.updateSessionRules({ removeRuleIds: [id] });
  return condition;
}

export async function fetchArticle(value, signal) {
  const url = httpUrl(value);
  const { response, body, truncated } = await fetchWithLimit(url, {}, signal, 8000, 2097152);
  if (!response.ok || truncated) throw new Error();
  const inert = document.createElement("template");
  inert.innerHTML = body;
  const root = inert.content;
  const article = root.querySelector("article") ?? root.querySelector("main");
  const meta = key => [...root.querySelectorAll("meta")].find(el => (el.name || el.getAttribute("property")) === key)?.content;
  const normalize = value => typeof value === "string" ? value.normalize("NFC").replace(/\s+/g, " ").trim() : "";
  let structured;
  for (const script of [...root.querySelectorAll('script[type="application/ld+json"]')].slice(0, 30)) {
    try {
      const data = JSON.parse(script.textContent);
      const items = Array.isArray(data) ? data : [data, ...(Array.isArray(data?.["@graph"]) ? data["@graph"] : [])];
      structured = items.find(item => [item?.["@type"]].flat().some(type => ["Article", "NewsArticle", "BlogPosting"].includes(type)));
      if (structured) break;
    } catch {}
  }
  const base = root.querySelector("base[href]")?.getAttribute("href");
  let baseUrl = response.url;
  try { if (base) baseUrl = httpUrl(base, response.url).href; } catch {}
  const images = structured?.image ? [structured.image].flat().map(image => image?.url ?? image) : [];
  const media = [...images, meta("og:image"), ...[...(article?.querySelectorAll("img[src],video[src],audio[src],video source[src],audio source[src]") ?? [])]
    .map(el => el.getAttribute("src"))];
  const urls = new Set();
  for (const value of media) {
    if (typeof value !== "string" || !value) continue;
    try { urls.add(httpUrl(value, baseUrl).href); } catch {}
  }
  const paragraphs = [...(article?.querySelectorAll("p") ?? [])].map(el => normalize(el.textContent)).filter(Boolean);
  const field = (...options) => options.map(normalize).find(Boolean) ?? "";
  return {
    title: field(structured?.headline, meta("og:title"), (article ?? root).querySelector("h1")?.textContent, root.querySelector("title")?.textContent),
    description: field(structured?.description, (article ?? root).querySelector('[itemprop="description"],.sapo')?.textContent, meta("description"), meta("og:description")),
    content: paragraphs.join("\n") || field(structured?.articleBody),
    author: field([structured?.author].flat().map(author => typeof author === "string" ? author : author?.name).filter(Boolean).join(", "), meta("author"), root.querySelector('[rel="author"]')?.textContent),
    media: [...urls].join("\n")
  };
}
