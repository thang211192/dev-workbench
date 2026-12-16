export const inspectorCopy = {
  vi: {
    inspectorTitle: "Kiểm tra phần tử", inspectorSummary: "Xem selector, kích thước và CSS của phần tử",
    inspectorLoading: "Đang mở trình kiểm tra…", inspectorUnsupported: "Công cụ chỉ hỗ trợ trang web HTTP/HTTPS có thể truy cập.",
    inspectorError: "Không thể mở trình kiểm tra trên trang này. Hãy tải lại trang hoặc thử trang khác.",
    instruction: "Rê chuột và bấm để chọn. Dùng Tab rồi Enter để chọn bằng bàn phím. Esc để dừng.",
    scope: "Khung chính · Box model và kích thước hiển thị theo CSS px",
    pick: "Chọn lại", stop: "Dừng", selector: "Sao chép selector", html: "Sao chép HTML",
    css: "Sao chép CSS", copied: "Đã sao chép.", failed: "Không thể sao chép. Hãy thử lại.",
    unique: "Selector duy nhất", approximate: "Selector chưa xác minh", removed: "Phần tử đã bị gỡ. Hãy chọn lại."
  },
  en: {
    inspectorTitle: "Element Inspector", inspectorSummary: "Inspect an element’s selector, dimensions and CSS",
    inspectorLoading: "Opening inspector…", inspectorUnsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    inspectorError: "Could not open the inspector on this page. Reload the page or try another.",
    instruction: "Point and click to select. Use Tab and Enter to select with the keyboard. Esc stops inspection.",
    scope: "Main frame · Box model and rendered dimensions in CSS px",
    pick: "Pick again", stop: "Stop", selector: "Copy selector", html: "Copy HTML",
    css: "Copy CSS", copied: "Copied.", failed: "Could not copy. Try again.",
    unique: "Unique selector", approximate: "Unverified selector", removed: "The element was removed. Pick again."
  }
};

