import { liveJsCopy, setupLiveJsEditor } from "./live-js-editor.js";
import { editPageCopy, editPageOptions } from "./edit-page.js";
import { contrastCopy, contrastOptions } from "./contrast-checker.js";
import { paletteCopy, setupPaletteExtractor } from "./palette-extractor.js";
import { outlineCopy, startHtmlOutline } from "./html-outline.js";
import { layoutCopy, layoutOptions } from "./layout-inspector.js";
import { zIndexCopy, zIndexOptions } from "./z-index-inspector.js";
import { reportCopy } from "./workbench-report.js";
import { articleCopy, setupArticleInspector } from "./article-inspector.js";
import { paragraphCopy, setupParagraphInspector } from "./paragraph-inspector.js";
import { mediaCopy, setupMediaExtractor } from "./media-extractor.js";
import { storageCopy, setupStorageManager } from "./storage-manager.js";
import { cacheCopy, setupCacheCleaner } from "./cache-cleaner.js";
import { overflowCopy, startOverflowDetector } from "./overflow-detector.js";
import { pixelPerfectCopy, startPixelPerfect } from "./pixel-perfect.js";
import { rulerCopy, rulerOptions } from "./pixel-ruler.js";
import { fontInspectorCopy, fontInspectorOptions } from "./font-inspector.js";
import { responsiveCopy, responsiveLabels, startResponsiveViewer } from "./responsive-viewer.js";
import { liveCssCopy, startLiveCss } from "./live-css.js";
import { inspectorCopy, startElementInspector } from "./element-inspector.js";
import { setupTabTool } from "./workbench-tab.js";
import { setupCatalog } from "./workbench-catalog.js";
import { setupExtraTools } from "./workbench-extra.js";
import { startScreenshotCapture } from "./screenshot-overlay.js";
import { startColorPicker } from "./color-picker.js";
import { openLinkExtractor } from "./link-extractor.js";
import { setupSeo } from "./seo-meta.js";

