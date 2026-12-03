export function openLinkExtractor(language) {
  if (globalThis.devWorkbenchLinkExtractor?.isConnected) return true;

  const copy = language === "en" ? {
    title: "Link Extractor", close: "Close", all: "Entire page", select: "Select a block",
    parent: "Use parent block", picker: "Click a block to select it, or press Esc to cancel.",
    noBlock: "Select a block on the page.", regex: "Filter URL by regex",
    invalid: "Invalid regular expression.", empty: "No matching URLs.",
    results: (count, total) => `${count} / ${total} unique URLs`, output: "URL list",
    copy: "Copy all URLs", copied: "URLs copied.",
    copyError: "Could not copy automatically. The URLs are selected for manual copying.",
    suggestions: "Regex suggestions", history: "Recent regex", presets: "Suggested patterns",
    noHistory: "No saved regex yet. Valid patterns are saved when you press Enter, leave the field or copy.",
    remove: pattern => `Remove ${pattern} from history`, clearHistory: "Clear history", clearInput: "Clear regex",
    historyCleared: "Regex history cleared.", removed: "Removed from history.",
    presetLabels: { site: "Same site", https: "HTTPS only", docs: "Documents", images: "Images" },
    kinds: "Link types", checkAll: "Select all", uncheckAll: "Clear all",
    kindLabels: { links: "Links", images: "Images", media: "Audio/Video", frames: "Embeds", resources: "CSS/JS/Resources", forms: "Forms", other: "Other" }
  } : {
    title: "Lấy liên kết", close: "Đóng", all: "Lấy toàn bộ trang", select: "Chọn khối",
    parent: "Chọn khối cha", picker: "Bấm vào một khối để chọn hoặc nhấn Esc để hủy.",
    noBlock: "Hãy chọn một khối trên trang.", regex: "Lọc URL theo regex",
    invalid: "Biểu thức chính quy không hợp lệ.", empty: "Không có URL phù hợp.",
    results: (count, total) => `${count} / ${total} URL duy nhất`, output: "Danh sách URL",
    copy: "Sao chép tất cả URL", copied: "Đã sao chép URL.",
    copyError: "Không thể tự sao chép. Danh sách đã được bôi chọn để bạn sao chép thủ công.",
    suggestions: "Gợi ý regex", history: "Regex gần đây", presets: "Mẫu gợi ý",
    noHistory: "Chưa có regex đã lưu. Mẫu hợp lệ được lưu khi nhấn Enter, rời ô nhập hoặc sao chép.",
    remove: pattern => `Xóa ${pattern} khỏi lịch sử`, clearHistory: "Xóa lịch sử", clearInput: "Xóa nội dung regex",
    historyCleared: "Đã xóa lịch sử regex.", removed: "Đã xóa khỏi lịch sử.",
    presetLabels: { site: "Cùng trang web", https: "Chỉ HTTPS", docs: "Tài liệu", images: "Hình ảnh" },
    kinds: "Loại liên kết", checkAll: "Chọn tất cả", uncheckAll: "Bỏ chọn tất cả",
    kindLabels: { links: "Liên kết", images: "Hình ảnh", media: "Âm thanh/Video", frames: "Khung nhúng", resources: "CSS/JS/Tài nguyên", forms: "Biểu mẫu", other: "Khác" }
  };

  const host = document.createElement("div");
  host.style.setProperty("display", "contents", "important");
  globalThis.devWorkbenchLinkExtractor = host;
  const shadow = host.attachShadow({ mode: "closed" });
  const stylesheet = new CSSStyleSheet();
  stylesheet.replaceSync(`
    * { box-sizing: border-box; }
    dialog { position: fixed; max-height: 90dvh; width: min(680px, calc(100vw - 32px)); max-width: none; margin: auto; padding: 0; overflow: auto; border: 1px solid #e9d9f2; border-radius: 16px; background: #fbf7ff; color: #352048; font: 14px/1.5 system-ui, sans-serif; box-shadow: 0 16px 50px #35204833; }
    dialog::backdrop { background: #27163e66; }
    header, .row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
    header { justify-content: space-between; padding: 12px 16px; background: linear-gradient(112deg, #fbe1ef, #ebe1ff); }
    h2 { margin: 0; font-size: 18px; }
    main { display: grid; gap: 10px; padding: 16px; }
    button, input, textarea { font: inherit; color: inherit; }
    button { padding: 6px 10px; border: 1px solid #e9d9f2; border-radius: 7px; background: white; cursor: pointer; }
    button:disabled { opacity: .55; cursor: default; }
    :focus-visible { outline: 2px solid #a33d8c; outline-offset: 2px; }
    label { font-weight: 600; }
    label:has(input) { display: inline-flex; align-items: center; gap: 4px; }
    input[type=checkbox] { accent-color: #6d35a8; }
    input[type=text], textarea { width: 100%; min-width: 0; padding: 8px; border: 1px solid #ddc9e9; border-radius: 8px; background: white; font: 13px/1.5 Consolas, monospace; }
    textarea { height: clamp(100px, 32dvh, 320px); resize: vertical; white-space: pre; }
    input[aria-invalid=true] { border-color: #a5285b; }
    p { margin: 0; color: #695478; overflow-wrap: anywhere; }
    .error { color: #a5285b; }
    .primary { background: #6d35a8; border-color: #6d35a8; color: white; font-weight: 600; }
    .footer { justify-content: space-between; }
    .shield, .outline, .tip { position: fixed; z-index: 2147483647; }
    .shield { inset: 0; cursor: crosshair; }
    .outline { border: 2px solid #9d39c2; background: #c76bdb33; pointer-events: none; }
    .tip { left: 50%; top: 12px; max-width: calc(100vw - 24px); transform: translateX(-50%); padding: 8px 12px; border-radius: 8px; background: #6d35a8; color: white; font: 14px/1.5 system-ui, sans-serif; pointer-events: none; }
    .combo { position: relative; }
    .combo input { padding-right: 36px; }
    .clear-input { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); width: 26px; height: 26px; padding: 0; border: 0; border-radius: 6px; background: none; color: #8a6f9c; font-size: 18px; line-height: 1; }
    .clear-input:hover { background: #fbe1ef; color: #a5285b; }
    .suggest { position: absolute; z-index: 1; left: 0; right: 0; top: calc(100% + 4px); max-height: 240px; overflow: auto; padding: 4px; border: 1px solid #ddc9e9; border-radius: 10px; background: white; box-shadow: 0 10px 28px #35204829; }
    .suggest ul { margin: 0; padding: 0; list-style: none; }
    .suggest h3 { margin: 6px 8px 2px; font-size: 12px; font-weight: 600; color: #8a6f9c; text-transform: uppercase; letter-spacing: .03em; }
    .suggest li { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 7px; cursor: pointer; }
    .suggest li[aria-selected=true], .suggest li:hover { background: #f3e8fb; }
    .suggest code { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 13px/1.5 Consolas, monospace; }
    .suggest small { color: #8a6f9c; white-space: nowrap; }
    .suggest li button { padding: 0 6px; border: 0; background: none; color: #8a6f9c; line-height: 1.4; }
    .suggest li button:hover { color: #a5285b; background: #fbe1ef; }
    .suggest .note { padding: 6px 8px; font-size: 12px; }
    .suggest .clear { margin: 4px 8px 4px auto; display: block; font-size: 12px; padding: 3px 8px; }
    fieldset { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; border: 0; }
    legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
    .kind { padding: 3px 9px; border: 1px solid #e9d9f2; border-radius: 999px; background: white; font-weight: 500; font-size: 13px; cursor: pointer; }
    .kind:has(input:checked) { border-color: #c9a6e4; background: #f3e8fb; }
    .kind:has(input:disabled) { opacity: .5; cursor: default; }
    .kind span { color: #8a6f9c; }
    .kind-action { padding: 3px 9px; border-style: dashed; border-radius: 999px; font-size: 13px; color: #6d35a8; }
    .kind-action:hover { background: #f3e8fb; }
    [hidden] { display: none !important; }
  `);
  shadow.adoptedStyleSheets = [stylesheet];

  function append(parent, tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }

  const dialog = append(shadow, "dialog");
  dialog.lang = language === "en" ? "en" : "vi";
  dialog.setAttribute("aria-label", copy.title);
  const header = append(dialog, "header");
  append(header, "h2", copy.title);
  const close = append(header, "button", "×");
  close.title = copy.close;
  close.setAttribute("aria-label", copy.close);
  const main = append(dialog, "main");
  const controls = append(main, "div");
  controls.className = "row";
  const allLabel = append(controls, "label");
  const all = append(allLabel, "input");
  all.type = "checkbox";
  all.checked = true;
  allLabel.append(copy.all);
  const select = append(controls, "button", copy.select);
  const parentButton = append(controls, "button", copy.parent);
  const scope = append(main, "p");
  const kindNames = ["links", "images", "media", "frames", "resources", "forms", "other"];
  const kindSet = append(main, "fieldset");
  append(kindSet, "legend", copy.kinds);
  const kindInputs = {};
  const kindCounts = {};
  for (const kind of kindNames) {
    const label = append(kindSet, "label");
    label.className = "kind";
    const input = append(label, "input");
    input.type = "checkbox";
    input.checked = true;
    input.addEventListener("change", filter);
    label.append(copy.kindLabels[kind] + " ");
    kindInputs[kind] = input;
    kindCounts[kind] = append(label, "span");
  }
  for (const [text, checked] of [[copy.checkAll, true], [copy.uncheckAll, false]]) {
    const button = append(kindSet, "button", text);
    button.type = "button";
    button.className = "kind-action";
    button.addEventListener("click", () => {
      for (const kind of kindNames) kindInputs[kind].checked = checked;
      filter();
    });
  }
  const regexLabel = append(main, "label", copy.regex);
  regexLabel.htmlFor = "url-regex";
  const combo = append(main, "div");
  combo.className = "combo";
  const regex = append(combo, "input");
  regex.id = "url-regex";
  regex.type = "text";
  regex.placeholder = "example\\.com|/docs/";
  regex.spellcheck = false;
  regex.autocomplete = "off";
  regex.setAttribute("role", "combobox");
  regex.setAttribute("aria-autocomplete", "list");
  regex.setAttribute("aria-expanded", "false");
  regex.setAttribute("aria-controls", "regex-suggestions");
  const clearInput = append(combo, "button", "×");
  clearInput.type = "button";
  clearInput.className = "clear-input";
  clearInput.title = copy.clearInput;
  clearInput.setAttribute("aria-label", copy.clearInput);
  clearInput.hidden = true;
  const suggest = append(combo, "div");
  suggest.className = "suggest";
  suggest.hidden = true;
  const suggestList = append(suggest, "ul");
  suggestList.id = "regex-suggestions";
  suggestList.setAttribute("role", "listbox");
  suggestList.setAttribute("aria-label", copy.suggestions);
  const clearHistory = append(suggest, "button", copy.clearHistory);
  clearHistory.type = "button";
  clearHistory.className = "clear";
  clearHistory.tabIndex = -1;
  const output = append(main, "textarea");
  output.readOnly = true;
  output.wrap = "off";
  output.setAttribute("aria-label", copy.output);
  const footer = append(main, "div");
  footer.className = "row footer";
  const count = append(footer, "p");
  count.setAttribute("role", "status");
  const copyButton = append(footer, "button", copy.copy);
  copyButton.className = "primary";
  const status = append(main, "p");
  status.setAttribute("role", "status");
  status.hidden = true;
  const shield = append(shadow, "div");
  shield.className = "shield";
  shield.hidden = true;
  const outline = append(shadow, "div");
  outline.className = "outline";
  outline.hidden = true;
  const tip = append(shadow, "div", copy.picker);
  tip.className = "tip";
  tip.hidden = true;

  let block;
  let urls = [];
  let picking = false;

  const historyKey = "linkExtractorRegexHistory";
  const historyLimit = 20;
  const escapeRegex = text => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const site = location.hostname.replace(/^www\./, "");
  const presets = [
    { key: "site", pattern: `^https?://([^/]+\\.)?${escapeRegex(site)}(/|$)` },
    { key: "https", pattern: "^https://" },
    { key: "docs", pattern: "\\.(pdf|docx?|xlsx?|pptx?|csv|zip)([?#]|$)" },
    { key: "images", pattern: "\\.(png|jpe?g|gif|webp|svg|avif)([?#]|$)" }
  ];
  let history = [];
  let options = [];
  let active = -1;

  async function loadHistory() {
    try {
      const stored = (await chrome.storage.local.get({ [historyKey]: [] }))[historyKey];
      history = Array.isArray(stored) ? stored.filter(item => typeof item === "string") : [];
    } catch {
      history = [];
    }
    if (!regex.value && history[0]) {
      regex.value = history[0];
      filter();
    }
    if (!suggest.hidden) renderSuggestions();
  }

  async function storeHistory() {
    try {
      await chrome.storage.local.set({ [historyKey]: history });
    } catch {}
  }

  function isValid(pattern) {
    try {
      new RegExp(pattern);
      return true;
    } catch {
      return false;
    }
  }

  function saveHistory() {
    const pattern = regex.value;
    if (!pattern || !isValid(pattern)) return;
    history = [pattern, ...history.filter(item => item !== pattern)].slice(0, historyLimit);
    storeHistory();
    if (!suggest.hidden) renderSuggestions();
  }

  function removeHistory(pattern) {
    history = history.filter(item => item !== pattern);
    storeHistory();
    showStatus(copy.removed);
    renderSuggestions();
  }

  function showStatus(text) {
    status.textContent = text;
    status.hidden = false;
  }

  function setActive(index) {
    active = options.length ? (index + options.length) % options.length : -1;
    options.forEach((option, i) => option.element.setAttribute("aria-selected", String(i === active)));
    if (active < 0) {
      regex.removeAttribute("aria-activedescendant");
      return;
    }
    regex.setAttribute("aria-activedescendant", options[active].element.id);
    options[active].element.scrollIntoView({ block: "nearest" });
  }

  function addGroup(title, items, removable) {
    if (!items.length) return;
    const heading = append(suggestList, "li");
    heading.setAttribute("role", "presentation");
    append(heading, "h3", title);
    heading.style.cssText = "padding:0;cursor:default;background:none";
    for (const item of items) {
      const element = append(suggestList, "li");
      element.id = "regex-option-" + options.length;
      element.setAttribute("role", "option");
      element.setAttribute("aria-selected", "false");
      element.title = item.pattern;
      append(element, "code", item.pattern);
      if (item.label) append(element, "small", item.label);
      if (removable) {
        const remove = append(element, "button", "×");
        remove.type = "button";
        remove.tabIndex = -1;
        remove.title = remove.ariaLabel = copy.remove(item.pattern);
        remove.addEventListener("click", event => {
          event.stopPropagation();
          removeHistory(item.pattern);
        });
      }
      element.addEventListener("click", () => applySuggestion(item.pattern));
      options.push({ element, pattern: item.pattern, removable });
    }
  }

  function renderSuggestions() {
    const query = regex.value.toLowerCase();
    const matches = pattern => !query || (pattern.toLowerCase().includes(query) && pattern !== regex.value);
    suggestList.replaceChildren();
    options = [];
    addGroup(copy.history, history.filter(matches).map(pattern => ({ pattern })), true);
    if (!history.length) {
      const note = append(suggestList, "li", copy.noHistory);
      note.setAttribute("role", "presentation");
      note.className = "note";
      note.style.cursor = "default";
    }
    addGroup(copy.presets, presets.filter(preset => matches(preset.pattern) && !history.includes(preset.pattern))
      .map(preset => ({ pattern: preset.pattern, label: copy.presetLabels[preset.key] })), false);
    clearHistory.hidden = !history.length;
    const empty = !suggestList.children.length;
    suggest.hidden = empty;
    regex.setAttribute("aria-expanded", String(!empty));
    setActive(-1);
  }

  function hideSuggestions() {
    suggest.hidden = true;
    regex.setAttribute("aria-expanded", "false");
    regex.removeAttribute("aria-activedescendant");
    active = -1;
  }

  function applySuggestion(pattern) {
    regex.value = pattern;
    filter();
    saveHistory();
    hideSuggestions();
  }

  const imageTags = new Set(["img", "picture"]);
  const mediaTags = new Set(["video", "audio", "track"]);
  const frameTags = new Set(["iframe", "frame", "embed", "object", "portal"]);
  const lazyAttributes = ["data-src", "data-srcset", "data-original", "data-lazy-src", "data-lazy-srcset", "data-bg", "data-background", "data-href", "data-url", "data-full", "data-zoom-image"];
  const cssUrl = /url\(\s*(['"]?)(.*?)\1\s*\)/gi;
  const metaUrl = /(image|url|video|audio|thumbnail|logo)(:secure_url)?$/i;

  function srcsetUrls(value) {
    return value.split(",").map(part => part.trim().split(/\s+/)[0]).filter(Boolean);
  }

  function sourceKind(element) {
    const parent = element.parentElement?.localName;
    return parent === "video" || parent === "audio" ? "media" : "images";
  }

  function collect(root) {
    if (!root) return [];
    const found = new Map();
    const add = (value, element, kind) => {
      value = value?.trim();
      if (!value || (value.startsWith("#") && kind !== "links")) return;
      const url = URL.parse(value, element.baseURI);
      if (!url || ["javascript:", "data:", "about:"].includes(url.protocol)) return;
      if (!found.has(url.href)) found.set(url.href, new Set());
      found.get(url.href).add(kind);
    };
    const attr = (element, name, kind, srcset) => {
      const value = element.getAttribute(name);
      if (value == null) return;
      if (srcset) srcsetUrls(value).forEach(url => add(url, element, kind));
      else add(value, element, kind);
    };
    const elements = Array.from(root.querySelectorAll("*"));
    if (root instanceof Element) elements.unshift(root);
    for (const element of elements) {
      if (element === host) continue;
      const tag = element.localName;
      if (tag === "a" || tag === "area") {
        attr(element, "href", "links");
        attr(element, "xlink:href", "links");
      } else if (tag === "link") {
        attr(element, "href", "resources");
        attr(element, "imagesrcset", "images", true);
      } else if (tag === "image" || tag === "feimage") {
        attr(element, "href", "images");
        attr(element, "xlink:href", "images");
      } else if (tag === "use") {
        attr(element, "href", "resources");
        attr(element, "xlink:href", "resources");
      } else if (tag === "img" || tag === "source") {
        const kind = tag === "img" ? "images" : sourceKind(element);
        attr(element, "src", kind);
        attr(element, "srcset", kind, true);
      } else if (tag === "input") {
        if (element.type === "image") attr(element, "src", "images");
        attr(element, "formaction", "forms");
      } else if (mediaTags.has(tag)) {
        attr(element, "src", "media");
        if (tag === "video") attr(element, "poster", "images");
      } else if (frameTags.has(tag)) {
        attr(element, "src", "frames");
        attr(element, "data", "frames");
      } else if (tag === "script") {
        attr(element, "src", "resources");
      } else if (tag === "form") {
        attr(element, "action", "forms");
      } else if (tag === "button") {
        attr(element, "formaction", "forms");
      } else if (tag === "blockquote" || tag === "q" || tag === "del" || tag === "ins") {
        attr(element, "cite", "other");
      } else if (tag === "meta") {
        const name = element.getAttribute("property") || element.getAttribute("name") || "";
        const content = element.getAttribute("content");
        if (metaUrl.test(name)) add(content, element, /image|thumbnail|logo/i.test(name) ? "images" : "other");
        else if (/^refresh$/i.test(element.httpEquiv)) add(content?.match(/url\s*=\s*['"]?([^'"]+)/i)?.[1], element, "other");
      } else if (tag === "style") {
        for (const match of element.textContent.matchAll(cssUrl)) add(match[2], element, "resources");
      }
      if (element.hasAttribute("background")) attr(element, "background", "images");
      const lazyKind = imageTags.has(tag) || tag === "source" ? "images" : "other";
      for (const name of lazyAttributes) attr(element, name, lazyKind, name.endsWith("srcset"));
      const style = element.getAttribute("style");
      if (style?.includes("url(")) for (const match of style.matchAll(cssUrl)) add(match[2], element, "images");
    }
    return [...found].map(([url, kinds]) => ({ url, kinds }));
  }

  function filter() {
    status.hidden = true;
    count.classList.remove("error");
    regex.removeAttribute("aria-invalid");
    for (const kind of kindNames) {
      const total = urls.filter(item => item.kinds.has(kind)).length;
      kindCounts[kind].textContent = `(${total})`;
      kindInputs[kind].disabled = !total;
    }
    let matched = urls.filter(item => kindNames.some(kind => item.kinds.has(kind) && kindInputs[kind].checked)).map(item => item.url);
    try {
      if (regex.value) {
        const pattern = new RegExp(regex.value);
        matched = matched.filter(url => pattern.test(url));
      }
      count.textContent = matched.length ? copy.results(matched.length, urls.length) : copy.empty;
    } catch {
      matched = [];
      count.textContent = copy.invalid;
      count.classList.add("error");
      regex.setAttribute("aria-invalid", "true");
    }
    output.value = matched.join("\n");
    copyButton.disabled = !matched.length;
    clearInput.hidden = !regex.value;
  }

  function updateScope() {
    if (block && !block.isConnected) block = null;
    parentButton.disabled = all.checked || !block?.parentElement || block === document.body;
    scope.hidden = all.checked;
    scope.textContent = block ? block.localName + (block.id ? "#" + block.id : "") : copy.noBlock;
    urls = collect(all.checked ? document : block);
    filter();
  }

  function elementAt(event) {
    shield.style.pointerEvents = "none";
    const element = document.elementFromPoint(event.clientX, event.clientY);
    shield.style.pointerEvents = "";
    return element !== host ? element : null;
  }

  function endPicking(nextBlock) {
    picking = false;
    shield.hidden = outline.hidden = tip.hidden = true;
    if (nextBlock) {
      block = nextBlock;
      all.checked = false;
    }
    updateScope();
    dialog.showModal();
    select.focus();
  }

  function handleKey(event) {
    if (!picking || event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    endPicking();
  }

  function dispose() {
    window.removeEventListener("keydown", handleKey, true);
    host.remove();
  }

  select.addEventListener("click", () => {
    picking = true;
    dialog.close();
    shield.hidden = tip.hidden = false;
  });
  shield.addEventListener("pointermove", event => {
    const target = elementAt(event);
    outline.hidden = !target;
    if (!target) return;
    const { left, top, width, height } = target.getBoundingClientRect();
    Object.assign(outline.style, { left: left + "px", top: top + "px", width: width + "px", height: height + "px" });
  });
  shield.addEventListener("pointerdown", event => { event.preventDefault(); event.stopPropagation(); });
  shield.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    const target = elementAt(event);
    if (target) endPicking(target);
  });

  all.addEventListener("change", updateScope);
  parentButton.addEventListener("click", () => {
    if (!block?.parentElement) return;
    block = block.parentElement;
    updateScope();
  });
  clearInput.addEventListener("click", () => {
    regex.value = "";
    filter();
    regex.focus();
    renderSuggestions();
  });
  regex.addEventListener("input", () => {
    filter();
    renderSuggestions();
  });
  regex.addEventListener("focus", renderSuggestions);
  regex.addEventListener("click", () => { if (suggest.hidden) renderSuggestions(); });
  regex.addEventListener("blur", () => {
    hideSuggestions();
    saveHistory();
  });
  regex.addEventListener("keydown", event => {
    const open = !suggest.hidden;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) renderSuggestions();
      setActive(active < 0 && event.key === "ArrowUp" ? -1 : active + (event.key === "ArrowDown" ? 1 : -1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (open && active >= 0) applySuggestion(options[active].pattern);
      else {
        saveHistory();
        hideSuggestions();
      }
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      hideSuggestions();
    } else if (event.key === "Delete" && open && options[active]?.removable) {
      event.preventDefault();
      const next = active;
      removeHistory(options[active].pattern);
      setActive(Math.min(next, options.length - 1));
    }
  });
  suggest.addEventListener("mousedown", event => event.preventDefault());
  clearHistory.addEventListener("click", () => {
    history = [];
    storeHistory();
    showStatus(copy.historyCleared);
    renderSuggestions();
  });
  copyButton.addEventListener("click", async () => {
    saveHistory();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(output.value);
      else throw new Error();
      status.textContent = copy.copied;
    } catch {
      output.focus();
      output.select();
      try {
        status.textContent = document.execCommand("copy") ? copy.copied : copy.copyError;
      } catch {
        status.textContent = copy.copyError;
      }
    }
    status.hidden = false;
  });
  close.addEventListener("click", dispose);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    dispose();
  });
  window.addEventListener("keydown", handleKey, true);
  document.documentElement.append(host);
  updateScope();
  loadHistory();
  dialog.showModal();
  return true;
}