export function startElementInspector(copy) {
  globalThis.devWorkbenchElementInspector?.();
  const controller = new AbortController();
  const options = { capture: true, signal: controller.signal };
  const previousFocus = document.activeElement;
  const host = document.createElement("div");
  host.dataset.devWorkbenchOverlay = "element-inspector";
  host.style.cssText = "all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important";
  const root = host.attachShadow({ mode: "open" });
  const style = new CSSStyleSheet();
  style.replaceSync(`
    .highlight{position:fixed;outline:2px solid #a855f7;background:#a855f725}
    .reference{outline-color:#ec4899;background:#ec489925}
    section{pointer-events:auto;position:fixed;right:12px;bottom:12px;width:min(410px,calc(100vw - 24px));box-sizing:border-box;
      max-height:55vh;overflow:auto;background:#fbf7ff;color:#352048;border:1px solid #e9d9f2;border-radius:12px;
      padding:12px;font:14px/1.5 "Segoe UI",sans-serif;box-shadow:0 8px 30px #35204840}
    h2,p{margin:0 0 8px}h2{font-size:16px}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0}
    textarea{display:block;width:100%;box-sizing:border-box;margin:4px 0;min-height:75px;font:inherit}
    button{font:inherit;color:inherit;background:white;border:1px solid #bd96e5;border-radius:6px;padding:3px 8px;margin:2px}
    button:focus-visible{outline:3px solid #b94498}
  `);
  root.adoptedStyleSheets = [style];
  const highlight = document.createElement("div");
  highlight.className = "highlight";
  highlight.hidden = true;
  const referenceHighlight = document.createElement("div");
  referenceHighlight.className = "highlight reference";
  referenceHighlight.hidden = true;
  const panel = document.createElement("section");
  panel.lang = copy.locale;
  panel.setAttribute("aria-label", copy.inspectorTitle);
  const heading = document.createElement("h2");
  heading.textContent = copy.inspectorTitle;
  const scope = document.createElement("p");
  scope.textContent = copy.scope;
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.textContent = copy.instruction;
  const details = document.createElement("pre");
  details.tabIndex = 0;
  panel.append(heading, scope, status, details);
  const layoutItems = document.createElement("div");
  root.append(referenceHighlight, highlight, layoutItems, panel);
  document.documentElement.append(host);

  const fontProperties = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing"];
  const properties = copy.fontMode ? fontProperties : ["display", "position", "box-sizing", "width", "height", "margin", "padding",
    "border-width", "color", "background-color", "font-family", "font-size", "font-weight", "line-height",
    "letter-spacing", "opacity", "transform", "z-index"];
  let candidate;
  let selected;
  let reference;
  let frame = 0;
  let scanFrame = 0;
  let showItems = true;

  function button(label, handle) {
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = label;
    control.addEventListener("click", handle, options);
    panel.append(control);
    return control;
  }

  function selectorFor(node) {
    const path = [];
    for (let element = node; element; element = element.parentElement) {
      if (element.id) {
        const id = "#" + CSS.escape(element.id);
        if (document.querySelectorAll(id).length === 1) return [id, ...path].join(" > ");
      }
      let index = 1;
      for (let sibling = element.previousElementSibling; sibling; sibling = sibling.previousElementSibling) index++;
      path.unshift(CSS.escape(element.localName) + ":nth-child(" + index + ")");
    }
    return path.join(" > ");
  }

  function snapshot(node) {
    const rect = node.getBoundingClientRect();
    const computed = getComputedStyle(node);
    const selector = selectorFor(node);
    const css = properties.map(name => "  " + name + ": " + computed.getPropertyValue(name) + ";").join("\n");
    return { rect, selector, css, unique: document.querySelectorAll(selector).length === 1 };
  }

  function place(box, rect) {
    const { x, y, width, height } = rect;
    Object.assign(box.style, {
      left: x + "px", top: y + "px", width: width + "px", height: height + "px"
    });
  }

  function stackingContexts(node) {
    const effectProperties = ["transform", "translate", "rotate", "scale", "filter", "backdrop-filter",
      "perspective", "clip-path", "mask-image", "mask-border-source"];
    const rows = [copy.contexts];
    for (let element = node; element; element = element.parentElement) {
      const style = getComputedStyle(element);
      if (["none", "contents"].includes(style.display)) continue;
      const reasons = [];
      if (element === document.documentElement) reasons.push(copy.root);
      if (element.matches(":modal, :popover-open, :fullscreen")) reasons.push(copy.topLayer);
      if (["fixed", "sticky"].includes(style.position)) reasons.push("position: " + style.position);
      if (style.zIndex !== "auto") {
        const positioned = ["absolute", "relative"].includes(style.position);
        let parent = element.parentElement;
        while (parent && getComputedStyle(parent).display === "contents") parent = parent.parentElement;
        const layout = parent && getComputedStyle(parent).display;
        const item = layout && /(?:^|[- ])(?:flex|grid)$/.test(layout);
        if (positioned || item) reasons.push("z-index: " + style.zIndex);
      }
      if (Number(style.opacity) < 1) reasons.push("opacity: " + style.opacity);
      if (style.isolation === "isolate") reasons.push("isolation: isolate");
      if (style.mixBlendMode !== "normal") reasons.push("mix-blend-mode: " + style.mixBlendMode);
      if (/\b(layout|paint|strict|content)\b/.test(style.contain)) reasons.push("contain: " + style.contain);
      for (const property of effectProperties) {
        const value = style.getPropertyValue(property);
        if (value && value !== "none") reasons.push(property + ": " + value);
      }
      const hints = style.willChange.split(",").map(property => property.trim());
      const matchingHints = hints.filter(property => [...effectProperties, "opacity", "mix-blend-mode", "isolation"].includes(property));
      if (matchingHints.length) reasons.push("will-change: " + matchingHints.join(", "));
      if (reasons.length) rows.push(selectorFor(element) + " · " + reasons.join(" · "));
    }
    return rows.join("\n");
  }

  function drawLayout(node) {
    const isContainer = element => /^(inline-)?(flex|grid)$/.test(getComputedStyle(element).display);
    let container = node;
    while (container && !isContainer(container)) container = container.parentElement;
    if (!container) {
      details.textContent = copy.missing;
      return;
    }
    place(highlight, container.getBoundingClientRect());
    const style = getComputedStyle(container);
    const grid = style.display.includes("grid");
    const properties = grid ? ["grid-template-rows", "grid-template-columns", "grid-auto-flow"] :
      ["flex-direction", "flex-wrap"];
    const items = [];
    if (showItems) {
      for (const item of container.children) {
        const computed = getComputedStyle(item);
        if (["absolute", "fixed"].includes(computed.position) || !item.getClientRects().length) continue;
        const box = document.createElement("div");
        box.className = "highlight reference";
        place(box, item.getBoundingClientRect());
        items.push(box);
        if (items.length === 50) break;
      }
    }
    layoutItems.replaceChildren(...items);
    details.textContent = [
      selectorFor(container), "display: " + style.display,
      ...[...properties, "row-gap", "column-gap"].map(property => property + ": " + style.getPropertyValue(property)),
      copy.items + " " + items.length
    ].join("\n");
  }

  function contrastDetails(node) {
    function parse(color) {
      const match = /^rgba?\(([^)]+)\)$/.exec(color);
      if (!match) return null;
      const channels = match[1].split(",").map(part => Number(part.trim()));
      return (channels.length === 3 || channels.length === 4) && channels.every(Number.isFinite) ? channels : null;
    }

    const textStyle = getComputedStyle(node);
    const foreground = parse(textStyle.webkitTextFillColor || textStyle.color);
    if (!foreground || (foreground[3] ?? 1) !== 1 ||
      !Array.from(node.childNodes).some(child => child.nodeType === Node.TEXT_NODE && child.textContent.trim())) return copy.unknown;
    let background;
    let backgroundText;
    for (let element = node; element; element = element.parentElement) {
      const style = getComputedStyle(element);
      if (style.opacity !== "1" || style.mixBlendMode !== "normal" || style.filter !== "none" ||
        style.backdropFilter !== "none" || style.maskImage !== "none") return copy.unknown;
      if (background) continue;
      if (style.backgroundImage !== "none") return copy.unknown;
      const color = parse(style.backgroundColor);
      if (!color) return copy.unknown;
      const alpha = color[3] ?? 1;
      if (alpha === 0) continue;
      if (alpha !== 1 || style.backgroundClip !== "border-box") return copy.unknown;
      background = color;
      backgroundText = style.backgroundColor;
    }
    if (!background) return copy.unknown;

    function luminance(rgb) {
      const [r, g, b] = rgb.slice(0, 3).map(channel => {
        const normalized = channel / 255;
        return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    const text = luminance(foreground);
    const base = luminance(background);
    const ratio = (Math.max(text, base) + 0.05) / (Math.min(text, base) + 0.05);
    const size = Number.parseFloat(textStyle.fontSize);
    const large = size >= 24 || (size >= 56 / 3 && Number(textStyle.fontWeight) >= 700);
    const displayRatio = new Intl.NumberFormat(copy.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(ratio);
    return [
      copy.ratio + " · " + displayRatio + ":1", copy.foreground + " · " + (textStyle.webkitTextFillColor || textStyle.color),
      copy.background + " · " + backgroundText, (large ? copy.large : copy.regular) + " · " +
        (ratio >= (large ? 3 : 4.5) ? copy.pass : copy.fail)
    ].join("\n");
  }

  function draw() {
    frame = 0;
    if (copy.layoutMode && layoutItems.firstChild) layoutItems.replaceChildren();
    const node = selected ?? candidate;
    highlight.hidden = !node?.isConnected;
    referenceHighlight.hidden = !reference?.isConnected;
    const a = reference?.isConnected ? reference.getBoundingClientRect() : null;
    if (a) place(referenceHighlight, a);
    if (highlight.hidden || (reference && !a)) {
      if (selected || (reference && !a)) {
        status.textContent = copy.removed;
        details.textContent = "";
      }
      return;
    }
    const rect = node.getBoundingClientRect();
    place(highlight, rect);
    const { width, height } = rect;
    if (selected && a) {
      const x = Math.max(0, rect.left - a.right, a.left - rect.right);
      const y = Math.max(0, rect.top - a.bottom, a.top - rect.bottom);
      const size = box => box.width.toFixed(2) + " × " + box.height.toFixed(2) + " CSS px";
      details.textContent = ["A · " + size(a), "B · " + size(rect), copy.result,
        copy.horizontal + " · " + x.toFixed(2) + " CSS px",
        copy.vertical + " · " + y.toFixed(2) + " CSS px",
        copy.diagonal + " · " + Math.hypot(x, y).toFixed(2) + " CSS px"].join("\n");
    } else if (selected && copy.editMode) {
      details.textContent = selectorFor(selected);
    } else if (selected && copy.contrastMode) {
      details.textContent = contrastDetails(selected);
    } else if (selected && copy.layoutMode) {
      drawLayout(selected);
    } else if (selected && copy.zIndexMode) {
      const style = getComputedStyle(selected);
      details.textContent = [selectorFor(selected), "position: " + style.position, "z-index: " + style.zIndex,
        stackingContexts(selected)].join("\n");
    } else if (selected) {
      const { selector, css, unique } = snapshot(selected);
      details.textContent = [
        "<" + selected.localName + ">", "id: " + selected.id,
        "class: " + (selected.getAttribute("class") ?? ""), width.toFixed(2) + " × " + height.toFixed(2) + " CSS px",
        (unique ? copy.unique : copy.approximate) + "\n" + selector, css
      ].join("\n");
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function stop(restoreFocus = true) {
    controller.abort();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(scanFrame);
    resizeObserver.disconnect();
    observer.disconnect();
    textEditor?.restore();
    host.remove();
    delete globalThis.devWorkbenchElementInspector;
    if (restoreFocus && previousFocus?.isConnected && document.hasFocus()) previousFocus.focus({ preventScroll: true });
  }

  const stopButton = button(copy.stop, () => stop());
  button(copy.pick, () => {
    resizeObserver.disconnect();
    reference = selected = candidate = null;
    details.textContent = "";
    textEditor?.select(null);
    status.textContent = copy.instruction;
    copyButtons.forEach(control => { control.disabled = true; });
    schedule();
  });
  const entries = copy.zIndexMode || copy.layoutMode || copy.contrastMode || copy.editMode ? [] : copy.rulerMode ? [[copy.copyResult, () => details.textContent]] : [
    [copy.selector, node => selectorFor(node)],
    [copy.html, node => node.outerHTML],
    [copy.css, node => { const { selector, css } = snapshot(node); return selector + " {\n" + css + "\n}"; }]
  ];
  const copyButtons = entries.map(([label, read]) => button(label, async () => {
    if (!selected?.isConnected || (reference && !reference.isConnected)) {
      status.textContent = copy.removed;
      return;
    }
    try {
      await navigator.clipboard.writeText(read(selected));
      status.textContent = copy.copied;
    } catch {
      status.textContent = copy.failed;
    }
  }));
  copyButtons.forEach(control => { control.disabled = true; });

  function createTextEditor() {
    const ignored = "form,input,textarea,select,option,[contenteditable],[role=textbox],script,style,noscript,template,iframe";
    const history = [];
    let node;
    let expected;
    const label = document.createElement("label");
    const input = document.createElement("textarea");
    input.maxLength = 5000;
    input.disabled = true;
    input.spellcheck = false;
    label.append(copy.text, input);
    panel.append(label);

    function canEdit(text) {
      return Boolean(text?.isConnected && text.parentElement?.closest("body") &&
        !text.parentElement.closest(ignored) && !text.parentElement.isContentEditable);
    }

    function selectText(element) {
      node = null;
      if (element && element.closest("body") && !element.closest(ignored)) {
        const text = [...element.childNodes].filter(child => child.nodeType === Node.TEXT_NODE && child.data.trim());
        if (text.length === 1 && text[0].length <= input.maxLength && canEdit(text[0])) node = text[0];
      }
      expected = node?.data ?? "";
      input.value = expected;
      input.disabled = apply.disabled = !node;
      if (element && !node) status.textContent = copy.unavailable;
      if (node) input.focus();
    }

    function revertLast() {
      const entry = history.pop();
      if (!entry.node.isConnected || entry.node.data !== entry.after) return false;
      entry.node.data = entry.before;
      return true;
    }

    function syncHistory() {
      undo.disabled = restore.disabled = !history.length;
    }

    const apply = button(copy.apply, () => {
      if (!canEdit(node) || node.data !== expected) {
        status.textContent = copy.changed;
        return;
      }
      if (node.data === input.value) return;
      history.push({ node, before: node.data, after: input.value });
      node.data = expected = input.value;
      status.textContent = copy.applied;
      syncHistory();
      schedule();
    });
    const undo = button(copy.undo, () => {
      if (!history.length) return;
      status.textContent = revertLast() ? copy.undone : copy.changed;
      if (canEdit(node)) input.value = expected = node.data;
      syncHistory();
      schedule();
    });

    function restoreAll() {
      while (history.length) revertLast();
    }

    const restore = button(copy.restore, () => {
      restoreAll();
      if (canEdit(node)) input.value = expected = node.data;
      status.textContent = copy.restored;
      syncHistory();
      schedule();
    });
    apply.disabled = true;
    syncHistory();
    return { select: selectText, restore: restoreAll };
  }

  const textEditor = copy.editMode ? createTextEditor() : null;

  if (copy.layoutMode) {
    const toggle = button(copy.toggleItems, () => {
      showItems = !showItems;
      toggle.setAttribute("aria-pressed", String(showItems));
      schedule();
    });
    toggle.setAttribute("aria-pressed", "true");
  }

  if (copy.fontMode) {
    const summary = document.createElement("pre");
    summary.tabIndex = 0;
    const scan = button(copy.scan, () => {
      scan.disabled = true;
      summary.textContent = copy.scanning;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
      const counts = new Map();
      const limit = 5000;
      let scanned = 0;
      function batch() {
        const end = Math.min(scanned + 250, limit);
        while (scanned < end) {
          const element = walker.nextNode();
          if (!element) break;
          scanned++;
          if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(element.tagName) ||
            !Array.from(element.childNodes).some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim()) ||
            !element.getClientRects().length) continue;
          const family = getComputedStyle(element).fontFamily;
          counts.set(family, (counts.get(family) ?? 0) + 1);

        }
        if (scanned === end && scanned < limit) {
          scanFrame = requestAnimationFrame(batch);
          return;
        }
        scan.disabled = false;
        scanFrame = 0;
        const rows = [...counts].sort((left, right) => right[1] - left[1])
          .map(([family, count]) => family + " · " + count);
        summary.textContent = [copy.sample + " " + scanned, scanned === limit ? copy.limited : "",
          rows.length ? rows.join("\n") : copy.empty].filter(Boolean).join("\n");
      }
      scanFrame = requestAnimationFrame(batch);
    });
    panel.append(summary);
  }
  function target(event) {
    const node = event.target;
    return node instanceof Element && node !== host && !node.closest("[data-dev-workbench-overlay]") ? node : null;
  }

  function select(event) {
    const node = target(event);
    if (selected || !node) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (node === reference) return;
    if (copy.rulerMode && !reference) {
      reference = node;
      candidate = null;
      resizeObserver.observe(node);
      status.textContent = copy.second;
      schedule();
      return;
    }
    selected = node;
    resizeObserver.observe(node);
    status.textContent = copy.scope;
    copyButtons.forEach(control => { control.disabled = false; });
    stopButton.focus();
    textEditor?.select(node);
    schedule();
  }

  const resizeObserver = new ResizeObserver(schedule);
  const observer = new MutationObserver(() => {
    if (!host.isConnected) { stop(false); return; }
    if (selected || reference) schedule();
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true });
  window.addEventListener("pointermove", event => {
    if (!selected) { candidate = target(event); schedule(); }
  }, options);
  window.addEventListener("click", select, options);
  window.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); stop(); }
    if (event.key === "Enter") select(event);
  }, options);
  window.addEventListener("scroll", schedule, options);
  window.addEventListener("resize", schedule, options);
  window.addEventListener("pagehide", () => stop(false), options);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop(false);
  }, options);
  globalThis.devWorkbenchElementInspector = stop;
  stopButton.focus();
  return true;
}