const toggle = document.querySelector("#toggle");
const statusLabel = document.querySelector("#status");
const toolStatus = document.querySelector("#tool-status");
const toolList = document.querySelector("#tool-list");
const back = document.querySelector("#back");
const originLabel = document.querySelector("#tab-origin");
const unsupported = document.querySelector("#unsupported");
const error = document.querySelector("#error");
const rules = chrome.declarativeNetRequest;
const language = document.querySelector("#language");
const settingsButton = document.querySelector("#open-settings");
const jsonToggle = document.querySelector("#json-toggle");
const settingsError = document.querySelector("#settings-error");
const labels = [...document.querySelectorAll("[data-key]")];
const messages = {
  vi: {
    ...Object.fromEntries(labels.map(el => [el.dataset.key, el.textContent])),
    on: "Đang bật", off: "Đang tắt", loading: "Đang tải…", failed: "Cần kiểm tra",
    error: "Không thể cập nhật trạng thái. Hãy mở lại tiện ích để thử lại.",
    switchLabel: "Cho phép CORS trong tab này", languageLabel: "Ngôn ngữ"
  },
  en: {
    jsonFormatterTitle: "JSON Formatter and Viewer", jsonFormatterSummary: "Validate, format, minify and search a JSON tree",
    jsonFormatterError: "Could not open JSON Formatter on this page. Try another web page.", tools: "Tools", back: "Tools", corsSummary: "Cross-origin API calls in this tab",
    intro: "Allow the page in this tab to load APIs and resources over HTTP or HTTPS.",
    scope: "Where it applies", origin: "Requesting page", tabOnly: "This tab only", destination: "Destination", urls: "Any HTTP/HTTPS URL",
    unsupported: "Open an HTTP or HTTPS page to enable CORS.",
    conditions: "Usage notes", help: "Use fetch or XMLHttpRequest without credentials. If the browser sends an OPTIONS request, the API must return a 2xx status.",
    on: "Enabled", off: "Disabled", loading: "Loading…", failed: "Check status",
    error: "Couldn’t update the status. Reopen the extension to try again.",
    switchLabel: "Allow CORS in this tab", languageLabel: "Language",
    settings: "Settings", jsonSetting: "Automatic JSON viewer",
    jsonSettingHelp: "Highlight JSON and collapse nested sections when you open a URL in a tab.",
    youtubeFloat: "YouTube floating player",
    youtubeFloatHelp: "Keep watching when you scroll past the video.",
    youtubeFloatPosition: "Position",
    youtubeFloatTopRight: "Top right", youtubeFloatTopLeft: "Top left",
    youtubeFloatBottomRight: "Bottom right", youtubeFloatBottomLeft: "Bottom left",
    youtubeFloatWidth: "Width",
    youtubeVolume: "Scroll to adjust YouTube volume",
    youtubeVolumeHelp: "Hover over the video player and scroll up to raise the volume or down to lower it.",
    youtubeVolumeStep: "Volume change per scroll notch (%)",
    facebookReels: "Auto-advance Facebook Reels",
    facebookReelsHelp: "Advance when a Reel ends and skip sponsored Reels or videos over the duration limit.",
    tiktokAutoScroll: "Auto-scroll TikTok",
    tiktokAutoScrollHelp: "Advance when a video ends and skip LIVE posts or videos over the duration limit.",
    maxVideoDuration: "Maximum video duration",
    settingsError: "Could not update settings. Reopen the extension to try again.",
    colorSummary: "Pick colors from a web page",
    colorOpenError: "Could not start the color picker on this page. Try another web page.",
    screenshotTitle: "Screenshot", screenshotSummary: "Capture an area, the screen or a full page",
    screenshotError: "Could not open the screenshot editor on this page. Try another web page.",
    linkTitle: "Link Extractor", linkSummary: "Select a block, filter and copy URLs",
    linkError: "Could not open the link extractor on this page.",
    seoSummary: "Inspect SEO on the current page", seoRefresh: "Rescan"
  }
};
for (const locale of ["vi", "en"]) Object.assign(messages[locale], inspectorCopy[locale], cacheCopy[locale], storageCopy[locale], mediaCopy[locale], reportCopy[locale], articleCopy[locale], paragraphCopy[locale], {
  responsiveTitle: responsiveCopy[locale].responsiveTitle,
  responsiveSummary: responsiveCopy[locale].responsiveSummary,
  overflowTitle: overflowCopy[locale].overflowTitle, overflowSummary: overflowCopy[locale].overflowSummary,
  pixelTitle: pixelPerfectCopy[locale].pixelTitle, pixelSummary: pixelPerfectCopy[locale].pixelSummary,
  rulerTitle: rulerCopy[locale].rulerTitle, rulerSummary: rulerCopy[locale].rulerSummary,
  editPageTitle: editPageCopy[locale].editPageTitle, editPageSummary: editPageCopy[locale].editPageSummary,
  ...liveJsCopy[locale], ...paletteCopy[locale], contrastTitle: contrastCopy[locale].contrastTitle, contrastSummary: contrastCopy[locale].contrastSummary,
  outlineTitle: outlineCopy[locale].outlineTitle, outlineSummary: outlineCopy[locale].outlineSummary,
  layoutTitle: layoutCopy[locale].layoutTitle, layoutSummary: layoutCopy[locale].layoutSummary,
  zIndexTitle: zIndexCopy[locale].zIndexTitle, zIndexSummary: zIndexCopy[locale].zIndexSummary,
  fontTitle: fontInspectorCopy[locale].fontTitle, fontSummary: fontInspectorCopy[locale].fontSummary,
  liveCssTitle: liveCssCopy[locale].liveCssTitle, liveCssSummary: liveCssCopy[locale].liveCssSummary
});
let state = "loading";
let page;
let ruleId;
language.value = localStorage.getItem("language") === "en" ? "en" : "vi";

function render() {
  const copy = messages[language.value];
  document.documentElement.lang = language.value;
  labels.forEach(el => { el.textContent = copy[el.dataset.key]; });
  toggle.setAttribute("aria-label", copy.switchLabel);
  language.setAttribute("aria-label", copy.languageLabel);
  settingsButton.setAttribute("aria-label", copy.settings);
  settingsButton.title = copy.settings;
  statusLabel.textContent = copy[state];
  toolStatus.setAttribute("aria-label", copy[state]);
  toolStatus.title = copy[state];
  toolStatus.dataset.state = state;
  error.textContent = copy.error;
}

