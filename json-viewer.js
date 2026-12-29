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

  const previewLength = 120;
  const valueLabels = {
    vi: { show: "Xem đầy đủ", hide: "Thu gọn" },
    en: { show: "Show full value", hide: "Collapse value" }
  };
  let language = "vi";

  function labelValueToggle(toggle) {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-label", valueLabels[language][expanded ? "hide" : "show"]);
    toggle.lang = language;
  }

  function renderJson() {
    const tokens = globalThis.devWorkbenchJsonEngine.tokenize(source, false);
    const output = document.createDocumentFragment();
    const highlight = tokens.length <= 30000;
    const groups = [];
    let target = output;
    let depth = 0;
    let plainText = "";

    function indent() {
      return "\n" + "  ".repeat(Math.min(depth, 40));
    }

    function flushText() {
      if (plainText) target.append(plainText);
      plainText = "";
    }

    function openGroup(token, label) {
      flushText();
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "dev-workbench-json-toggle";
      toggle.setAttribute("aria-label", label ? `JSON ${label}` : `JSON ${token === "{" ? "{}" : "[]"}`);
      toggle.setAttribute("aria-expanded", "true");

      const children = document.createElement("span");
      children.className = "dev-workbench-json-children";
      const ellipsis = document.createElement("span");
      ellipsis.className = "dev-workbench-json-ellipsis";
      ellipsis.setAttribute("aria-hidden", "true");
      toggle.addEventListener("click", () => {
        children.hidden = !children.hidden;
        toggle.setAttribute("aria-expanded", String(!children.hidden));
      });

      target.append(toggle, token, children, ellipsis);
      groups.push(target);
      target = children;
    }

    function renderLongString(token) {
      flushText();
      const value = document.createElement("span");
      if (highlight) value.className = "dev-workbench-json-string";
      const tail = document.createElement("span");
      tail.className = "dev-workbench-json-string-tail";
      tail.hidden = true;
      // Keep JSON escapes and Unicode code points intact at the preview boundary.
      const units = token.slice(1).matchAll(/\\(?:u[\da-fA-F]{4}|.)|[^\\]/gu);
      let split = 1;
      for (const unit of units) {
        const end = 1 + unit.index + unit[0].length;
        if (end > 1 + previewLength) break;
        split = end;
      }
      tail.textContent = token.slice(split, -1);
      const ellipsis = document.createElement("span");
      ellipsis.className = "dev-workbench-json-ellipsis";
      ellipsis.setAttribute("aria-hidden", "true");
      value.append(token.slice(0, split), tail, ellipsis, '"');

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "dev-workbench-json-value-toggle";
      toggle.setAttribute("aria-expanded", "false");
      labelValueToggle(toggle);
      toggle.addEventListener("click", () => {
        tail.hidden = !tail.hidden;
        toggle.setAttribute("aria-expanded", String(!tail.hidden));
        labelValueToggle(toggle);
      });
      target.append(toggle, value);
    }

    tokens.forEach((token, index) => {
      const previous = tokens[index - 1];
      const afterOpening = previous === "{" || previous === "[";
      const closing = token === "}" || token === "]";
      const opening = token === "{" || token === "[";
      if (closing) depth--;
      if (closing ? !afterOpening : afterOpening || previous === ",") {
        plainText += indent();
      } else if (previous === ":") {
        plainText += " ";
      }

      if (closing && !afterOpening) {
        flushText();
        target = groups.pop();
      }
      if (opening) {
        depth++;
        const next = tokens[index + 1];
        if (next !== "}" && next !== "]") {
          openGroup(token, previous === ":" ? tokens[index - 2] : "");
          return;
        }
      }

      if (token.startsWith('"') && tokens[index + 1] !== ":" && token.length > previewLength + 2) {
        renderLongString(token);
        return;
      }

      let color;
      if (highlight) {
        if (token.startsWith('"')) color = tokens[index + 1] === ":" ? "key" : "string";
        else if (/^[-0-9]/.test(token)) color = "number";
        else if (token === "true" || token === "false" || token === "null") color = "literal";
      }
      if (color) {
        flushText();
        const span = document.createElement("span");
        span.className = "dev-workbench-json-" + color;
        span.textContent = token;
        target.append(span);
      } else {
        plainText += token;
      }
    });

    flushText();
    pre.replaceChildren(output);
    pre.classList.add("dev-workbench-json");
  }

  function applySetting(enabled) {
    const formatted = pre.classList.contains("dev-workbench-json");
    if (enabled && !formatted) {
      renderJson();
    } else if (!enabled && formatted) {
      pre.textContent = source;
      pre.classList.remove("dev-workbench-json");
    }
  }

  let settingChanged = false;
  let languageChanged = false;
  function applyLanguage(value) {
    language = value === "en" ? "en" : "vi";
    pre.querySelectorAll(".dev-workbench-json-value-toggle").forEach(labelValueToggle);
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
