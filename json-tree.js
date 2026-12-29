(() => {
  const previewLength = 120;
  const valueLabels = {
    vi: { show: "Xem đầy đủ", hide: "Thu gọn" },
    en: { show: "Show full value", hide: "Collapse value" }
  };

  function labelValueToggle(toggle, language) {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-label", valueLabels[language][expanded ? "hide" : "show"]);
    toggle.lang = language;
  }

  function render(pre, source, { language = "vi", collapseNested = false } = {}) {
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
      const expanded = !collapseNested || depth === 1;
      toggle.setAttribute("aria-expanded", String(expanded));

      const children = document.createElement("span");
      children.className = "dev-workbench-json-children";
      children.hidden = !expanded;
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
      labelValueToggle(toggle, language);
      toggle.addEventListener("click", () => {
        tail.hidden = !tail.hidden;
        toggle.setAttribute("aria-expanded", String(!tail.hidden));
        labelValueToggle(toggle, toggle.lang);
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

  function setLanguage(pre, value) {
    const language = value === "en" ? "en" : "vi";
    pre.querySelectorAll(".dev-workbench-json-value-toggle").forEach(toggle => labelValueToggle(toggle, language));
  }

  globalThis.devWorkbenchJsonTree = Object.freeze({ render, setLanguage });
})();