let activeTool;
document.querySelectorAll("[data-tool]").forEach(button => {
  const view = document.getElementById(button.dataset.tool + "-view");
  button.addEventListener("click", () => {
    activeTool = { button, view };
    toolList.hidden = true;
    back.hidden = false;
    view.hidden = false;
    view.querySelector("h2").focus();
  });
});
back.addEventListener("click", () => {
  activeTool.view.hidden = true;
  back.hidden = true;
  toolList.hidden = false;
  activeTool.button.focus();
});

chrome.storage.local.get({ jsonViewerEnabled: true }).then(({ jsonViewerEnabled }) => {
  jsonToggle.setAttribute("aria-checked", String(jsonViewerEnabled !== false));
  jsonToggle.disabled = false;
}).catch(() => { settingsError.hidden = false; });

jsonToggle.addEventListener("click", async () => {
  const enabled = jsonToggle.getAttribute("aria-checked") === "true";
  jsonToggle.disabled = true;
  settingsError.hidden = true;
  try {
    await chrome.storage.local.set({ jsonViewerEnabled: !enabled });
    jsonToggle.setAttribute("aria-checked", String(!enabled));
  } catch {
    settingsError.hidden = false;
  } finally {
    jsonToggle.disabled = false;
  }
});

const youtubeVolumeToggle = document.querySelector("#youtube-volume-toggle");
const youtubeVolumeError = document.querySelector("#youtube-volume-error");

chrome.storage.local.get({ youtubeVolumeEnabled: true }).then(settings => {
  youtubeVolumeToggle.setAttribute("aria-checked", String(settings.youtubeVolumeEnabled));
  youtubeVolumeToggle.disabled = false;
}).catch(() => { youtubeVolumeError.hidden = false; });

youtubeVolumeToggle.addEventListener("click", async () => {
  const enabled = youtubeVolumeToggle.getAttribute("aria-checked") !== "true";
  youtubeVolumeToggle.disabled = true;
  youtubeVolumeError.hidden = true;
  try {
    await chrome.storage.local.set({ youtubeVolumeEnabled: enabled });
    youtubeVolumeToggle.setAttribute("aria-checked", String(enabled));
  } catch {
    youtubeVolumeError.hidden = false;
  } finally {
    youtubeVolumeToggle.disabled = false;
  }
});

function setupRangeSetting(id, setting, error, formatValue) {
  const control = document.getElementById(id);
  const display = document.getElementById(id + "-value");
  let savedValue = control.valueAsNumber;
  let pendingWrite = Promise.resolve();

  function renderValue() {
    const value = formatValue(control.valueAsNumber);
    display.textContent = value;
    control.setAttribute("aria-valuetext", value);
  }

  chrome.storage.local.get({ [setting]: savedValue }).then(settings => {
    control.value = settings[setting];
    savedValue = control.valueAsNumber;
    renderValue();
    control.disabled = false;
  }).catch(() => { error.hidden = false; });

  renderValue();
  language.addEventListener("change", renderValue);
  control.addEventListener("input", renderValue);
  control.addEventListener("change", () => {
    const value = control.valueAsNumber;
    pendingWrite = pendingWrite.then(async () => {
      error.hidden = true;
      try {
        await chrome.storage.local.set({ [setting]: value });
        savedValue = value;
      } catch {
        error.hidden = false;
        if (control.valueAsNumber === value) {
          control.value = savedValue;
          renderValue();
        }
      }
    });
  });
}

setupRangeSetting("youtube-volume-step", "youtubeVolumeStep", youtubeVolumeError, value => value + "%");
const youtubeFloatError = document.getElementById("youtube-float-error");
const youtubeFloatPosition = document.getElementById("youtube-float-position");
let savedYoutubeFloatPosition = "bottom-right";
setupAutoScrollToggle("youtube-float", "youtubeFloatEnabled");
setupRangeSetting("youtube-float-width", "youtubeFloatWidth", youtubeFloatError, value => value + " px");

chrome.storage.local.get({ youtubeFloatPosition: "bottom-right" }).then(settings => {
  if ([...youtubeFloatPosition.options].some(option => option.value === settings.youtubeFloatPosition)) {
    savedYoutubeFloatPosition = settings.youtubeFloatPosition;
  }
  youtubeFloatPosition.value = savedYoutubeFloatPosition;
  youtubeFloatPosition.disabled = false;
}).catch(() => { youtubeFloatError.hidden = false; });

