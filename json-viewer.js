(() => {
  const mimeType = document.contentType;
  const isJson = mimeType === "application/json" || mimeType === "text/json" || mimeType.endsWith("+json");
  if (!isJson && mimeType !== "text/plain") return;

  const pre = document.querySelector("body > pre");
  if (!pre || pre.children.length) return;
  const source = pre.textContent;
  try {
    JSON.parse(source);
  } catch {
    return;
  }

  let language = "vi";

  function applySetting(enabled) {
    const formatted = pre.classList.contains("dev-workbench-json");
    if (enabled && !formatted) {
      globalThis.devWorkbenchJsonTree.render(pre, source, { language });
    } else if (!enabled && formatted) {
      pre.textContent = source;
      pre.classList.remove("dev-workbench-json");
    }
  }

  let settingChanged = false;
  let languageChanged = false;
  function applyLanguage(value) {
    language = value === "en" ? "en" : "vi";
    globalThis.devWorkbenchJsonTree.setLanguage(pre, language);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.language) {
      languageChanged = true;
      applyLanguage(changes.language.newValue);
    }
    if (changes.jsonViewerEnabled) {
      settingChanged = true;
      applySetting(changes.jsonViewerEnabled.newValue !== false);
    }
  });
  chrome.storage.local.get({ jsonViewerEnabled: true, language: "vi" }).then(settings => {
    if (!languageChanged) applyLanguage(settings.language);
    if (!settingChanged) applySetting(settings.jsonViewerEnabled !== false);
  }).catch(() => {});
})();
