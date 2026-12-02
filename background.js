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
