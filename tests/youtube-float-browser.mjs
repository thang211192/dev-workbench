import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_ENTRY
  ? pathToFileURL(process.env.PLAYWRIGHT_ENTRY).href : "playwright");
const profile = await mkdtemp(join(tmpdir(), "workbench-youtube-"));
const extension = resolve(process.env.WORKBENCH_EXTENSION_DIR || ".");
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.WORKBENCH_BROWSER,
    headless: true,
    viewport: { width: 1000, height: 700 },
    args: ["--disable-extensions-except=" + extension, "--load-extension=" + extension]
  });
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker", { timeout: 10000 });
  const popup = await context.newPage();
  await popup.goto("chrome-extension://" + new URL(worker.url()).host + "/popup.html");
  await popup.locator("#open-settings").click();
  const toggle = popup.locator("#youtube-float-toggle");
  const position = popup.locator("#youtube-float-position");
  const width = popup.locator("#youtube-float-width");
  await popup.waitForFunction(() => !document.querySelector("#youtube-float-toggle").disabled);
  assert.equal(await toggle.getAttribute("aria-checked"), "true");

  const page = context.pages()[0];
  await page.route("https://www.youtube.com/watch?*", route => route.fulfill({
    contentType: "text/html",
    body: `<!doctype html>
      <style>
        body { margin: 0; }
        #masthead-container { position: fixed; top: 0; height: 56px; }
        main { padding-top: 56px; position: relative; z-index: 0; }
        aside { position: fixed; inset: auto 0 0 auto; width: 400px; height: 250px; z-index: 1; }
        #movie_player { position: relative; width: 800px; height: 450px; }
        video { width: 100%; height: 100%; }
        .ytp-progress-bar-container { position: absolute; inset: auto 30px 30px; z-index: 1; }
        .ytp-progress-bar { position: relative; height: 12px; background: gray; }
        article { height: 1800px; }
      </style>
      <header id="masthead-container">Fixture</header>
      <main><div id="movie_player"><video class="html5-main-video" controls muted></video>
        <div class="ytp-progress-bar-container"><div class="ytp-progress-bar" role="slider" tabindex="0"></div></div>
      </div><article></article></main><aside></aside>
      <script>
        const video = document.querySelector("video");
        const sampleRate = 8000;
        const samples = sampleRate * 200;
        const wav = new Uint8Array(44 + samples);
        const header = new DataView(wav.buffer);
        const writeText = (offset, value) => wav.set(new TextEncoder().encode(value), offset);
        writeText(0, "RIFF");
        header.setUint32(4, wav.length - 8, true);
        writeText(8, "WAVEfmt ");
        header.setUint32(16, 16, true);
        header.setUint16(20, 1, true);
        header.setUint16(22, 1, true);
        header.setUint32(24, sampleRate, true);
        header.setUint32(28, sampleRate, true);
        header.setUint16(32, 1, true);
        header.setUint16(34, 8, true);
        writeText(36, "data");
        header.setUint32(40, samples, true);
        wav.fill(128, 44);
        const source = URL.createObjectURL(new Blob([wav], { type: "audio/wav" }));
        video.src = source;
        video.play();
      </script>`
  }));
  await page.goto("https://www.youtube.com/watch?v=fixture");
  await page.waitForFunction(() => {
    const video = document.querySelector("video");
    return !video.paused && video.seekable.length;
  });
  const player = page.locator("#movie_player");
  const floating = page.locator("#movie_player.dev-workbench-youtube-float");
  const close = page.locator(".dev-workbench-youtube-float-close");
  const scroll = y => page.evaluate(y => {
    scrollTo(0, y);
    return new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  }, y);
  await scroll(600);
  await floating.waitFor();
  assert.deepEqual(await floating.boundingBox(), { x: 628, y: 485.5, width: 360, height: 202.5 });
  assert.equal(await page.locator("article").evaluate(el => el.offsetTop), 506);
  assert.equal(await floating.evaluate(el => el.contains(document.elementFromPoint(800, 580))), true);

  async function checkSeek() {
    const { x, y, width, height } = await floating.locator(".ytp-progress-bar").boundingBox();
    const center = y + height / 2;
    const waitForTime = time => page.waitForFunction(expected => {
      const video = document.querySelector("video");
      return !video.seeking && Math.abs(video.currentTime - expected) < 1;
    }, time);
    await page.mouse.click(x + width / 4, center);
    await waitForTime(50);
    await page.mouse.move(x + width / 4, center);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.75, center, { steps: 8 });
    await page.mouse.up();
    await waitForTime(150);
  }

  await checkSeek();
  for (const [corner, x, y] of [
    ["top-left", 12, 68], ["top-right", 628, 68],
    ["bottom-left", 12, 485.5], ["bottom-right", 628, 485.5]
  ]) {
    await position.selectOption(corner);
    await page.waitForFunction(({ x, y }) => {
      const rect = document.querySelector("#movie_player").getBoundingClientRect();
      return rect.x === x && rect.y === y;
    }, { x, y });
  }
  for (const [locale, title, closeLabel] of [
    ["en", "YouTube floating player", "Close floating player"],
    ["vi", "Trình phát nổi YouTube", "Đóng trình phát nổi"]
  ]) {
    await popup.locator("#language").selectOption(locale);
    assert.equal(await popup.locator("#youtube-float-label").textContent(), title);
    await page.getByRole("button", { name: closeLabel }).waitFor();
  }

  await width.fill("960");
  await page.waitForFunction(() => Math.abs(document.querySelector("#movie_player").getBoundingClientRect().width - 960) < 0.1);
  await checkSeek();
  await page.locator("video").evaluate(video => video.pause());
  await page.setViewportSize({ width: 375, height: 600 });
  await page.waitForFunction(() => document.querySelector("#movie_player").getBoundingClientRect().width <= 352);
  assert.equal(await floating.count(), 1);
  await close.click();
  await floating.waitFor({ state: "detached" });
  await page.locator("video").evaluate(video => video.play());
  await scroll(650);
  assert.equal(await floating.count(), 0);
  await scroll(0);
  await page.waitForFunction(() => document.querySelector("#movie_player").getBoundingClientRect().top === 56);
  await scroll(600);
  await floating.waitFor();
  assert.equal(await page.locator("video").evaluate(video => video.src === source && !video.paused), true);
  await page.evaluate(() => {
    document.dispatchEvent(new Event("yt-navigate-start"));
    history.pushState(null, "", "/watch?v=next");
    document.dispatchEvent(new Event("yt-navigate-finish"));
  });
  await scroll(0);
  await floating.waitFor({ state: "detached" });
  await scroll(600);
  await floating.waitFor();
  await toggle.click();
  await floating.waitFor({ state: "detached" });
  assert.equal(await player.evaluate(el => el.querySelector("video").paused), false);
  await popup.reload();
  await popup.locator("#open-settings").click();
  await width.waitFor();
  await popup.waitForFunction(() => !document.querySelector("#youtube-float-width").disabled);
  assert.equal(await width.inputValue(), "960");
  await popup.waitForFunction(() => !document.querySelector("#youtube-float-toggle").disabled);
  assert.equal(await toggle.getAttribute("aria-checked"), "false");
  console.log("PASS YouTube floating player settings and playback (vi/en)");
} finally {
  try {
    await context?.close();
  } finally {
    await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
