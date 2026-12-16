import "./json-engine.js";
const locale = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "vi";
const messages = {
  vi: {
    close: "Đóng",
    title: "Định dạng và xem JSON", source: "JSON đầu vào", output: "JSON đầu ra", indent: "Số dấu cách thụt dòng",
    format: "Định dạng", minify: "Thu gọn", validate: "Kiểm tra hợp lệ", example: "Ví dụ", clear: "Xóa",
    copy: "Sao chép đầu ra", download: "Tải JSON", treeTitle: "Cây JSON", search: "Tìm khóa hoặc giá trị",
    path: "Sao chép đường dẫn", value: "Sao chép giá trị", root: "Gốc", valid: "JSON hợp lệ.",
    invalid: "JSON không hợp lệ. Hãy kiểm tra dấu ngoặc, dấu phẩy và dấu ngoặc kép.",
    empty: "Nhập JSON để bắt đầu.", limit: "Đầu vào phải nhỏ hơn hoặc bằng 262.144 ký tự.",
    truncated: "Cây được giới hạn ở 2.500 giá trị. Tìm kiếm hiển thị tối đa 300 mục.",
    noMatch: "Không có kết quả khớp.", copied: "Đã sao chép.", copyError: "Không thể sao chép."
  },
  en: {
    close: "Close",
    title: "JSON Formatter and Viewer", source: "JSON input", output: "JSON output", indent: "Indent spaces",
    format: "Format", minify: "Minify", validate: "Validate", example: "Example", clear: "Clear",
    copy: "Copy output", download: "Download JSON", treeTitle: "JSON tree", search: "Search keys or values",
    path: "Copy path", value: "Copy value", root: "Root", valid: "Valid JSON.",
    invalid: "Invalid JSON. Check brackets, commas, and quotation marks.",
    empty: "Enter JSON to begin.", limit: "Input must be 262,144 characters or less.",
    truncated: "The tree is capped at 2,500 values. Search shows up to 300 matches.",
    noMatch: "No matching values.", copied: "Copied.", copyError: "Could not copy."
  }
};
const copy = messages[locale];
const engine = globalThis.devWorkbenchJsonEngine;
const byId = id => document.getElementById(id);
const source = byId("source");
const output = byId("output");
const status = byId("status");
const tree = byId("tree");
const search = byId("search");
let tokens = [];
let entries = [];
let children = new Map();
let timer;
let limited;
const downloads = new Set();

document.documentElement.lang = locale;
document.title = document.querySelector("h1").textContent = copy.title;
for (const key of ["source", "indent", "output", "search"]) byId(key + "-label").textContent = copy[key];
for (const key of ["format", "minify", "validate", "example", "clear", "copy", "download"]) byId(key).textContent = copy[key];
byId("tree-title").textContent = copy.treeTitle;
status.textContent = copy.empty;

if (window.parent !== window) {
  const close = byId("close");
  close.textContent = copy.close;
  close.hidden = false;
  const closeDialog = () => window.parent.postMessage("dev-workbench-json-formatter-close", "*");
  close.addEventListener("click", closeDialog);
  window.addEventListener("keydown", event => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    closeDialog();
  });
  window.parent.postMessage("dev-workbench-json-formatter-ready", "*");
}

function setOutput(text) {
  output.value = text;
  byId("copy").disabled = byId("download").disabled = !text;
}

async function clipboard(text) {
  try { await navigator.clipboard.writeText(text); status.textContent = copy.copied; }
  catch { status.textContent = copy.copyError; }
}

function action(label, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", handler);
  return button;
}

function renderEntry(entry, flat) {
  const grouped = ["{", "["].includes(tokens[entry.start]);
  const label = document.createElement("code");
  const pathLabel = entry.path ? entry.path.slice(0, 260) : copy.root;
  const valueLabel = grouped ? tokens[entry.start] + "…" + tokens[entry.end - 1] : tokens[entry.start].slice(0, 260);
  label.textContent = pathLabel + " = " + valueLabel;
  const controls = document.createElement("div");
  controls.append(action(copy.path, () => clipboard(entry.path)),
    action(copy.value, () => clipboard(tokens.slice(entry.start, entry.end).join(""))));
  if (!flat && children.has(entry)) {
    const group = document.createElement("details");
    group.className = "json-node";
    const summary = document.createElement("summary");
    summary.append(label);
    const contents = document.createElement("div");
    group.append(summary, controls, contents);
    group.addEventListener("toggle", () => {
      if (group.open && !contents.firstChild) renderChildren(contents, children.get(entry));
    }, { once: true });
    return group;
  }
  const row = document.createElement("div");
  row.append(label, controls);
  return row;
}

function renderChildren(parent, nodes, flat = false) {
  const fragment = document.createDocumentFragment();
  for (const node of nodes) fragment.append(renderEntry(node, flat));
  parent.replaceChildren(fragment);
}

function renderTree() {
  const term = search.value.trim().toLowerCase();
  if (!term) { renderChildren(tree, entries.slice(0, 1)); return; }
  const hits = entries.filter(entry => entry.path.toLowerCase().includes(term) ||
    tokens[entry.start].toLowerCase().includes(term)).slice(0, 300);
  renderChildren(tree, hits, true);
  if (!hits.length) tree.textContent = copy.noMatch;
}

function clearResults() {
  clearTimeout(timer);
  setOutput("");
  tree.replaceChildren();
  search.value = "";
  byId("tree-panel").hidden = true;
  tokens = [];
  entries = [];
  children = new Map();
}

function run(mode) {
  clearResults();
  if (!source.value.trim()) { status.textContent = copy.empty; return; }
  if (source.value.length > source.maxLength) { status.textContent = copy.limit; return; }
  try { tokens = engine.tokenize(source.value); }
  catch { status.textContent = copy.invalid; return; }
  if (mode !== "validate") setOutput(engine.format(tokens, mode === "minify" ? 0 : Number(byId("indent").value)));
  ({ entries, limited } = engine.indexValues(tokens));
  for (const entry of entries) {
    if (!entry.parent) continue;
    if (!children.has(entry.parent)) children.set(entry.parent, []);
    children.get(entry.parent).push(entry);
  }
  byId("tree-panel").hidden = false;
  renderTree();
  status.textContent = copy.valid + (limited ? " " + copy.truncated : "");
}

for (const mode of ["format", "minify", "validate"]) byId(mode).addEventListener("click", () => run(mode));
byId("example").addEventListener("click", () => {
  source.value = '{"workbench":{"enabled":true,"items":[1,2,3]}}';
  run("format");
});
byId("clear").addEventListener("click", () => { source.value = ""; run("validate"); source.focus(); });
source.addEventListener("input", () => { clearResults(); status.textContent = source.value ? "" : copy.empty; });
search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(renderTree, 120); });
byId("copy").addEventListener("click", () => clipboard(output.value));
byId("download").addEventListener("click", () => {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([output.value], { type: "application/json" }));
  downloads.add(url);
  link.href = url;
  link.download = "formatted.json";
  link.click();
  setTimeout(() => { URL.revokeObjectURL(url); downloads.delete(url); }, 1000);
});
window.addEventListener("pagehide", () => { for (const url of downloads) URL.revokeObjectURL(url); });
