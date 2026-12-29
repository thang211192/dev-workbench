import { parse, parseCss, generateCss, beautifyCss, qr, diffLines } from "./vendor/workbench-data.js";

export function formatHtml(source, compact) {
  const edits = [];
  function visit(node, depth = 0) {
    const tag = node.sourceCodeLocation?.startTag;
    const attrs = Object.values(node.sourceCodeLocation?.attrs ?? {}).sort((a, b) => a.startOffset - b.startOffset);
    if (tag && attrs.length) {
      let offset = tag.startOffset + /^<[^\s/>]+/.exec(source.slice(tag.startOffset))[0].length;
      for (const attr of attrs) {
        if (/^\s+$/.test(source.slice(offset, attr.startOffset))) {
          edits.push([offset, attr.startOffset, compact ? " " : "\n" + "  ".repeat(Math.min(depth + 1, 24))]);
        }
        offset = attr.endOffset;
      }
      const tail = /^\s+/.exec(source.slice(offset, tag.endOffset));
      if (compact && tail && source.slice(offset + tail[0].length, tag.endOffset) === ">") {
        edits.push([offset, offset + tail[0].length, ""]);
      }
    }
    for (const child of node.childNodes ?? []) visit(child, depth + Number(Boolean(tag)));
    if (node.content) visit(node.content, depth + 1);
  }
  visit(parse(source, { sourceCodeLocationInfo: true }));
  for (const [start, end, value] of edits.sort((a, b) => b[0] - a[0])) {
    source = source.slice(0, start) + value + source.slice(end);
  }
  return source;
}

export function formatCss(source, compact, generatorOptions) {
  const ast = parseCss(source, { onParseError: error => { throw error; } });
  // Beautify the original to retain comments. The generator handles token boundaries for minification.
  return compact ? generateCss(ast, generatorOptions) : beautifyCss(source, { indent_size: 2 });
}

export function minifyCss(source) {
  return formatCss(source, true, {
    decorator(handlers) {
      // Custom properties and unfamiliar at-rule values can contain raw whitespace tokens.
      const emit = handlers.emit;
      handlers.emit = (value, type, generated) => {
        if (!generated && /^[\t\n\r\f ]+$/.test(value)) value = " ";
        if (value.startsWith("/*")) value = value.replace(/[\r\n\f]+/g, " ");
        emit(value);
      };
      return handlers;
    }
  });
}

export function encodeBase64(bytes) {
  let text = "";
  for (let start = 0; start < bytes.length; start += 8192) {
    text += String.fromCharCode(...bytes.subarray(start, start + 8192));
  }
  return btoa(text);
}

export function decodeBase64(source, url = false) {
  if (url && !/^[\w-]+$/.test(source)) throw new Error();
  const normalized = url ? source.replaceAll("-", "+").replaceAll("_", "/") : source.replace(/[\t\n\r ]/g, "");
  const bytes = Uint8Array.from(atob(normalized), char => char.charCodeAt(0));
  if (encodeBase64(bytes).replace(/=+$/, "") !== normalized.replace(/=+$/, "")) throw new Error();
  return bytes;
}

export function timestamp(source, unit, zone, locale) {
  if (unit === "iso" && !/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d))?$/.test(source)) throw new Error();
  if (unit === "iso" && new Date(source.slice(0, 10)).toISOString().slice(0, 10) !== source.slice(0, 10)) throw new Error();
  if (unit !== "iso" && !/^[+-]?\d+(?:\.\d+)?$/.test(source)) throw new Error();
  const date = new Date(unit === "iso" ? source : Number(source) * (unit === "seconds" ? 1000 : 1));
  return {
    ISO: date.toISOString(),
    [locale === "vi" ? "Unix (giây)" : "Unix (seconds)"]: date.getTime() / 1000,
    "Unix (ms)": date.getTime(),
    [zone || Intl.DateTimeFormat().resolvedOptions().timeZone]:
      new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "long", timeZone: zone || undefined }).format(date)
  };
}

export function convertText(source, mode) {
  if (mode === "upper") return source.toUpperCase();
  if (mode === "lower") return source.toLowerCase();
  const words = source.normalize("NFC").replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, "$1 $2")
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  if (mode === "snake" || mode === "kebab") return words.join(mode === "snake" ? "_" : "-");
  return words.map((word, index) => index || mode === "pascal" ? word.replace(/^./u, char => char.toUpperCase()) : word).join("");
}

function csvRows(source) {
  const rows = [[]];
  const pattern = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))([,\r\n]|$)/y;
  while (true) {
    const field = pattern.exec(source);
    if (!field) throw new Error();
    rows.at(-1).push(field[1] === undefined ? field[2] : field[1].replaceAll('""', '"'));
    if (!field[3]) return rows;
    if (field[3] === ",") continue;
    if (field[3] === "\r" && source[pattern.lastIndex] === "\n") pattern.lastIndex++;
    if (pattern.lastIndex === source.length) return rows;
    rows.push([]);
  }
}

