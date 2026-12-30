import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { extraTools } from "../workbench-extra-catalog.js";
import { extraExamples } from "../workbench-extra-fields.js";

const { chromium } = await import(process.env.PLAYWRIGHT_ENTRY ? pathToFileURL(process.env.PLAYWRIGHT_ENTRY).href : "playwright");
let mutations = 0;
let responseRequests = 0;
const fixture = createServer((req, res) => {
  const paths = {
    "/ok": ["application/json", '{"ok":true}'],
    "/robots.txt": ["text/plain", "Sitemap: /sitemap.xml"],
    "/frame": ["text/html", '<title>Frame</title><p>child</p>'],
    "/share.svg": ["image/svg+xml", '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>']
  };
  const origin = "http://" + req.headers.host;
  if (req.url.startsWith("/ok?xhr=")) {
    responseRequests++;
    res.writeHead(200, { "Content-Type": "application/json" })
      .end('{"ok":true,"id":9007199254740993,"data":{"articles":[1],"text":"<script>example</script>' +
        'x'.repeat(150) + 'end"}}');
    return;
  }
  if (req.url === "/mutation" && req.method === "POST") {
    mutations++;
    res.writeHead(200, { "Content-Type": "application/json" }).end('{"updated":true}');
    return;
  }
  if (req.url === "/sitemap.xml") paths[req.url] = ["application/xml", `<sitemapindex><sitemap><loc>${origin}/entries.xml</loc></sitemap></sitemapindex>`];
  if (req.url === "/entries.xml") paths[req.url] = ["application/xml", `<urlset><url><loc>${origin}/ok</loc></url></urlset>`];
  if (req.url === "/redirect") {
    res.writeHead(302, { Location: "/ok" }).end();
    return;
  }
  if (req.url === "/missing" || req.url.startsWith("/missing?monitor=")) {
    res.writeHead(404).end();
    return;
  }
  if (paths[req.url]) {
    const [type, body] = paths[req.url];
    res.writeHead(200, { "Content-Type": type }).end(body);
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html" }).end(`<!doctype html><html lang="en"><head><title>Fixture</title>
    <meta name="description" content="Fixture description"><meta property="og:title" content="Sharing fixture"><meta name="author" content="Alice">
    <meta property="og:image" content="/share.svg">
    <script type="application/ld+json">{"@type":"NewsArticle","headline":"Structured headline"}</script></head>
    <body><article><h1>Fixture heading</h1><h3>Skipped heading</h3><p>${req.url === "/other" ? "Second text" : "First text"}</p>
    <img src="/missing"><div id="fixture-slot" data-ad-slot="fixture-slot"></div></article><a href="/ok">Good</a><a href="/missing">Missing</a>
    <iframe title="Fixture frame" src="/frame"></iframe><script>
    window.jQuery={fn:{jquery:"test"}};
    if (sessionStorage.getItem("workbench-console-reload")) console.warn("fixture log during reload");
    </script></body></html>`);
});
await new Promise(resolve => fixture.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + fixture.address().port;
const profile = await mkdtemp(join(tmpdir(), "workbench-extra-"));
let context;
try {
  const extension = resolve(process.env.WORKBENCH_EXTENSION_DIR || ".");
  context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.WORKBENCH_BROWSER,
    headless: true,
    args: ["--disable-extensions-except=" + extension, "--load-extension=" + extension]
  });
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
  const page = context.pages()[0];
  await page.route("https://www.google-analytics.com/g/collect?**", route => route.fulfill({ status: 204 }));
  await page.goto(url);
  await page.evaluate(() => Promise.all([1, 2].map(value => fetch(
    "https://www.google-analytics.com/g/collect?tid=G-FIXTURE&en=page_view&cid=private-fixture&test=" + value,
    { mode: "no-cors" }
  ))));
  await page.evaluate(() => {
    const callbacks = new Set();
    const slot = { getSlotElementId: () => "fixture-slot", getAdUnitPath: () => "/test/slot", getSizes: () => ["300x250"] };
    window.googletag = {
      cmd: { push: fn => fn() },
      pubads: () => ({
        getSlots: () => [slot],
        addEventListener: (name, fn) => callbacks.add(fn),
        removeEventListener: (name, fn) => callbacks.delete(fn)
      })
    };
    window.emitFixtureAd = () => callbacks.forEach(fn => fn({ slot, isEmpty: false, size: [300, 250] }));
    window.countFixtureAdListeners = () => callbacks.size;
  });
  const popup = await context.newPage();
  await popup.setViewportSize({ width: 400, height: 500 });
  const errors = [];
  popup.on("pageerror", error => errors.push(error.message));
  await popup.addInitScript(url => {
    if (location.protocol !== "chrome-extension:") return;
    const query = chrome.tabs.query.bind(chrome.tabs);
    chrome.tabs.query = () => query({ url: url + "/" });
    window.close = () => {};
    // Exercise the fallback without triggering a browser-level permission prompt.
    chrome.permissions.request = async permissions => chrome.permissions.contains(permissions);
  }, url);
  await popup.goto(new URL("popup.html", worker.url()).href);
  const formInput = (dialog, name, value) => dialog.locator(`[name="${name}"]`).fill(value);
  const expectText = async (locator, pattern) => {
    await locator.filter({ hasText: pattern }).waitFor({ timeout: 7000 });
  };
  const results = {
    "NET-02": /"status": 200/,
    "NET-11": /"redirected": true/,
    "NET-12": /jQuery/,
    "SEO-02": /Fixture description/,
    "SEO-03": /H3 Skipped heading/,
    "SEO-04": /Structured headline/,
    "SEO-05": /Sharing fixture/,
    "SEO-06": /"status": 404/,
    "SEO-07": /"alt": null/,
    "SEO-08": /"startedAt"/,
    "SEO-09": /"entries"/,
    "SEO-10": /entries\.xml/,
    "SEO-11": /G-FIXTURE/,
    "SEO-12": /image-alt/,
    "DATA-02": /title="Example"/,
    "DATA-03": /color: #333/,
    "DATA-04": /VGnhur9uZyBWaeG7h3Q=/,
    "DATA-05": /%26/,
    "DATA-06": /1970-01-01T00:00:00.000Z/,
    "DATA-07": /gamma/,
    "DATA-08": /example\/hello/,
    "DATA-09": /[0-9a-f]{8}-[0-9a-f]{4}-4/,
    "DATA-10": /devWorkbench/,
    "DATA-11": /"Example","3"/,
    "DATA-12": /1.5rem/,
    "DATA-14": /"alg": "none"/,
    "NEWS-02": /fixture-slot/,
    "NEWS-05": /<p>Clean<\/p>/,
    "NEWS-06": /"possibleDuplicate": true/,
    "NEWS-07": /Second text/
  };
  for (const language of ["vi", "en"]) {
    await popup.locator("#language").selectOption(language);
    for (const [id, vi, en] of extraTools) {
      const title = language === "vi" ? vi : en;
      await popup.locator("#catalog-search").fill(id);
      await popup.locator("#extra-" + id).click();
      const dialog = popup.locator(`dialog[data-extra-tool="${id}"]`);
      assert.equal(await dialog.locator("h2").textContent(), title);
      if (extraExamples[id]) await dialog.getByRole("button", { name: language === "vi" ? "Ví dụ" : "Example", exact: true }).click();
      if (["NET-02", "NET-11", "NET-13", "NEWS-07"].includes(id)) {
        await formInput(dialog, "url", url + (id === "NET-11" ? "/redirect" : id === "NEWS-07" ? "/" : "/ok"));
      }
      if (id === "NEWS-07") await formInput(dialog, "target", url + "/other");
      if (id === "NET-10") await formInput(dialog, "filter", "/ok");
      if (id === "NEWS-05") await formInput(dialog, "input", '<p onclick="alert(1)">Clean</p><script>unsafe()</script>');
      if (id === "SEO-10") await formInput(dialog, "site", url);
      if (id === "NET-05") {
        assert.equal(await dialog.locator("button[type=submit]").count(), 0);
      } else if (id === "SEO-05") {
        assert.equal(await dialog.locator("button[type=submit]").count(), 0);
        await popup.waitForFunction(() => {
          const images = [...document.querySelectorAll('dialog[data-extra-tool="SEO-05"] .extra-preview img')];
          return images.length === 3 && images.every(image => image.complete && image.naturalWidth > 0);
        }, undefined, { timeout: 7000 });
      } else {
        await dialog.locator("button[type=submit]").click();
      }
      if (id === "NET-13") await dialog.getByRole("button", { name: language === "vi" ? "Xác nhận" : "Confirm", exact: true }).click();
      const read = dialog.getByRole("button", { name: language === "vi" ? "Đọc kết quả" : "Read results", exact: true });
      if (id === "NET-05") {
        const panel = page.locator('[data-dev-workbench-overlay="console-monitor"]');
        await expectText(panel.getByRole("status"), /Recording|Đang ghi/);
        const blockedUrl = url + "/blocked?monitor=" + language;
        await page.route(blockedUrl, route => route.abort("blockedbyclient"), { times: 1 });
        await page.evaluate(locale => {
          console.log("fixture log " + locale, { count: 3 });
          console.debug("fixture debug " + locale);
          console.info("fixture info " + locale);
          console.warn("fixture warning " + locale);
          setTimeout(() => { throw new Error("fixture exception " + locale); }, 0);
          Promise.reject(new Error("fixture rejection " + locale));
          void fetch("/missing?monitor=" + locale);
          void fetch("/blocked?monitor=" + locale).catch(() => {});
        }, language);
        await page.frames()[1].evaluate(locale => console.warn("fixture iframe " + locale), language);
        for (const [level, message] of [
          ["log", "fixture log "], ["debug", "fixture debug "], ["info", "fixture info "],
          ["warning", "fixture warning "], ["warning", "fixture iframe "], ["error", "fixture exception "],
          ["error", "fixture rejection "], ["error", "missing?monitor="], ["error", "blocked?monitor="]
        ]) await expectText(panel.locator(`li[data-level="${level}"]`), message + language);
        const logColor = level => panel.locator(`li[data-level="${level}"]`).first()
          .evaluate(row => getComputedStyle(row).color);
        assert.notEqual(await logColor("warning"), await logColor("error"));
        await panel.getByRole("button", { name: "Fetch/XHR", exact: true }).click();
        const hostnameFilter = panel.getByRole("checkbox");
        assert.equal(await hostnameFilter.isChecked(), true);
        await hostnameFilter.uncheck();
        const otherApi = "https://api-fixture.test/feed?lang=" + language;
        await page.route(otherApi, route => route.fulfill({
          contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}"
        }), { times: 1 });
        await page.evaluate(({ locale, remote }) => {
          const xhr = new XMLHttpRequest();
          xhr.open("GET", "/ok?xhr=" + locale);
          xhr.send();
          void fetch(remote);
        }, { locale: language, remote: otherApi });
        const localApi = panel.locator("li[data-request-id]").filter({ hasText: "/ok?xhr=" + language });
        const remoteApi = panel.locator("li[data-request-id]").filter({ hasText: otherApi });
        await expectText(localApi, /GET · XHR · 200/);
        await expectText(remoteApi, /GET · Fetch · 200/);
        const beforePreview = responseRequests;
        const localUrl = localApi.getByRole("button", { name: url + "/ok?xhr=" + language, exact: true });
        await localUrl.click();
        const response = localApi.locator(".response");
        await expectText(response.locator("pre"), /"id": 9007199254740993/);
        assert.match(await response.locator("pre").textContent(), /\n {2}"ok": true/);
        assert.equal(await response.locator("script").count(), 0);
        const group = response.getByRole("button", { name: 'JSON "data"', exact: true });
        assert.equal(await group.getAttribute("aria-expanded"), "false");
        await group.press("Enter");
        assert.equal(await group.getAttribute("aria-expanded"), "true");
        const array = response.getByRole("button", { name: 'JSON "articles"', exact: true });
        assert.equal(await array.getAttribute("aria-expanded"), "false");
        const expandValue = response.getByRole("button", { name: language === "vi" ? "Xem đầy đủ" : "Show full value", exact: true });
        const tail = response.locator(".dev-workbench-json-string-tail");
        assert.equal(await tail.isVisible(), false);
        await expandValue.click();
        assert.equal(await tail.isVisible(), true);
        assert.match(await tail.textContent(), /end$/);
        await response.getByRole("button", { name: language === "vi" ? "Thu gọn" : "Collapse value", exact: true }).click();
        assert.equal(await tail.isVisible(), false);
        assert.equal(responseRequests, beforePreview);
        assert.equal(await localUrl.getAttribute("aria-expanded"), "true");
        const remoteUrl = remoteApi.getByRole("button", { name: otherApi, exact: true });
        await remoteUrl.click();
        assert.equal(await localUrl.getAttribute("aria-expanded"), "false");
        await expectText(remoteApi.locator(".response"), language === "vi"
          ? /Chỉ có thể xem nội dung phản hồi cùng origin/ : /Response previews are available for the page’s own origin/);
        await remoteUrl.click();
        assert.equal(await remoteUrl.getAttribute("aria-expanded"), "false");
        await panel.getByRole("checkbox").check();
        assert.equal(await remoteApi.count(), 0);
        assert.equal(await localApi.count(), 1);
        const urlFilter = panel.getByRole("searchbox");
        await urlFilter.fill("missing?monitor");
        assert.equal(await localApi.count(), 0);
        assert.ok(await panel.locator("li[data-request-id]").count());
        await urlFilter.fill("ok?xhr=" + language);
        assert.equal(await panel.locator("li[data-request-id]").count(), 1);
        await context.grantPermissions(["clipboard-read"], { origin: url });
        await page.bringToFront();
        const copyLabel = language === "vi" ? "Sao chép URL" : "Copy URL";
        const copyLink = localApi.getByRole("button", { name: copyLabel, exact: true });
        assert.equal(await copyLink.textContent(), "");
        assert.equal(await copyLink.getAttribute("title"), copyLabel);
        assert.equal(await copyLink.locator(".copy-icon:visible").count(), 1);
        await copyLink.click();
        await expectText(panel.getByRole("status"), /URL copied|Đã sao chép URL/);
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), url + "/ok?xhr=" + language);
        await popup.bringToFront();
        await panel.getByRole("button", { name: language === "vi" ? "Xóa yêu cầu" : "Clear requests", exact: true }).click();
        await panel.getByText(language === "vi" ? "Chưa có yêu cầu Fetch/XHR." : "No Fetch/XHR requests yet.").waitFor();
        await panel.getByRole("button", { name: "Console", exact: true }).click();
        await panel.getByRole("combobox").selectOption("error");
        assert.equal(await panel.locator('li[data-level="warning"]').count(), 0);
        await panel.getByRole("button", { name: language === "vi" ? "Thu gọn" : "Minimize", exact: true }).click();
        await page.evaluate(locale => console.error("fixture while minimized " + locale), language);
        await panel.getByRole("button", { name: language === "vi" ? "Mở bảng" : "Open panel", exact: true }).click();
        await expectText(panel.locator('li[data-level="error"]'), "fixture while minimized " + language);
        await panel.getByRole("button", { name: language === "vi" ? "Xóa log" : "Clear logs", exact: true }).click();
        await panel.getByText(language === "vi" ? "Chưa có log." : "No log entries.", { exact: true }).waitFor();
        await worker.evaluate(() => {
          const detach = chrome.debugger.detach.bind(chrome.debugger);
          globalThis.monitorDetachComplete = false;
          chrome.debugger.detach = async target => {
            await detach(target);
            globalThis.monitorDetachComplete = true;
          };
        });
        await panel.getByRole("button", { name: language === "vi" ? "Đóng" : "Close", exact: true }).click();
        await panel.waitFor({ state: "detached" });
        await worker.evaluate(async () => {
          const deadline = Date.now() + 2000;
          while (!globalThis.monitorDetachComplete) {
            if (Date.now() >= deadline) throw new Error("Debugger remained attached after monitor close");
            await new Promise(resolve => setTimeout(resolve, 25));
          }
        });
        console.log(language, id, "OK");
        continue;
      }
      if (id === "SEO-08") await read.click();
      if (id === "NET-13") {
        await expectText(dialog.getByRole("status"), /Running|Đang hoạt động/);
        assert.deepEqual(await page.evaluate(() => fetch("/ok").then(response => response.json())), {});
        assert.equal(await page.evaluate(() => fetch(new Request("/other", { method: "POST", body: "test" }))
          .then(response => response.ok)), true);
      }
      if (id === "NET-10") {
        await expectText(dialog.locator("pre"), /"urlFilter": "\/ok"/);
        assert.equal(await page.evaluate(() => fetch("/ok").then(() => false, () => true)), true);
        await read.click();
        await expectText(dialog.locator("pre"), /"matchCount": (?:[0-9]+|null)/);
      } else if (id === "DATA-13") {
        await dialog.locator("canvas").waitFor();
        assert.equal(await dialog.getByRole("button", { name: /qr\.(?:svg|png)/ }).count(), 2);
      } else if (results[id]) {
        await expectText(dialog.locator("section"), results[id]);
      }
      if (id === "NET-02") {
        await expectText(dialog.locator("pre").last(), /"ok": true/);
        const previous = mutations;
        await formInput(dialog, "url", url + "/mutation");
        await dialog.locator('[name="method"]').selectOption("POST");
        const submit = dialog.locator("button[type=submit]");
        const approval = dialog.locator('[aria-labelledby="extra-confirm-question"]');
        await submit.click();
        await approval.getByRole("button", { name: language === "vi" ? "Hủy" : "Cancel", exact: true }).click();
        assert.equal(mutations, previous);
        await submit.click();
        await approval.getByRole("button", { name: language === "vi" ? "Xác nhận" : "Confirm", exact: true }).click();
        await expectText(dialog.locator("pre").last(), /"updated": true/);
        assert.equal(mutations, previous + 1);
      }
      if (["SEO-11", "NEWS-06"].includes(id)) {
        assert.doesNotMatch(await dialog.locator("pre").textContent(), /private-fixture/);
      }
      if (id === "NET-11" && await popup.evaluate(() => chrome.permissions.contains({ permissions: ["webRequest"] }))) {
        await expectText(dialog.locator("pre"), /"status": 302/);
      }
      if (id === "NEWS-02") {
        await page.evaluate(() => window.emitFixtureAd());
        await read.click();
        await expectText(dialog.locator("pre"), /"state": "filled"/);
      }
      const stop = dialog.getByRole("button", { name: language === "vi" ? "Dừng và đặt lại" : "Stop and reset", exact: true });
      if (await stop.count()) {
        await stop.click();
        await expectText(dialog.getByRole("status"), /Reset in this tab|Đã đặt lại/);
      }
      if (["NET-10", "NET-13"].includes(id)) {
        assert.deepEqual(await page.evaluate(() => fetch("/ok").then(response => response.json())), { ok: true });
      }
      if (id === "NEWS-02") assert.equal(await page.evaluate(() => window.countFixtureAdListeners()), 0);
      await dialog.getByRole("button", { name: language === "vi" ? "Đóng" : "Close", exact: true }).click();
      assert.equal(await popup.locator("#language").inputValue(), language);
      console.log(language, id, "OK");
    }
  }
  await popup.locator("#catalog-search").fill("NET-05");
  await popup.locator("#extra-NET-05").click();
  const monitor = page.locator('[data-dev-workbench-overlay="console-monitor"]');
  await expectText(monitor.getByRole("status"), /Recording/);
  await page.evaluate(() => {
    console.warn("fixture log before reload");
    sessionStorage.setItem("workbench-console-reload", "1");
  });
  await expectText(monitor.locator("li"), /fixture log before reload/);
  await monitor.getByRole("combobox").selectOption("warning");
  await monitor.getByRole("button", { name: "Minimize", exact: true }).click();
  await page.reload();
  await monitor.getByRole("button", { name: "Open panel", exact: true }).click();
  await expectText(monitor.getByRole("status"), /Recording/);
  assert.equal(await monitor.getByRole("combobox").inputValue(), "warning");
  await expectText(monitor.locator("li"), /fixture log before reload/);
  await expectText(monitor.locator("li"), /fixture log during reload/);
  await monitor.getByRole("button", { name: "Clear logs", exact: true }).click();
  await monitor.getByText("No log entries.", { exact: true }).waitFor();
  await page.reload();
  await expectText(monitor.locator("li"), /fixture log during reload/);
  assert.equal(await monitor.locator("li").filter({ hasText: /fixture log before reload/ }).count(), 0);
  await monitor.getByRole("button", { name: "Fetch/XHR", exact: true }).click();
  await page.evaluate(() => fetch("/ok?xhr=reload-preserved"));
  const previousRequest = monitor.locator("li[data-request-id]").filter({ hasText: "xhr=reload-preserved" });
  await expectText(previousRequest, /GET · Fetch · 200/);
  await monitor.getByRole("checkbox").check();
  await monitor.getByRole("searchbox").fill("reload-preserved");
  await page.reload();
  await expectText(previousRequest, /GET · Fetch · 200/);
  assert.equal(await monitor.getByRole("searchbox").inputValue(), "reload-preserved");
  assert.equal(await monitor.getByRole("checkbox").isChecked(), true);
  await monitor.getByRole("button", { name: "Close", exact: true }).click();
  await page.reload();
  assert.equal(await monitor.count(), 0);
  await popup.locator("#language").selectOption("vi");
  await popup.locator("#extra-NET-05").click();
  await expectText(monitor.getByRole("status"), /Đang ghi/);
  assert.equal(await monitor.getByRole("button", { name: "Fetch/XHR", exact: true }).getAttribute("aria-pressed"), "true");
  assert.equal(await monitor.getByRole("checkbox").isChecked(), true);
  await monitor.getByRole("checkbox").uncheck();
  await monitor.getByRole("button", { name: "Console", exact: true }).click();
  await monitor.getByRole("button", { name: "Đóng", exact: true }).click();
  await page.reload();
  await popup.locator("#extra-NET-05").click();
  await expectText(monitor.getByRole("status"), /Đang ghi/);
  assert.equal(await monitor.getByRole("button", { name: "Console", exact: true }).getAttribute("aria-pressed"), "true");
  await monitor.getByRole("button", { name: "Fetch/XHR", exact: true }).click();
  assert.equal(await monitor.getByRole("checkbox").isChecked(), false);
  await page.reload();
  await expectText(monitor.getByRole("status"), /Đang ghi/);
  const otherOrigin = "http://console-other.test/";
  await page.route(otherOrigin, route => route.fulfill({ contentType: "text/html", body: "<p>Other origin</p>" }));
  await page.goto(otherOrigin);
  await page.goto(url);
  assert.equal(await monitor.count(), 0);
  console.log("NET-05 reload, preserved view and log history, and session cleanup OK");
  assert.deepEqual(errors, []);
} finally {
  await context?.close();
  await new Promise(resolve => fixture.close(resolve));
  await rm(profile, { recursive: true, force: true, maxRetries: 4 });
}
