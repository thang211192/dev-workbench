import assert from "node:assert/strict";
import http from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_ENTRY
  ? pathToFileURL(process.env.PLAYWRIGHT_ENTRY).href : "playwright");
async function assertAlignedPanels(page, frame, selector) {
  for (const width of [375, 1100]) {
    await page.setViewportSize({ width, height: 720 });
    const { header, panel, radius } = await frame.locator(selector).evaluate(panel => {
      const header = document.querySelector("header");
      return {
        header: header.getBoundingClientRect().toJSON(),
        panel: panel.getBoundingClientRect().toJSON(),
        radius: getComputedStyle(header).borderRadius
      };
    });
    assert.equal(header.x, panel.x);
    assert.equal(header.width, panel.width);
    assert.equal(radius, "16px");
  }
}

const profile = await mkdtemp(join(tmpdir(), "workbench-browser-"));
const server = http.createServer((request, response) => {
  if (request.url === "/sample.json") {
    response.setHeader("Content-Type", "application/json");
    response.end('{"large":9007199254740993,"list":[true]}');
    return;
  }
  response.setHeader("Content-Type", "text/html");
  response.end('<!doctype html><title>Workbench fixture</title><button id="target" style="position:absolute;left:10px;top:20px;width:100px;height:40px">Fixture target</button><button id="second" style="position:absolute;left:140px;top:20px;width:90px;height:40px">Second target</button><video preload="none"><source src="/fixture.m3u8"></video><img loading="lazy" src="/fixture.png" srcset="/fixture-2x.png 2x"><div id="overwide" style="width:200vw;height:10px;margin-top:70px"></div><div style="width:100px;height:25px;overflow:auto"><div id="carousel-track" style="width:200vw;height:10px"></div></div><article><h1>Fixture article</h1><p>First body paragraph.</p><p></p><figcaption><p>Caption text</p></figcaption><div data-ad-slot="fixture"></div><p>Second body paragraph.</p></article><script type="application/ld+json">{"@type":"NewsArticle","headline":"Structured fixture","author":{"name":"Fixture writer"}}</script>');
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port;
const extension = resolve(process.env.WORKBENCH_EXTENSION_DIR || ".");
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.WORKBENCH_BROWSER,
    headless: true,
    args: ["--disable-extensions-except=" + extension, "--load-extension=" + extension]
  });
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker", { timeout: 10000 });
  const extensionId = new URL(worker.url()).host;
  const fixture = context.pages()[0];
  const fixtureUrl = url + "/?preview=1#viewport";
  await fixture.goto(fixtureUrl);
  const fixturePng = await fixture.evaluate(() => document.createElement("canvas").toDataURL().split(",")[1]);
  const popup = await context.newPage();
  const errors = [];
  popup.on("pageerror", error => errors.push(error.message));
  await popup.addInitScript(fixtureUrl => {
    if (location.protocol !== "chrome-extension:") return;
    const query = chrome.tabs.query.bind(chrome.tabs);
    // The popup document runs in a normal tab so Playwright can interact with it.
    chrome.tabs.query = async () => query({ url: fixtureUrl + "/*" });
    window.close = () => {};
  }, url);
  await popup.goto("chrome-extension://" + extensionId + "/popup.html");
  await fixture.bringToFront();

  const search = popup.locator("#catalog-search");
  await search.fill("lay lien ket");
  assert.equal(await popup.locator(".tool-card:visible").count(), 1);
  await popup.locator(".catalog-pin:visible").click();
  await popup.waitForFunction(() => document.querySelector(".catalog-row:not([hidden]) .catalog-pin")
    ?.getAttribute("aria-pressed") === "true");
  await search.fill("");
  await popup.locator("#pinned-grid #open-link-extractor").waitFor();
  assert.equal(await popup.locator(".tool-grid #open-link-extractor").count(), 0);
  await popup.locator('#catalog-filter button[value="favorites"]').click();
  assert.equal(await popup.locator(".tool-card:visible").count(), 1);
  await popup.reload();
  await popup.locator('#catalog-filter button[value="favorites"]').click();
  await popup.locator("#open-link-extractor").waitFor();
  await popup.locator('#catalog-filter button[value="all"]').click();

  const closedGroups = popup.locator(".catalog-group:not([open]):visible > summary");
  while (await closedGroups.count()) await closedGroups.first().click();

  for (const locale of ["vi", "en"]) {
    await popup.locator("#language").selectOption(locale);
    assert.equal(await popup.locator("#pinned-heading").textContent(), locale === "vi" ? "Công cụ yêu thích" : "Favorite tools");
    await search.fill(locale === "vi" ? "kiem tra phan tu" : "element inspector");
    await popup.locator("#open-inspector").waitFor();
    await popup.locator("#open-inspector").click();
    await fixture.bringToFront();
    const overlay = fixture.locator('[data-dev-workbench-overlay="element-inspector"]');
    await overlay.waitFor();
    assert.equal(await overlay.locator("section").getAttribute("lang"), locale);
    await fixture.locator("#target").hover();
    await overlay.locator(".highlight:not([hidden])").waitFor();
    await fixture.locator("#target").click();
    await overlay.locator("pre").filter({ hasText: "#target" }).waitFor();
    await fixture.keyboard.press("Escape");
    await overlay.waitFor({ state: "detached" });
    await search.fill("");
    await popup.locator("#open-live-css").click();
    await fixture.bringToFront();
    const css = fixture.locator('[data-dev-workbench-overlay="live-css"]');
    await css.waitFor();
    assert.equal(await css.locator("section").getAttribute("lang"), locale);
    await css.locator("textarea").fill("#target { color: rgb(1, 2, 3) }");
    await css.getByRole("button", { name: locale === "vi" ? "Áp dụng" : "Apply" }).click();
    assert.equal(await fixture.locator("#target").evaluate(node => getComputedStyle(node).color), "rgb(1, 2, 3)");
    await css.getByRole("button", { name: locale === "vi" ? "Lưu bản nháp" : "Save draft" }).click();
    await css.getByRole("status").filter({ hasText: locale === "vi" ? "Đã lưu" : "Draft saved" }).waitFor();
    await fixture.keyboard.press("Escape");
    await css.waitFor({ state: "detached" });
    assert.notEqual(await fixture.locator("#target").evaluate(node => getComputedStyle(node).color), "rgb(1, 2, 3)");
    await popup.locator("#open-live-css").click();
    await fixture.bringToFront();
    await css.locator("textarea").waitFor();
    await fixture.waitForFunction(() => document.querySelector('[data-dev-workbench-overlay="live-css"]')
      ?.shadowRoot.querySelector("textarea").value.includes("#target"));
    await css.getByRole("button", { name: locale === "vi" ? "Đặt lại" : "Reset" }).click();
    await css.getByRole("status").filter({ hasText: locale === "vi" ? "Đã xóa" : "draft cleared" }).waitFor();
    await fixture.keyboard.press("Escape");
    const pageCount = context.pages().length;
    await popup.locator("#open-responsive").click();
    await fixture.bringToFront();
    const viewer = fixture.locator('[data-dev-workbench-overlay="responsive-viewer"]');
    await viewer.waitFor();
    assert.equal(context.pages().length, pageCount);
    assert.equal(fixture.url(), fixtureUrl);
    assert.equal(await viewer.locator("form").getAttribute("lang"), locale);
    assert.equal(await viewer.locator("h2").textContent(),
      locale === "vi" ? "Xem giao diện responsive" : "Responsive Viewer");
    await viewer.locator("#preset").selectOption("375,667");
    await viewer.locator("#rotate").click();
    assert.equal(await viewer.locator("#width").inputValue(), "667");
    assert.equal(await viewer.locator("#height").inputValue(), "375");
    assert.equal(await viewer.locator("#url").inputValue(), fixtureUrl);
    const [testPage] = await Promise.all([context.waitForEvent("page"), viewer.locator("#open").click()]);
    await testPage.waitForLoadState();
    await viewer.locator("#measure").click();
    await viewer.locator("#result").filter({ hasText: /CSS px/ }).waitFor();
    const dimensions = await testPage.evaluate(() => [innerWidth, innerHeight]);
    assert.match(await viewer.locator("#result").textContent(), new RegExp(dimensions.join(" × ")));
    await Promise.all([testPage.waitForEvent("close"), viewer.locator("#stop").click()]);
    await viewer.getByRole("button", { name: locale === "vi" ? "Đóng bảng điều khiển" : "Close controls" }).click();
    await viewer.waitFor({ state: "detached" });
    await popup.locator("#open-responsive").click();
    await fixture.bringToFront();
    await viewer.locator("#url").waitFor();
    await viewer.locator("#url").press("Escape");
    await viewer.waitFor({ state: "detached" });
    await popup.locator("#open-font-inspector").click();
    await fixture.bringToFront();
    await overlay.waitFor();
    assert.equal(await overlay.locator("section").getAttribute("lang"), locale);
    await fixture.locator("#target").click();
    await overlay.locator("pre").filter({ hasText: "font-family:" }).waitFor();
    await overlay.getByRole("button", { name: locale === "vi" ? "Thống kê họ phông" : "Count font families" }).click();
    await overlay.locator("pre").filter({ hasText: locale === "vi" ? "Số phần tử đã duyệt" : "Elements scanned" }).waitFor();
    await fixture.keyboard.press("Escape");
    await overlay.waitFor({ state: "detached" });
    await popup.locator("#open-ruler").click();
    await fixture.bringToFront();
    await overlay.waitFor();
    assert.equal(await overlay.locator("section").getAttribute("lang"), locale);
    await fixture.locator("#target").click();
    await fixture.locator("#second").click();
    const measurements = overlay.locator("pre").filter({ hasText: "30.00 CSS px" });
    await measurements.waitFor();
    assert.match(await measurements.textContent(), /100\.00 × 40\.00/);
    await fixture.keyboard.press("Escape");
    await overlay.waitFor({ state: "detached" });
    await popup.locator("#open-pixel-perfect").click();
    await fixture.bringToFront();
    const pixel = fixture.locator('[data-dev-workbench-overlay="pixel-perfect"]');
    await pixel.waitFor();
    assert.equal(await pixel.locator("section").getAttribute("lang"), locale);
    await pixel.locator("input[type=file]").setInputFiles({
      name: "fixture.png", mimeType: "image/png",
      buffer: Buffer.from(fixturePng, "base64")
    });
    await pixel.locator("canvas").waitFor();
    await pixel.locator("input[type=number]").nth(0).fill("25");
    assert.match(await pixel.locator("canvas").evaluate(canvas => canvas.style.transform), /25px/);
    await pixel.getByRole("button", { name: locale === "vi" ? "Đặt lại" : "Reset" }).click();
    await pixel.locator("canvas").waitFor({ state: "hidden" });
    await fixture.keyboard.press("Escape");
    await pixel.waitFor({ state: "detached" });
    await popup.locator("#open-overflow").click();
    await fixture.bringToFront();
    const overflow = fixture.locator('[data-dev-workbench-overlay="overflow-detector"]');
    await overflow.waitFor();
    assert.equal(await overflow.locator("section").getAttribute("lang"), locale);
    const overwide = overflow.getByRole("button", { name: "#overwide", exact: true });
    await overwide.waitFor();
    await overflow.getByRole("button", { name: "#carousel-track", exact: true }).waitFor();
    assert.match(await overwide.locator("../..").evaluate(list => list.previousElementSibling.textContent),
      /Nghi ngờ làm tràn trang|Suspected page overflow/);
    assert.match(await overflow.getByRole("button", { name: "#carousel-track", exact: true }).locator("../..")
      .evaluate(list => list.previousElementSibling.textContent), /Nằm trong vùng cuộn|Inside a local horizontal scroller/);
    await fixture.keyboard.press("Escape");
    await overflow.waitFor({ state: "detached" });
    await fixture.evaluate(async () => {
      await caches.open("keep-fixture");
      await caches.open("remove-fixture");
    });
    await popup.locator('[data-tool="cache"]').click();
    await popup.locator('#cache-list input[value="remove-fixture"]').check();
    await popup.locator("#cache-review").click();
    await popup.locator("#cache-cancel").click();
    assert.deepEqual((await fixture.evaluate(() => caches.keys())).sort(), ["keep-fixture", "remove-fixture"]);
    await popup.locator("#cache-review").click();
    await popup.locator("#cache-confirm").click();
    await popup.locator("#cache-status").filter({ hasText: /Caches removed 1|Số bộ đệm đã xóa 1/ }).waitFor();
    assert.deepEqual(await fixture.evaluate(() => caches.keys()), ["keep-fixture"]);
    await popup.locator("#back").click();
    const tabCount = context.pages().length;
    await popup.locator("#open-json-formatter").click();
    await fixture.bringToFront();
    const formatterOverlay = fixture.locator('[data-dev-workbench-overlay="json-formatter"]');
    const formatter = formatterOverlay.frameLocator("iframe");
    await formatter.locator("#source-label").filter({ hasText: locale === "vi" ? "JSON đầu vào" : "JSON input" }).waitFor();
    assert.equal(context.pages().length, tabCount);
    assert.equal(fixture.url(), fixtureUrl);
    const originalViewport = fixture.viewportSize();
    await assertAlignedPanels(fixture, formatter, ".json-editors");
    await fixture.setViewportSize(originalViewport);
    await formatter.locator("#source").fill('{"big":9007199254740993,"list":[true]}');
    await formatter.locator("#indent").selectOption("4");
    await formatter.locator("#format").click();
    assert.match(await formatter.locator("#output").inputValue(), /\n {4}"big": 9007199254740993/);
    await formatter.locator("#minify").click();
    assert.equal(await formatter.locator("#output").inputValue(), '{"big":9007199254740993,"list":[true]}');
    await formatter.locator("#search").fill("true");
    await formatter.locator("#tree code").filter({ hasText: "/list/0 = true" }).waitFor();
    await formatter.locator("#source").fill("{bad");
    await formatter.locator("#validate").click();
    await formatter.locator("#status").filter({ hasText: /JSON không hợp lệ|Invalid JSON/ }).waitFor();
    if (locale === "vi") {
      await formatter.getByRole("button", { name: "Đóng", exact: true }).click();
    } else {
      await formatter.locator("#source").press("Escape");
    }
    await formatterOverlay.waitFor({ state: "detached" });

    await fixture.evaluate(() => {
      const parent = document.createElement("div");
      parent.id = "layer-fixture";
      parent.style.cssText = "position:absolute;top:48px;left:10px;opacity:.8;display:grid;grid-template-columns:90px 90px;gap:12px";
      parent.innerHTML = '<button id="layer-item" style="position:relative;z-index:9">Layer A</button><button>Layer B</button>';
      document.body.append(parent);
    });
    const sharedOverlay = fixture.locator('[data-dev-workbench-overlay="element-inspector"]');
    await popup.locator("#open-z-index").click();
    await fixture.bringToFront();
    await sharedOverlay.waitFor();
    await fixture.locator("#layer-item").click();
    const stackReport = sharedOverlay.locator("pre");
    await stackReport.filter({ hasText: "#layer-fixture · opacity: 0.8" }).waitFor();
    assert.match(await stackReport.textContent(), /z-index: 9/);
    assert.match(await stackReport.textContent(), locale === "vi" ? /Ngữ cảnh xếp lớp/ : /Stacking contexts/);
    await fixture.keyboard.press("Escape");
    await sharedOverlay.waitFor({ state: "detached" });

    await popup.locator("#open-layout").click();
    await fixture.bringToFront();
    await sharedOverlay.waitFor();
    await fixture.locator("#layer-item").click();
    const layoutReport = sharedOverlay.locator("pre");
    await layoutReport.filter({ hasText: "grid-template-columns: 90px 90px" }).waitFor();
    assert.match(await layoutReport.textContent(), /column-gap: 12px/);
    const itemHighlights = sharedOverlay.locator(".highlight.reference:not([hidden])");
    assert.equal(await itemHighlights.count(), 2);
    await sharedOverlay.getByRole("button", { name: locale === "vi" ? "Hiện phần tử con" : "Show items" }).click();
    await itemHighlights.first().waitFor({ state: "detached" });
    await fixture.locator("#layer-fixture").evaluate(node => { node.style.display = "flex"; node.style.flexDirection = "column"; });
    await layoutReport.filter({ hasText: "flex-direction: column" }).waitFor();
    await fixture.keyboard.press("Escape");
    await sharedOverlay.waitFor({ state: "detached" });
    await fixture.locator("#layer-fixture").evaluate(node => node.remove());

    const target = fixture.locator("#target");
    const targetSize = await target.boundingBox();
    const originalOutline = await target.evaluate(node => getComputedStyle(node).outlineStyle);
    await popup.locator("#open-outline").click();
    await fixture.bringToFront();
    const outline = fixture.locator('[data-dev-workbench-overlay="html-outline"]');
    await outline.waitFor();
    assert.equal(await outline.locator("section").getAttribute("lang"), locale);
    assert.equal(await target.evaluate(node => getComputedStyle(node).outlineStyle), "solid");
    assert.deepEqual(await target.boundingBox(), targetSize);
    await outline.locator("select").selectOption("landmarks");
    assert.equal(await target.evaluate(node => getComputedStyle(node).outlineStyle), originalOutline);
    await outline.locator("select").selectOption("interactive");
    assert.equal(await target.evaluate(node => getComputedStyle(node).outlineStyle), "solid");
    await outline.locator('input[type="checkbox"]').uncheck();
    assert.equal(await target.evaluate(node => getComputedStyle(node).outlineStyle), originalOutline);
    await outline.locator('input[type="checkbox"]').check();
    await fixture.keyboard.press("Escape");
    await outline.waitFor({ state: "detached" });
    assert.equal(await target.evaluate(node => getComputedStyle(node).outlineStyle), originalOutline);


    await fixture.evaluate(() => {
      const button = document.createElement("button");
      button.id = "contrast-fixture";
      button.textContent = "Contrast fixture";
      button.style.cssText = "position:absolute;left:10px;top:60px;background:white;color:black;font-size:16px;border:2px solid rgb(255,0,0)";
      document.body.append(button);
    });
    await popup.locator("#open-contrast").click();
    await fixture.bringToFront();
    await sharedOverlay.waitFor();
    await fixture.locator("#contrast-fixture").click();
    const contrastReport = sharedOverlay.locator("pre");
    await contrastReport.filter({ hasText: locale === "vi" ? "21,00:1" : "21.00:1" }).waitFor();
    assert.match(await contrastReport.textContent(), locale === "vi" ? /Đạt ngưỡng/ : /Meets threshold/);
    await fixture.locator("#contrast-fixture").evaluate(node => {
      node.style.backgroundImage = "linear-gradient(white, black)";
    });
    await contrastReport.filter({ hasText: locale === "vi" ? /Chưa xác định/ : /Contrast is unknown/ }).waitFor();
    await fixture.keyboard.press("Escape");
    await sharedOverlay.waitFor({ state: "detached" });

    await popup.locator('[data-tool="palette"]').click();
    const paletteFilter = popup.locator("#palette-filter");
    await paletteFilter.selectOption("border");
    const red = popup.locator("#palette-results li").filter({ hasText: "rgb(255, 0, 0) · 1" });
    await red.waitFor();
    await paletteFilter.selectOption("text");
    await red.waitFor({ state: "detached" });
    await popup.locator("#back").click();
    await fixture.locator("#contrast-fixture").evaluate(node => node.remove());


    await fixture.evaluate(() => {
      const wrapper = document.createElement("div");
      wrapper.id = "edit-fixture";
      wrapper.style.cssText = "position:absolute;top:70px;left:10px";
      wrapper.innerHTML = '<h2 id="editable-title">Original heading</h2><input type="password" id="edit-password" value="fixture-only" aria-label="Fixture password">';
      document.body.append(wrapper);
    });
    const beforeEditTabs = context.pages().length;
    await popup.locator("#open-edit-page").click();
    await fixture.bringToFront();
    await sharedOverlay.waitFor();
    await fixture.locator("#edit-password").click();
    assert.equal(await sharedOverlay.locator("textarea").isDisabled(), true);
    assert.equal(await fixture.locator("#edit-password").inputValue(), "fixture-only");
    await sharedOverlay.getByRole("button", { name: locale === "vi" ? "Chọn lại" : "Pick again" }).click();
    const title = fixture.locator("#editable-title");
    await title.click();
    const preview = sharedOverlay.locator("textarea");
    assert.equal(await preview.inputValue(), "Original heading");
    const apply = sharedOverlay.getByRole("button", { name: locale === "vi" ? "Áp dụng" : "Apply", exact: true });
    await preview.fill("<b>Preview heading</b>");
    await apply.click();
    assert.equal(await title.textContent(), "<b>Preview heading</b>");
    assert.equal(await title.locator("b").count(), 0);
    await preview.fill("Second preview");
    await apply.click();
    await sharedOverlay.getByRole("button", { name: locale === "vi" ? "Hoàn tác" : "Undo", exact: true }).click();
    assert.equal(await title.textContent(), "<b>Preview heading</b>");
    await sharedOverlay.getByRole("button", { name: locale === "vi" ? "Khôi phục tất cả" : "Restore all" }).click();
    assert.equal(await title.textContent(), "Original heading");
    await preview.fill("Temporary edit");
    await apply.click();
    await fixture.keyboard.press("Escape");
    await sharedOverlay.waitFor({ state: "detached" });
    assert.equal(await title.textContent(), "Original heading");
    assert.equal(context.pages().length, beforeEditTabs);
    await fixture.locator("#edit-fixture").evaluate(node => node.remove());

    const storedValue = '<b>fixture value</b>\nSecond line';
    await fixture.evaluate(value => {
      localStorage.setItem("empty-key", "");
      sessionStorage.setItem("test-key", value);
    }, storedValue);
    await popup.locator('[data-tool="storage"]').click();
    await popup.locator("#storage-kind").selectOption("localStorage");
    const emptyRow = popup.locator("#storage-list li").filter({ hasText: "empty-key" });
    await emptyRow.waitFor();
    assert.equal(await emptyRow.locator("span").textContent(), locale === "vi" ? "(Giá trị trống)" : "(Empty value)");
    await popup.locator("#storage-kind").selectOption("sessionStorage");
    const storageRow = popup.locator("#storage-list li").filter({ hasText: "test-key" });
    await storageRow.locator("button").click();
    assert.equal(await storageRow.locator("span").textContent(), storedValue);
    assert.equal(await storageRow.locator("b").count(), 0);
    await popup.locator("#storage-value").fill("changed");
    await popup.locator("#storage-save").click();
    await popup.locator("#storage-status").filter({ hasText: /Value written|Đã ghi giá trị/ }).waitFor();
    assert.equal(await fixture.evaluate(() => sessionStorage.getItem("test-key")), "changed");
    assert.equal(await storageRow.locator("span").textContent(), "changed");
    await popup.locator("#storage-delete").click();
    await popup.locator("#storage-cancel").click();
    assert.equal(await fixture.evaluate(() => sessionStorage.getItem("test-key")), "changed");
    await popup.locator("#storage-delete").click();
    await popup.locator("#storage-confirm").click();
    await popup.locator("#storage-status").filter({ hasText: /Key deleted|Đã xóa khóa/ }).waitFor();
    assert.equal(await fixture.evaluate(() => sessionStorage.getItem("test-key")), null);
    await popup.locator("#back").click();
    await popup.locator('[data-tool="media"]').click();
    await popup.locator("#media-results li").filter({ hasText: / · src · HLS · .*fixture\.m3u8/ }).waitFor();
    assert.match(await popup.locator("#media-results li").filter({ hasText: / · src · HLS · .*fixture\.m3u8/ }).textContent(), /HLS/);
    await popup.locator("#media-filter").selectOption("image");
    await popup.locator("#media-results li").filter({ hasText: / · srcset · .*fixture-2x\.png/ }).waitFor();
    assert.doesNotMatch(await popup.locator("#media-results").textContent(), /fixture.m3u8/);
    await popup.locator("#media-filter").selectOption("all");
    await popup.locator("#back").click();
    await popup.locator('[data-tool="article"]').click();
    const article = popup.locator("#article-view");
    await article.locator("[data-output] label").first().waitFor();
    const articleTitle = article.locator("[data-output] input").first();
    assert.equal(await articleTitle.inputValue(), "Structured fixture");
    assert.match(await article.locator("[data-output]").textContent(), /JSON-LD.headline/);
    await articleTitle.fill("Edited fixture");
    await article.locator("[data-output] small").filter({ hasText: /Nhập thủ công|Manually entered/ }).waitFor();
    await popup.locator("#back").click();

    await popup.locator('[data-tool="paragraph"]').click();
    const paragraph = popup.locator("#paragraph-view");
    await paragraph.locator("[data-output] ul").filter({ hasText: /đứng trước 3|Preceding paragraphs 3/ }).waitFor({ timeout: 5000 })
      .catch(async error => { throw new Error(await paragraph.textContent(), { cause: error }); });
    assert.equal(await paragraph.locator("[data-output] ol li").count(), 4);
    await paragraph.locator("#paragraph-mode").selectOption("text");
    await paragraph.locator("[data-output] ul").filter({ hasText: /đứng trước 1|Preceding paragraphs 1/ }).waitFor();
    assert.equal(await paragraph.locator("[data-output] ol li").count(), 2);
    await paragraph.locator("#paragraph-mode").selectOption("dom");
    await paragraph.locator("[data-output] ul").filter({ hasText: /đứng trước 3|Preceding paragraphs 3/ }).waitFor({ timeout: 5000 })
      .catch(async error => { throw new Error(await paragraph.textContent(), { cause: error }); });
    await popup.locator("#back").click();
  }

  async function pageToolOpen(name) {
    return popup.evaluate(async key => {
      const [tab] = await chrome.tabs.query({});
      const [injection] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: id => globalThis[id] instanceof Node ? globalThis[id].isConnected : Boolean(globalThis[id]),
        args: [key]
      });
      return injection.result;
    }, name);
  }

  await popup.locator('[data-tool="cors"]').click();
  await popup.locator("#status").filter({ hasText: "Disabled" }).waitFor();
  assert.equal(await popup.locator("#tab-origin").textContent(), url);
  await popup.locator("#back").click();
  await popup.locator('[data-tool="seo"]').click();
  await popup.locator("#seo-report").filter({ hasText: "Workbench fixture" }).waitFor();
  await popup.locator("#back").click();
  for (const [button, key] of [
    ["#open-link-extractor", "devWorkbenchLinkExtractor"],
    ["#open-screenshot", "devWorkbenchScreenshot"]
  ]) {
    await popup.locator(button).click();
    await fixture.bringToFront();
    for (let attempt = 0; attempt < 10 && !(await pageToolOpen(key)); attempt++) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.equal(await pageToolOpen(key), true);
    await fixture.keyboard.press("Escape");
    for (let attempt = 0; attempt < 10 && (await pageToolOpen(key)); attempt++) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.equal(await pageToolOpen(key), false);
  }
  await fixture.goto(url + "/sample.json");
  await fixture.locator("pre.dev-workbench-json").waitFor();
  assert.match(await fixture.locator("pre").textContent(), /9007199254740993/);
  const collapse = fixture.locator(".dev-workbench-json-toggle").first();
  await collapse.click();
  assert.equal(await collapse.getAttribute("aria-expanded"), "false");



  // User scripts require a separate browser opt-in. Change only this temporary profile.
  await fixture.goto(fixtureUrl);
  const liveJs = popup.locator("#live-js-view");
  const launchLiveJs = popup.locator('[data-tool="live-js"]');
  for (const locale of ["vi", "en"]) {
    await popup.locator("#language").selectOption(locale);
    await launchLiveJs.click();
    await liveJs.getByRole("status").filter({ hasText: locale === "vi" ? "Cho phép tập lệnh người dùng" : "Allow User Scripts" }).waitFor();
    assert.equal(await liveJs.locator('button[type="submit"]').isDisabled(), true);
    await popup.locator("#back").click();
  }
  const settingsPage = await context.newPage();
  const isEdge = /Edg\//.test(await fixture.evaluate(() => navigator.userAgent));
  await settingsPage.goto((isEdge ? "edge" : "chrome") + "://extensions/?id=" + extensionId);
  // Edge 158 renders an unnamed fluent-switch next to the row title, so locate it through the row.
  const userScriptsToggle = isEdge ? settingsPage.locator("standard-row")
    .filter({ has: settingsPage.locator('[slot="title"]', { hasText: /^Allow User Scripts$/i }) }).locator("fluent-switch") :
    settingsPage.locator("#allow-user-scripts cr-toggle");
  await userScriptsToggle.click();
  await settingsPage.close();
  await fixture.bringToFront();

  for (const locale of ["vi", "en"]) {
    await popup.locator("#language").selectOption(locale);
    await launchLiveJs.click();
    await liveJs.locator("output").filter({ hasText: url }).waitFor();
    const source = liveJs.locator("textarea");
    const run = liveJs.locator('button[type="submit"]');
    await source.fill('document.documentElement.dataset.workbenchLiveJs = "' + locale + '";');
    const pagesBeforeRun = context.pages().length;
    await run.click();
    await liveJs.getByRole("status").filter({ hasText: locale === "vi" ? "Đã chạy đoạn mã" : "Snippet ran" }).waitFor();
    assert.equal(await fixture.locator("html").getAttribute("data-workbench-live-js"), locale);
    assert.equal(context.pages().length, pagesBeforeRun);
    assert.equal(await liveJs.locator("[data-result] pre").textContent(), '"' + locale + '"');
    await source.fill('throw new Error("fixture boom")');
    await run.click();
    await liveJs.locator("[data-result] pre").filter({ hasText: "fixture boom" }).waitFor();
    await liveJs.locator("[data-result] pre").filter({ hasText: locale === "vi" ? "Đoạn mã báo lỗi" : "The snippet threw" }).waitFor();
    await popup.locator("#back").click();
  }
  await launchLiveJs.click();
  await liveJs.locator("output").filter({ hasText: url }).waitFor();
  await fixture.reload();
  await liveJs.locator("textarea").fill('document.documentElement.dataset.workbenchLiveJs = "stale";');
  await liveJs.locator('button[type="submit"]').click();
  await liveJs.getByRole("status").filter({ hasText: "Could not run" }).waitFor();
  assert.equal(await fixture.locator("html").getAttribute("data-workbench-live-js"), null);
  await popup.locator("#back").click();

  // QA-04 through QA-06 exercise tool cleanup and the unsupported-tab fallback.
  await fixture.goto(fixtureUrl);
  const inspectorHost = fixture.locator('[data-dev-workbench-overlay="element-inspector"]');
  const inspectorButton = popup.locator("#open-inspector");
  async function openInspector() {
    await fixture.bringToFront();
    await inspectorButton.click();
    await inspectorHost.waitFor();
    assert.equal(await inspectorHost.count(), 1);
  }
  for (let pass = 0; pass < 10; pass++) {
    await openInspector();
    await fixture.keyboard.press("Escape");
    await inspectorHost.waitFor({ state: "detached" });
  }

  await openInspector();
  await fixture.locator("#target").click();
  await fixture.locator("#target").evaluate(element => {
    element.style.transform = "scale(1.5)";
    element.style.transformOrigin = "top left";
  });
  await inspectorHost.locator("pre").filter({ hasText: "150.00 × 60.00 CSS px" }).waitFor();
  assert.equal(await inspectorHost.locator(".highlight:not([hidden])").evaluate(element => element.style.width), "150px");
  // Headless tabs can remain visible after bringToFront. Exercise the visibility hook directly.
  await popup.evaluate(async () => {
    const [tab] = await chrome.tabs.query({});
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        Object.defineProperty(document, "hidden", { configurable: true, value: true });
        try { document.dispatchEvent(new Event("visibilitychange")); }
        finally { delete document.hidden; }
      }
    });
  });
  await inspectorHost.waitFor({ state: "detached" });

  await openInspector();
  await fixture.reload();
  await inspectorHost.waitFor({ state: "detached" });
  await openInspector();
  await fixture.keyboard.press("Escape");
  await inspectorHost.waitFor({ state: "detached" });

  await fixture.goto("about:blank");
  for (const locale of ["vi", "en"]) {
    await popup.locator("#language").selectOption(locale);
    await inspectorButton.click();
    const launchStatus = popup.locator("#inspector-launch-status[data-state=unsupported]");
    await launchStatus.filter({ hasText: locale === "vi" ? "Công cụ chỉ hỗ trợ" : "This tool requires" }).waitFor();
    const pageCount = context.pages().length;
    await popup.locator("#open-responsive").click();
    await popup.locator("#responsive-launch-status[data-state=unsupported]")
      .filter({ hasText: locale === "vi" ? "Công cụ chỉ hỗ trợ" : "This tool requires" }).waitFor();
    assert.equal(context.pages().length, pageCount);
  }

  assert.deepEqual(errors, []);
  console.log("PASS catalog persistence and VI/EN Inspector, Live CSS, Responsive Viewer, Font Inspector, Pixel Ruler, Pixel Perfect, Overflow Detector, Cache Cleaner, JSON tools, Web Storage Manager, Media Extractor, Article Inspector and Paragraph Inspector; CSS-04 Live JS, CSS-05/CSS-06/CSS-07/UI-05/UI-06/UI-07, repeat launch, navigation cleanup, transform and unsupported fallback on " + context.browser()?.version());
} finally {
  await context?.close();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 3 });
}
