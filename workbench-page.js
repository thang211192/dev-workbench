// Passed directly to chrome.scripting.executeScript, so all helpers live in this function.
export async function inspectPage(id, action, options, locale) {
  const vi = locale === "vi";
  const slot = Symbol.for("dev-workbench:" + id);
  const state = globalThis[slot];
  if (action === "stop") {
    state?.dispose?.();
    delete globalThis[slot];
    return true;
  }
  const query = selector => [...document.querySelectorAll(selector)];
  const text = el => el?.textContent?.replace(/\s+/g, " ").trim() ?? "";
  const meta = key => query("meta").find(el => (el.getAttribute("property") || el.name).toLowerCase() === key)?.content || "";
  function safeUrl(value, keepQuery = false) {
    try {
      const url = new URL(value, location.href);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
      return keepQuery ? url.origin + url.pathname + url.search : url.origin + url.pathname;
    } catch { return null; }
  }
  function persist(data, dispose) {
    const release = () => {
      removeEventListener("pagehide", release);
      dispose();
      if (globalThis[slot]?.dispose === release) delete globalThis[slot];
    };
    addEventListener("pagehide", release, { once: true });
    globalThis[slot] = { data, dispose: release };
  }
  function read() {
    return state?.data ?? null;
  }
  function headings() {
    let previous = 0;
    return query("h1,h2,h3,h4,h5,h6").slice(0, 1000).map((el, index) => {
      const level = Number(el.tagName[1]);
      const jump = level > previous + 1;
      previous = level;
      return { index, level, text: text(el), jump };
    });
  }
  function scripts() {
    return query("script[src]").map(el => safeUrl(el.src)).filter(Boolean).slice(0, 1000);
  }
  function tracking() {
    const events = [];
    for (const entry of performance.getEntriesByType("resource")) {
      const url = new URL(entry.name, location.href);
      const get = key => url.searchParams.get(key);
      const path = url.pathname;
      const host = url.hostname;
      const time = new Date(performance.timeOrigin + entry.startTime).toISOString();
      if (/(^|\.)(google-analytics\.com|analytics\.google\.com|googletagmanager\.com)$/.test(host) && /\/g\/collect$/.test(path)) {
        const measurementId = /^G-[A-Z0-9]{1,20}$/.test(get("tid") ?? "") ? get("tid") : null;
        const name = /^[a-z][\w]{0,39}$/i.test(get("en") ?? "") ? get("en") : null;
        // Custom event names can contain user data. Only expose the documented events.
        const event = ["page_view", "session_start", "user_engagement", "scroll", "click"].includes(name) ? name : null;
        events.push({ platform: "GA4", endpoint: url.origin + path, measurementId, event, time });
      } else if (/(^|\.)googletagmanager\.com$/.test(host) && /\/(?:gtm|gtag)\.js$/.test(path)) {
        const tag = get("id");
        if (/^(?:GTM-|G-)[A-Z0-9]{1,20}$/.test(tag ?? "")) {
          events.push({ platform: tag.startsWith("GTM-") ? "GTM" : "GA4", endpoint: url.origin + path, tag, time });
        }
      } else if (/(^|\.)(facebook\.com|connect\.facebook\.net)$/.test(host) && /^\/(?:tr\/?|[^/]+\/fbevents\.js)$/.test(path)) {
        events.push({ platform: "Meta Pixel", endpoint: url.origin + path, tag: /^\d{5,24}$/.test(get("id") ?? "") ? get("id") : null, time });
      }
    }
    return events.slice(-200);
  }

  switch (id) {
    case "NET-05": {
      if (action === "read") return read();
      if (state) return true;
      const entries = [];
      const record = (type, value) => {
        let message;
        try { message = typeof value === "object" ? value?.message || Object.prototype.toString.call(value) : String(value); }
        catch { message = ""; }
        entries.push({ type, message: String(message).slice(0, 1000), time: new Date().toISOString(),
          frame: window === window.top ? "top" : "iframe", origin: location.origin });
        if (entries.length > 100) entries.shift();
      };
      const error = event => { if (typeof event.message === "string") record("error", event.message); };
      const reject = event => record("unhandledrejection", event.reason);
      const original = console.warn;
      let active = true;
      function warn(...args) {
        if (active) record("warn", args[0]);
        return Reflect.apply(original, this, args);
      }
      console.warn = warn;
      addEventListener("error", error);
      addEventListener("unhandledrejection", reject);
      persist(entries, () => {
        active = false;
        if (console.warn === warn) console.warn = original;
        removeEventListener("error", error);
        removeEventListener("unhandledrejection", reject);
      });
      return true;
    }
    case "NET-13": {
      state?.dispose();
      const original = fetch;
      let active = true;
      function mock(input, init) {
        if (!active) return Reflect.apply(original, this, arguments);
        let request;
        try {
          const url = new URL(input instanceof Request ? input.url : input, document.baseURI);
          url.hash = "";
          const method = String(init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
          if (url.href !== options.url || method !== options.method) return Reflect.apply(original, this, arguments);
          request = new Request(input, init);
        } catch {
          return Reflect.apply(original, this, arguments);
        }
        return new Promise((resolve, reject) => {
          const { signal } = request;
          if (signal.aborted) return reject(signal.reason);
          const abort = () => { clearTimeout(timer); reject(signal.reason); };
          const timer = setTimeout(() => {
            signal.removeEventListener("abort", abort);
            resolve(new Response(options.method === "HEAD" ? null : options.body || null, {
              status: options.status, headers: { "Content-Type": options.contentType }
            }));
          }, options.delay);
          signal.addEventListener("abort", abort, { once: true });
        });
      }
      globalThis.fetch = mock;
      persist(null, () => {
        active = false;
        if (globalThis.fetch === mock) globalThis.fetch = original;
      });
      return true;
    }
    case "NET-12": {
      const paths = [...scripts(), ...query('link[rel~="stylesheet"][href]').map(el => safeUrl(el.href)).filter(Boolean)];
      const observed = tracking();
      const evidence = [
        ["React", [globalThis.React?.version && "window.React.version", document.querySelector("[data-reactroot]") && "[data-reactroot]"], /react(?:-dom)?[.@/-]/i],
        ["Vue", [globalThis.Vue?.version && "window.Vue.version", document.querySelector("[data-v-app]") && "[data-v-app]"], /vue[.@/-]/i],
        ["jQuery", [globalThis.jQuery?.fn?.jquery && "window.jQuery.fn.jquery"], /jquery[.@/-]/i],
        ["Bootstrap", [globalThis.bootstrap?.Modal && "window.bootstrap.Modal",
          globalThis.jQuery?.fn?.modal?.Constructor?.VERSION && "window.jQuery.fn.modal.Constructor.VERSION"], /bootstrap[.@/-]/i],
        ["GA4", observed.filter(entry => entry.platform === "GA4").map(entry => entry.endpoint), /googletagmanager\.com\/gtag\/js/],
        ["GTM", observed.filter(entry => entry.platform === "GTM").map(entry => entry.endpoint), /googletagmanager\.com\/gtm\.js/]
      ];
      return evidence.flatMap(([name, signals, pattern]) => {
        const strong = [...new Set(signals.filter(Boolean))].slice(0, 5);
        const urls = paths.filter(url => pattern.test(url)).slice(0, 5);
        return strong.length || urls.length ? [{ name,
          [vi ? "Độ tin cậy" : "Confidence"]: strong.length ? (vi ? "Cao" : "High") : (vi ? "Vừa" : "Medium"),
          [vi ? "Bằng chứng" : "Evidence"]: [...new Set([...strong, ...urls])] }] : [];
      });
    }
    case "SEO-02":
      return {
        title: document.title, description: meta("description"),
        canonical: document.querySelector('link[rel~="canonical"]')?.href ?? "",
        robots: meta("robots"), googlebot: meta("googlebot"), lang: document.documentElement.lang,
        viewport: meta("viewport"), "og:title": meta("og:title"), "og:description": meta("og:description"),
        canonicalCount: query('link[rel~="canonical"]').length, imagesMissingAlt: query("img:not([alt])").length,
        headings: headings().reduce((result, heading) => { result["H" + heading.level]++; return result; },
          { H1: 0, H2: 0, H3: 0, H4: 0, H5: 0, H6: 0 })
      };
    case "SEO-03": {
      if (action === "highlight") {
        const el = query("h1,h2,h3,h4,h5,h6")[options.index];
        if (!el) return false;
        el.scrollIntoView({ block: "center" });
        el.animate([{ outline: "3px solid #a000da" }, { outline: "3px solid #a000da", offset: 0.85 },
          { outline: "3px solid transparent" }], { duration: 2500 });
        return true;
      }
      return headings();
    }
    case "SEO-04":
      return query('script[type="application/ld+json"]').slice(0, 100).map((el, index) => {
        try {
          const data = JSON.parse(el.textContent);
          const articles = [];
          const pending = [data];
          let inspected = 0;
          while (pending.length && inspected++ < 500) {
            const item = pending.pop();
            if (!item || typeof item !== "object") continue;
            if ([item["@type"]].flat().some(type => /^(?:https?:\/\/schema\.org\/)?(?:NewsArticle|Article)$/.test(type))) {
              articles.push(item);
            }
            for (const child of Object.values(item).slice(0, 100)) {
              if (child && typeof child === "object") pending.push(child);
            }
          }
          return { index: index + 1, valid: true, articles, data };
        }
        catch { return { index: index + 1, valid: false }; }
      });
    case "SEO-05":
      return ["Facebook", "Zalo", "X"].map(platform => {
        const preferred = key => (platform === "X" && meta("twitter:" + key)) || meta("og:" + key);
        return { platform, title: preferred("title") || document.title,
          description: preferred("description") || meta("description"), image: preferred("image") ? safeUrl(preferred("image"), true) : null,
          url: (meta("og:url") && safeUrl(meta("og:url"), true)) || safeUrl(location.href, true) };
      });
    case "SEO-06":
      return [...new Set(query("a[href],area[href]").map(el => safeUrl(el.href, true)).filter(Boolean))];
    case "SEO-07":
      return query("img").slice(0, 1000).map(el => {
        const { width, height } = el.getBoundingClientRect();
        const url = el.currentSrc && safeUrl(el.currentSrc, true);
        const transfers = url ? performance.getEntriesByName(el.currentSrc) : [];
        const body = transfers.find(entry => entry.encodedBodySize > 0);
        return { src: el.getAttribute("src"), currentSrc: el.currentSrc, alt: el.getAttribute("alt"),
          broken: Boolean(el.currentSrc && el.complete && !el.naturalWidth),
          natural: [el.naturalWidth, el.naturalHeight], rendered: [Math.round(width), Math.round(height)],
          loading: el.loading || "auto", ratio: el.naturalHeight ? el.naturalWidth / el.naturalHeight : null,
          encodedBodyBytes: body?.encodedBodySize ?? null };
      });
    case "SEO-08": {
      if (action === "read") return state ? { ...state.data, readAt: new Date().toISOString() } : null;
      if (state) return true;
      const data = { startedAt: new Date().toISOString(), LCP_ms: null, CLS: null, INP_estimate_ms: null };
      const observers = [];
      const interactions = new Map();
      let currentCls = 0;
      let start = null;
      let last = 0;
      const callbacks = {
        "largest-contentful-paint": entry => { data.LCP_ms = entry.startTime; },
        "layout-shift": entry => {
          if (entry.hadRecentInput) return;
          if (start === null || entry.startTime - last >= 1000 || entry.startTime - start >= 5000) {
            start = entry.startTime;
            currentCls = 0;
          }
          last = entry.startTime;
          currentCls += entry.value;
          data.CLS = Math.max(data.CLS ?? 0, currentCls);
        },
        event: entry => {
          if (!entry.interactionId) return;
          interactions.set(entry.interactionId, Math.max(interactions.get(entry.interactionId) || 0, entry.duration));
          if (interactions.size > 1000) interactions.delete(interactions.keys().next().value);
          const delays = [...interactions.values()].sort((a, b) => b - a);
          data.INP_estimate_ms = delays[Math.floor(delays.length / 50)];
        }
      };
      for (const [type, callback] of Object.entries(callbacks)) {
        if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
        const observer = new PerformanceObserver(list => list.getEntries().forEach(callback));
        observer.observe({ type, buffered: true, ...(type === "event" ? { durationThreshold: 16 } : {}) });
        observers.push(observer);
      }
      persist(data, () => observers.forEach(observer => observer.disconnect()));
      return true;
    }
    case "SEO-09": {
      const entries = performance.getEntriesByType("resource").slice(-500).map(entry => {
        const url = safeUrl(entry.name);
        const crossOrigin = url && new URL(url).origin !== location.origin;
        const type = /\.css$/i.test(url) ? "CSS" : entry.initiatorType === "script" || /\.(?:m?js)$/i.test(url) ? "JS" :
          entry.initiatorType === "img" || /\.(?:png|svg|jpg|jpeg|webp|avif|gif|ico)$/i.test(url) ? "image" :
          /\.(?:woff2?|ttf|otf)$/i.test(url) ? "font" : entry.initiatorType;
        return { url, type, ms: Math.round(entry.duration),
          transferBytes: entry.transferSize || null, encodedBodyBytes: entry.encodedBodySize || null,
          crossOriginTimingLimited: Boolean(crossOrigin && !entry.responseStart) };
      });
      if (!entries.length) return [];
      const totals = {};
      for (const entry of entries) {
        const group = totals[entry.type] ??= { count: 0, durationSumMs: 0, knownTransferBytes: 0, unknownTransferCount: 0 };
        group.count++;
        group.durationSumMs += entry.ms;
        group.knownTransferBytes += entry.transferBytes ?? 0;
        group.unknownTransferCount += Number(entry.transferBytes === null);
      }
      return { totals, entries };
    }
    case "SEO-11":
    case "NEWS-06": {
      const entries = tracking();
      if (id === "SEO-11") {
        const hints = scripts().filter(url => /(?:googletagmanager\.com\/(?:gtm|gtag)\.js|connect\.facebook\.net\/[^/]+\/fbevents\.js)$/.test(url));
        return entries.length || hints.length ? { entries, scriptEvidence: hints } : [];
      }
      const previous = new Map();
      return entries.filter(entry => entry.platform === "GA4").map(entry => {
        const key = entry.measurementId + ":" + entry.event;
        const time = Date.parse(entry.time);
        const possibleDuplicate = Boolean(entry.measurementId && entry.event && time - previous.get(key) <= 1000);
        if (entry.measurementId && entry.event) previous.set(key, time);
        return { ...entry, possibleDuplicate };
      });
    }
    case "SEO-12": {
      const result = await globalThis.axe.run(document, { resultTypes: ["violations", "incomplete"] });
      return ["violations", "incomplete"].flatMap(kind => result[kind].map(group => ({
        rule: group.id, impact: group.impact, reference: group.helpUrl,
        [vi ? "Kết quả" : "Finding"]: kind === "violations" ? (vi ? "Vi phạm" : "Violation") : (vi ? "Cần kiểm tra thủ công" : "Needs manual review"),
        selectors: group.nodes.slice(0, 50).map(node => node.target)
      })));
    }
    case "NEWS-02": {
      const ads = new Map();
      if (!state) {
        const gpt = globalThis.googletag;
        const data = { ads, service: null, enabled: true };
        const render = event => ads.set(event.slot.getSlotElementId(), {
          state: event.isEmpty ? "unfilled" : "filled", size: event.size, seenAt: new Date().toISOString()
        });
        gpt?.cmd?.push(() => {
          if (!data.enabled) return;
          data.service = gpt.pubads();
          data.service.addEventListener("slotRenderEnded", render);
        });
        persist(data, () => {
          data.enabled = false;
          data.service?.removeEventListener("slotRenderEnded", render);
        });
      }
      const service = globalThis[slot].data;
      const slots = service.service?.getSlots() ?? [];
      const article = document.querySelector("article");
      const gptSlots = new Map(slots.map(ad => [ad.getSlotElementId(), ad]));
      const candidates = new Map(query('[data-ad-slot],[id^="div-gpt-ad"]').map(el => [el.id || el.dataset.adSlot, el]));
      for (const key of gptSlots.keys()) candidates.set(key, document.getElementById(key));
      return [...candidates].slice(0, 300).map(([id, el]) => {
        const ad = gptSlots.get(id);
        const rect = el?.getBoundingClientRect();
        const visibility = el && getComputedStyle(el).visibility;
        const hidden = Boolean(el && (!rect.width || !rect.height || visibility !== "visible" ||
          (el.checkVisibility && !el.checkVisibility({ opacityProperty: true }))));
        const center = rect && [rect.left + rect.width / 2, rect.top + rect.height / 2];
        const above = center && document.elementFromPoint(...center);
        const covered = Boolean(!hidden && above && !el.contains(above) && !above.contains(el));
        return { id, adUnit: ad?.getAdUnitPath() ?? null, slotSizes: ad?.getSizes().map(String) ?? [],
          bounds: rect ? [Math.round(rect.width), Math.round(rect.height)] : null,
          articleOffset: el && article?.contains(el) ? Math.round(rect.top - article.getBoundingClientRect().top) : null,
          state: service.ads.get(id)?.state || "unknown", suspectedHidden: hidden, suspectedCovered: covered,
          observed: service.ads.get(id) ?? null };
      });
    }
  }
  return null;
}