youtubeFloatPosition.addEventListener("change", async () => {
  youtubeFloatPosition.disabled = true;
  youtubeFloatError.hidden = true;
  try {
    await chrome.storage.local.set({ youtubeFloatPosition: youtubeFloatPosition.value });
    savedYoutubeFloatPosition = youtubeFloatPosition.value;
  } catch {
    youtubeFloatError.hidden = false;
    youtubeFloatPosition.value = savedYoutubeFloatPosition;
  } finally {
    youtubeFloatPosition.disabled = false;
  }
});

function formatMinutes(value) {
  return new Intl.NumberFormat(language.value, { style: "unit", unit: "minute" }).format(value);
}

function formatDuration(value) {
  if (value < 60) return formatMinutes(value);
  const hours = new Intl.NumberFormat(language.value, { style: "unit", unit: "hour" })
    .format(Math.floor(value / 60));
  const minutes = value % 60;
  return minutes ? hours + " " + formatMinutes(minutes) : hours;
}

setupRangeSetting("facebook-max-duration", "facebookReelsMaxDurationMinutes",
  document.getElementById("facebook-max-duration-error"), formatDuration);
setupRangeSetting("tiktok-max-duration", "tiktokMaxDurationMinutes",
  document.getElementById("tiktok-max-duration-error"), formatMinutes);

function setupAutoScrollToggle(id, setting) {
  const control = document.getElementById(id + "-toggle");
  const error = document.getElementById(id + "-error");
  chrome.storage.local.get({ [setting]: true }).then(settings => {
    control.setAttribute("aria-checked", String(settings[setting] !== false));
    control.disabled = false;
  }).catch(() => { error.hidden = false; });

  control.addEventListener("click", async () => {
    const enabled = control.getAttribute("aria-checked") !== "true";
    control.disabled = true;
    error.hidden = true;
    try {
      await chrome.storage.local.set({ [setting]: enabled });
      control.setAttribute("aria-checked", String(enabled));
    } catch {
      error.hidden = false;
    } finally {
      control.disabled = false;
    }
  });
}

setupAutoScrollToggle("facebook-reels", "facebookReelsEnabled");
setupAutoScrollToggle("tiktok-auto-scroll", "tiktokAutoScrollEnabled");

const openColorPicker = document.querySelector("#open-color-picker");
const colorOpenError = document.querySelector("#color-open-error");
openColorPicker.addEventListener("click", async () => {
  openColorPicker.disabled = true;
  colorOpenError.hidden = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !/^https?:\/\//i.test(tab.url ?? "")) throw new Error();
    const [target] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => Boolean(globalThis.devWorkbenchColorPicker?.open)
    });
    if (target.result) {
      window.close();
      return;
    }
    const image = await chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" });
    const [current] = await chrome.tabs.query({ active: true, windowId: tab.windowId });
    if (current?.id !== tab.id || current.url !== tab.url) throw new Error();
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, documentIds: [target.documentId] },
      func: startColorPicker,
      args: [image, language.value]
    });
    if (!injection?.result) throw new Error();
    window.close();
  } catch {
    colorOpenError.hidden = false;
  } finally {
    openColorPicker.disabled = false;
  }
});

