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
const fixture = createServer((req, res) => {
  const paths = {
    "/ok": ["application/json", '{"ok":true}'],
    "/robots.txt": ["text/plain", "Sitemap: /sitemap.xml"],
    "/frame": ["text/html", '<title>Frame</title><p>child</p>'],
    "/share.svg": ["image/svg+xml", '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>']
  };
  const origin = "http://" + req.headers.host;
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
  if (req.url === "/missing") {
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
    <iframe title="Fixture frame" src="/frame"></iframe><script>window.jQuery={fn:{jquery:"test"}};</script></body></html>`);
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
    "NET-05": /fixture warning/,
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
      if (id === "SEO-05") {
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
        await expectText(dialog.getByRole("status"), /Running|Đang hoạt động/);
        await page.evaluate(() => {
          console.warn("fixture warning (top)");
          dispatchEvent(new ErrorEvent("error", { message: "fixture error" }));
          dispatchEvent(new PromiseRejectionEvent("unhandledrejection", { promise: Promise.resolve(), reason: "fixture rejection" }));
        });
        await page.frames()[1].evaluate(() => console.warn("fixture warning (iframe)"));
        await read.click();
        await expectText(dialog.locator("pre"), /fixture warning \(iframe\)/);
        assert.match(await dialog.locator("pre").textContent(), /fixture rejection/);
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
  assert.deepEqual(errors, []);
} finally {
  await context?.close();
  await new Promise(resolve => fixture.close(resolve));
  await rm(profile, { recursive: true, force: true, maxRetries: 4 });
}
