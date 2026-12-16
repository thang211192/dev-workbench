import { setupReport } from "./workbench-report.js";

export const paragraphCopy = {
  vi: { paragraphTitle: "Kiểm tra đoạn văn", paragraphSummary: "Đếm thẻ p và vị trí dấu hiệu quảng cáo trong bài",
    paragraphMode: "Chế độ đếm", paragraphDom: "Mọi thẻ p (DOM P)", paragraphText: "Đoạn có văn bản (Text P)" },
  en: { paragraphTitle: "Paragraph Inspector", paragraphSummary: "Number paragraphs and locate ad markers in an article",
    paragraphMode: "Counting mode", paragraphDom: "Every p element (DOM P)", paragraphText: "Text paragraphs (Text P)" }
};

const copy = {
  vi: { paragraph: "Đoạn", marker: "Dấu hiệu quảng cáo", after: "Số đoạn đứng trước", empty: "Không có đoạn khớp.",
    truncated: "Chỉ hiển thị tối đa 500 đoạn và 100 dấu hiệu quảng cáo.", main: "Phạm vi",
    caption: "Chú thích", media: "Có media", inAd: "Trong vùng quảng cáo", emptyText: "Không có văn bản" },
  en: { paragraph: "Paragraph", marker: "Ad marker", after: "Preceding paragraphs", empty: "No matching paragraphs.",
    truncated: "Shows up to 500 paragraphs and 100 ad markers.", main: "Scope",
    caption: "Caption", media: "Contains media", inAd: "Inside ad region", emptyText: "No text" }
};

function collectParagraphs(selector, mode) {
  let roots;
  try { roots = document.querySelectorAll(selector || "article"); }
  catch { return { error: "invalid" }; }
  if (roots.length !== 1) return { error: "ambiguous" };
  const root = roots[0];
  const adSelector = "[data-ad-slot], [data-ad-unit], ins.adsbygoogle";
  function path(node) {
    const parts = [];
    while (node && node !== root) {
      let position = 1;
      for (let sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) position++;
      parts.unshift(CSS.escape(node.localName) + ":nth-child(" + position + ")");
      node = node.parentElement;
    }
    return [":scope", ...parts].join(" > ");
  }
  const paragraphs = [];
  const adMarkers = [];
  let count = 0;
  let adCount = 0;
  const tree = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  let visited = 0;
  for (let node = tree.nextNode(); node && visited < 10000; node = tree.nextNode()) {
    visited++;
    if (node.matches(adSelector)) {
      adCount++;
      if (adMarkers.length < 100) adMarkers.push({ selector: path(node), paragraphsBefore: count });
    }
    if (node.localName !== "p") continue;
    const text = node.textContent.replace(/\s+/g, " ").trim();
    const caption = Boolean(node.closest("figcaption"));
    const inAd = Boolean(node.closest(adSelector));
    if (mode === "text" && (!text || caption || inAd)) continue;
    count++;
    if (paragraphs.length < 500) paragraphs.push({ index: count, selector: path(node), text: text.slice(0, 240),
      caption, inAd, hasMedia: Boolean(node.querySelector("img, video, audio, iframe, picture")) });
  }
  return { data: { url: location.href, selector: selector || "article", mode, count, adCount, paragraphs, adMarkers,
    limited: visited === 10000 || count > 500 || adCount > 100 } };
}

export function setupParagraphInspector(language) {
  const mode = document.querySelector("#paragraph-mode");
  setupReport({
    language, id: "paragraph", inspect: collectParagraphs, args: () => [mode.value],
    render(output, data, locale) {
      const labels = copy[locale];
      const summary = document.createElement("p");
      summary.textContent = labels.main + " · " + data.selector + " · " + labels.paragraph + " " + data.count;
      const list = document.createElement("ol");
      for (const row of data.paragraphs) {
        const item = document.createElement("li");
        item.textContent = [row.selector, row.text || labels.emptyText, row.caption ? labels.caption : "",
          row.hasMedia ? labels.media : "", row.inAd ? labels.inAd : ""].filter(Boolean).join(" · ");
        list.append(item);
      }
      output.append(summary, list);
      if (!data.count || data.limited) {
        const status = document.createElement("p");
        status.textContent = data.limited ? labels.truncated : labels.empty;
        output.append(status);
      }
      const adHeading = document.createElement("h3");
      adHeading.textContent = labels.marker + " (" + data.adCount + ")";
      output.append(adHeading);
      const markers = document.createElement("ul");
      for (const marker of data.adMarkers) {
        const item = document.createElement("li");
        item.textContent = marker.selector + " · " + labels.after + " " + marker.paragraphsBefore;
        markers.append(item);
      }
      output.append(markers);
    }
  });
  mode.addEventListener("change", () => mode.form.requestSubmit());
}