// The service worker (keyboard shortcut) cannot read localStorage, so mirror the language into extension storage.
chrome.storage.local.set({ language: language.value });
language.addEventListener("change", () => {
  localStorage.setItem("language", language.value);
  chrome.storage.local.set({ language: language.value });
  render();
});
render();
setupSeo(language);
setupCatalog(language, (locale, key) => messages[locale][key], [
  ["CSS-01", "#open-inspector", "HTML & CSS", "HTML & CSS"],
  ["CSS-04-JS", '[data-tool="live-js"]', "HTML & CSS", "HTML & CSS"],
  ["CSS-04", "#open-live-css", "HTML & CSS", "HTML & CSS"],
  ["UI-01", "#open-responsive", "Giao diện & QA", "UI & QA"],
  ["CSS-03", "#open-font-inspector", "HTML & CSS", "HTML & CSS"],
  ["UI-07", "#open-edit-page", "Giao diện & QA", "UI & QA"],
  ["UI-05", "#open-contrast", "Giao diện & QA", "UI & QA"],
  ["UI-06", '[data-tool="palette"]', "Giao diện & QA", "UI & QA"],
  ["CSS-07", "#open-outline", "HTML & CSS", "HTML & CSS"],
  ["CSS-06", "#open-layout", "HTML & CSS", "HTML & CSS"],
  ["CSS-05", "#open-z-index", "HTML & CSS", "HTML & CSS"],
  ["CSS-02", "#open-ruler", "HTML & CSS", "HTML & CSS"],
  ["UI-02", "#open-pixel-perfect", "Giao diện & QA", "UI & QA"],
  ["UI-04", "#open-overflow", "Giao diện & QA", "UI & QA"],
  ["NET-06", '[data-tool="cache"]', "API & Debug", "API & Debug"],
  ["DATA-01", "#open-json-formatter", "Tiện ích dữ liệu", "Data", "NET-03"],
  ["NET-07", '[data-tool="storage"]', "API & Debug", "API & Debug"],
  ["NEWS-03", '[data-tool="media"]', "Báo điện tử", "News"],
  ["NEWS-01", '[data-tool="article"]', "Báo điện tử", "News"],
  ["NEWS-04", '[data-tool="paragraph"]', "Báo điện tử", "News"],
  ...setupExtraTools(language)
]);
const tabTools = [
  ["inspector", "inspector", inspectorCopy, startElementInspector, null,
    { loading: "inspectorLoading", unsupported: "inspectorUnsupported", error: "inspectorError" }],
  ["live-css", "live-css", liveCssCopy, startLiveCss],
  ["responsive", "responsive", {
    vi: { ...responsiveCopy.vi, ...responsiveLabels.vi },
    en: { ...responsiveCopy.en, ...responsiveLabels.en }
  }, startResponsiveViewer],
  ["font-inspector", "font", fontInspectorCopy, startElementInspector, fontInspectorOptions],
  ["edit-page", "edit-page", editPageCopy, startElementInspector, editPageOptions],
  ["contrast", "contrast", contrastCopy, startElementInspector, contrastOptions],
  ["outline", "outline", outlineCopy, startHtmlOutline],
  ["layout", "layout", layoutCopy, startElementInspector, layoutOptions],
  ["z-index", "z-index", zIndexCopy, startElementInspector, zIndexOptions],
  ["ruler", "ruler", rulerCopy, startElementInspector, rulerOptions],
  ["pixel-perfect", "pixel", pixelPerfectCopy, startPixelPerfect],
  ["overflow", "overflow", overflowCopy, startOverflowDetector]
];
for (const [button, status, copy, func, options, keys] of tabTools) {
  setupTabTool(document.querySelector("#open-" + button), document.querySelector("#" + status + "-launch-status"),
    language, copy, keys ?? { loading: "loading", unsupported: "unsupported", error: "error" },
    async (tab, locale) => {
      const [injection] = await chrome.scripting.executeScript({
        target: { tabId: tab.id }, func, args: [options ? options(locale) : { ...copy[locale], locale }]
      });
      if (injection?.result !== true) throw new Error();
    });
}

setupCacheCleaner(language);
setupStorageManager(language);
setupPaletteExtractor(language);
setupLiveJsEditor(language);
setupMediaExtractor(language);
setupArticleInspector(language);
setupParagraphInspector(language);
const openJsonFormatter = document.querySelector("#open-json-formatter");
const jsonFormatterError = document.querySelector("#json-formatter-error");
openJsonFormatter.addEventListener("click", async () => {
  openJsonFormatter.disabled = true;
  jsonFormatterError.hidden = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !/^https?:\/\//i.test(tab.url ?? "")) throw new Error();
    const params = new URLSearchParams({ lang: language.value });
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: openJsonFormatterDialog,
      args: [chrome.runtime.getURL("json-formatter.html?" + params), messages[language.value].jsonFormatterTitle]
    });
    if (!injection?.result) throw new Error();
    window.close();
  } catch {
    jsonFormatterError.hidden = false;
  } finally {
    openJsonFormatter.disabled = false;
  }
});

