import { startScreenshotCapture } from "./screenshot-overlay.js";

chrome.tabs.onRemoved.addListener(tabId => {
  chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [tabId + 1] })
    .catch(error => console.error(error));
});

// The screenshot overlay runs in the page and asks this worker for the visible tab.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "dev-workbench-capture" || sender.id !== chrome.runtime.id || !sender.tab) return;
  chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: "png" })
    .then(image => sendResponse({ image }), () => sendResponse({ error: true }));
  return true;
});

// Keyboard shortcut (set at the browser's extension shortcuts page) that starts an area capture on the page.
chrome.commands.onCommand.addListener(async command => {
  if (command !== "capture-area") return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !/^https?:\/\//i.test(tab.url ?? "")) return;
    const { language } = await chrome.storage.local.get("language");
    const lang = language ?? (chrome.i18n.getUILanguage().startsWith("en") ? "en" : "vi");
    const [target] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => Boolean(globalThis.devWorkbenchScreenshot?.open)
    });
    if (target.result) return;
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, documentIds: [target.documentId] },
      func: startScreenshotCapture,
      args: [chrome.runtime.getURL("screenshot.html"), lang === "en" ? "en" : "vi"]
    });
  } catch (error) {
    console.error(error);
  }
});