export function convertTable(source, from, to) {
  let columns;
  let rows;
  if (from === "JSON") {
    const records = JSON.parse(source);
    if (!Array.isArray(records) || !records.length || records.some(row => !row || Object.getPrototypeOf(row) !== Object.prototype)) throw new Error();
    columns = Object.keys(records[0]);
    if (records.some(row => Object.keys(row).length !== columns.length || columns.some(key => !Object.hasOwn(row, key)))) throw new Error();
    rows = records.map(row => columns.map(key => row[key]));
  } else if (from === "CSV") {
    [columns, ...rows] = csvRows(source.replace(/^\uFEFF/, ""));
  } else {
    const xml = new DOMParser().parseFromString(source, "application/xml");
    const table = xml.documentElement;
    if (table.nodeName !== "table" || xml.doctype || table.attributes.length) throw new Error();
    const [header, ...records] = table.children;
    if (header?.nodeName !== "columns" || records.some(row => row.nodeName !== "row")) throw new Error();
    const read = (node, tag) => {
      if (node.attributes.length || [...node.childNodes].some(child => child.nodeType === 3 && child.textContent.trim())) throw new Error();
      return [...node.children].map(cell => {
        if (cell.nodeName !== tag || cell.children.length || cell.attributes.length) throw new Error();
        return cell.textContent;
      });
    };
    columns = read(header, "column");
    rows = records.map(row => read(row, "cell"));
  }
  if (!columns.length || columns.some(column => !column) || new Set(columns).size !== columns.length ||
      rows.some(row => row.length !== columns.length || row.some(value => {
        if (typeof value === "number") return !Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value));
        return value !== null && typeof value === "object";
      }))) throw new Error();
  if (to === "JSON") return JSON.stringify(rows.map(row => Object.fromEntries(columns.map((key, index) => [key, row[index]]))), null, 2);
  if (to === "CSV") return [columns, ...rows].map(row => row.map(value => '"' + String(value ?? "").replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const xml = document.implementation.createDocument(null, "table");
  function add(parent, name, value) {
    const node = xml.createElement(name);
    node.textContent = value ?? "";
    return parent.appendChild(node);
  }
  const header = add(xml.documentElement, "columns");
  for (const key of columns) add(header, "column", key);
  for (const row of rows) {
    const record = add(xml.documentElement, "row");
    for (const value of row) add(record, "cell", value);
  }
  const result = new XMLSerializer().serializeToString(xml);
  if (new DOMParser().parseFromString(result, "application/xml").documentElement.nodeName !== "table") throw new Error();
  return result;
}

export function generateQr(source) {
  if (!source) throw new Error();
  const previous = qr.stringToBytes;
  qr.stringToBytes = value => Array.from(new TextEncoder().encode(value));
  try {
    const code = qr(0, "M");
    code.addData(source, "Byte");
    code.make();
    return code;
  } finally {
    qr.stringToBytes = previous;
  }
}

export function cleanHtml(source, keepImages, keepFrames, removeEmbedded) {
  const template = document.createElement("template");
  template.innerHTML = source;
  const allowed = new Set("a abbr article aside b blockquote br caption cite code dd del details div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i li main mark ol p pre q s section small span strong sub summary sup table tbody td th thead tfoot tr u ul".split(" "));
  const discard = new Set("applet base embed form link math meta noscript object script style svg template".split(" "));
  const counts = { removed: 0, attributes: 0, embedded: 0 };
  for (const el of [...template.content.querySelectorAll("*")]) {
    if (!template.content.contains(el)) continue;
    const tag = el.localName;
    if (discard.has(tag) || (tag === "img" && !keepImages) || (tag === "iframe" && !keepFrames)) {
      el.remove();
      counts.removed++;
      continue;
    }
    if (!allowed.has(tag) && tag !== "img" && tag !== "iframe") {
      el.replaceWith(...el.childNodes);
      counts.removed++;
      continue;
    }
    for (const attr of [...el.attributes]) {
      let keep = ["alt", "title", "lang", "dir", "width", "height", "colspan", "rowspan", "scope"].includes(attr.name);
      if (attr.name === (tag === "a" ? "href" : "src") && ["a", "img", "iframe"].includes(tag)) {
        let protocol;
        try { protocol = new URL(attr.value, "https://example.invalid").protocol; } catch {}
        const embedded = tag === "img" && /^data:image\/(?:png|jpeg|gif|webp|avif);base64,[a-z0-9+/=\s]+$/i.test(attr.value.trim());
        if (embedded) counts.embedded++;
        keep = ["http:", "https:"].includes(protocol) || (embedded && !removeEmbedded);
      }
      if (!keep) {
        el.removeAttribute(attr.name);
        counts.attributes++;
      }
    }
    if ((tag === "iframe" || tag === "img") && !el.hasAttribute("src")) {
      el.remove();
      counts.removed++;
    } else if (tag === "iframe") {
      el.setAttribute("sandbox", "");
      el.setAttribute("referrerpolicy", "no-referrer");
    }
  }
  const comments = document.createTreeWalker(template.content, NodeFilter.SHOW_COMMENT);
  const removed = [];
  while (comments.nextNode()) removed.push(comments.currentNode);
  for (const comment of removed) comment.remove();
  return { html: template.innerHTML, counts };
}

export { diffLines };