function openJsonFormatterDialog(url, title) {
  if (globalThis.devWorkbenchJsonFormatter) return globalThis.devWorkbenchJsonFormatter;

  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "json-formatter";
  const shadow = host.attachShadow({ mode: "open" });
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label", title);
  Object.assign(dialog.style, {
    boxSizing: "border-box", padding: "0", border: "0", borderRadius: "16px",
    width: "min(1100px, calc(100vw - 24px))", height: "min(900px, calc(100dvh - 24px))",
    overflow: "hidden", boxShadow: "0 16px 64px #0005"
  });

  const frame = document.createElement("iframe");
  frame.src = url;
  frame.title = title;
  frame.allow = "clipboard-write";
  Object.assign(frame.style, { display: "block", width: "100%", height: "100%", border: "0" });
  dialog.append(frame);
  shadow.append(dialog);
  const extensionOrigin = new URL(url).origin;

  const opened = new Promise(resolve => {
    const timeout = setTimeout(() => dialog.close(), 4000);
    function receive(event) {
      if (event.source !== frame.contentWindow || event.origin !== extensionOrigin) return;
      if (event.data === "dev-workbench-json-formatter-ready") {
        clearTimeout(timeout);
        frame.focus();
        resolve(true);
      }
      if (event.data === "dev-workbench-json-formatter-close") dialog.close();
    }
    window.addEventListener("message", receive);
    dialog.addEventListener("close", () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
      host.remove();
      delete globalThis.devWorkbenchJsonFormatter;
      resolve(false);
    }, { once: true });

    document.documentElement.append(host);
    dialog.showModal();
  });
  globalThis.devWorkbenchJsonFormatter = opened;
  return opened;
}
const openScreenshot = document.querySelector("#open-screenshot");
const screenshotError = document.querySelector("#screenshot-error");
openScreenshot.addEventListener("click", async () => {
  openScreenshot.disabled = true;
  screenshotError.hidden = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !/^https?:\/\//i.test(tab.url ?? "")) throw new Error();
    const [target] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => Boolean(globalThis.devWorkbenchScreenshot?.open)
    });
    if (target.result) {
      window.close();
      return;
    }
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, documentIds: [target.documentId] },
      func: startScreenshotCapture,
      args: [chrome.runtime.getURL("screenshot.html"), language.value]
    });
    if (!injection?.result) throw new Error();
    window.close();
  } catch {
    screenshotError.hidden = false;
  } finally {
    openScreenshot.disabled = false;
  }
});

const openLinks = document.querySelector("#open-link-extractor");
const linkError = document.querySelector("#link-error");
openLinks.addEventListener("click", async () => {
  openLinks.disabled = true;
  linkError.hidden = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !/^https?:\/\//i.test(tab.url ?? "")) throw new Error();
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id }, func: openLinkExtractor, args: [language.value]
    });
    if (!injection?.result) throw new Error();
    window.close();
  } catch {
    linkError.hidden = false;
  } finally {
    openLinks.disabled = false;
  }
});

async function refresh() {
  const [rule] = await rules.getSessionRules({ ruleIds: [ruleId] });
  const enabled = rule?.action.responseHeaders?.find(header =>
    header.header === "Access-Control-Allow-Origin")?.value === page.origin;
  toggle.setAttribute("aria-checked", String(enabled));
  state = enabled ? "on" : "off";
  render();
  toggle.disabled = false;
}

async function initialize() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  page = tab?.url ? URL.parse(tab.url) : null;
  if (!page || !["http:", "https:"].includes(page.protocol) || !Number.isInteger(tab?.id) || tab.id < 0) {
    state = "off";
    unsupported.hidden = false;
    render();
    return;
  }
  ruleId = tab.id + 1;
  originLabel.textContent = page.origin;
  await refresh();
}

function showError() {
  state = "failed";
  error.hidden = false;
  render();
}

toggle.addEventListener("click", async () => {
  toggle.disabled = true;
  const enabled = toggle.getAttribute("aria-checked") === "true";
  try {
    await rules.updateSessionRules({
      removeRuleIds: [ruleId],
      addRules: enabled ? [] : [{
        id: ruleId,
        action: {
          type: "modifyHeaders",
          responseHeaders: [
            { header: "Access-Control-Allow-Origin", operation: "set", value: page.origin },
            { header: "Access-Control-Allow-Methods", operation: "set", value: "GET, HEAD, POST, PATCH, PUT, DELETE, OPTIONS" },
            { header: "Access-Control-Allow-Headers", operation: "set", value: "*" }
          ]
        },
        condition: {
          tabIds: [ruleId - 1],
          initiatorDomains: [page.hostname],
          resourceTypes: ["xmlhttprequest", "font", "image", "stylesheet", "script", "media"]
        }
      }]
    });
    await refresh();
  } catch {
    showError();
  }
});

initialize().catch(showError);
