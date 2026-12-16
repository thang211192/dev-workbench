export async function activeWebTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url && URL.parse(tab.url);
  if (!Number.isInteger(tab?.id) || !url || !["http:", "https:"].includes(url.protocol) ||
    ["chromewebstore.google.com", "microsoftedge.microsoft.com"].includes(url.hostname) ||
    (url.hostname === "chrome.google.com" && url.pathname.startsWith("/webstore"))) return null;
  return tab;
}

export function setupTabTool(button, status, language, copy, keys, start) {
  button.addEventListener("click", async () => {
    button.disabled = true;
    function report(state) {
      status.dataset.state = state;
      status.textContent = copy[language.value][keys[state]];
    }
    report("loading");
    try {
      const tab = await activeWebTab();
      if (!tab) { report("unsupported"); return; }
      await start(tab, language.value);
      window.close();
    } catch {
      report("error");
    } finally {
      button.disabled = false;
    }
  });
  language.addEventListener("change", () => {
    const key = keys[status.dataset.state];
    if (key) status.textContent = copy[language.value][key];
  });
}
