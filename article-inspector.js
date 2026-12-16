import { setupReport } from "./workbench-report.js";

export const articleCopy = {
  vi: { articleTitle: "Kiểm tra bài viết", articleSummary: "Đọc metadata, nội dung và bằng chứng từ trang" },
  en: { articleTitle: "Article Inspector", articleSummary: "Read article metadata, content and source evidence" }
};

const fields = {
  vi: { title: "Tiêu đề", sapo: "Sapo", authors: "Tác giả (mỗi dòng một mục)", publishedAt: "Ngày đăng",
    channel: "Chuyên mục", tags: "Tag (mỗi dòng một mục)", canonical: "URL chuẩn", publisherId: "PublisherId",
    thumbnail: "Ảnh đại diện", contentText: "Nội dung bài" },
  en: { title: "Title", sapo: "Summary", authors: "Authors (one per line)", publishedAt: "Published date",
    channel: "Section", tags: "Tags (one per line)", canonical: "Canonical URL", publisherId: "PublisherId",
    thumbnail: "Lead image", contentText: "Article text" }
};

function collectArticle(selector) {
  let articles;
  try { articles = document.querySelectorAll(selector || "article, [itemtype$='/NewsArticle'], [itemtype$='/Article']"); }
  catch { return { error: "invalid" }; }
  if (selector && articles.length !== 1) return { error: "ambiguous" };
  const article = articles.length === 1 ? articles[0] : null;
  const data = { schemaVersion: 1, url: location.href, canonical: null, publisherId: null, title: null,
    sapo: null, authors: [], publishedAt: null, channel: null, tags: [], contentText: null, thumbnail: null,
    media: [], evidence: {}, warnings: [] };

  const candidates = [];
  for (const script of [...document.querySelectorAll('script[type="application/ld+json"]')].slice(0, 30)) {
    if (script.textContent.length > 262144) continue;
    try { candidates.push(JSON.parse(script.textContent)); } catch { data.warnings.push("invalid_json_ld"); }
  }
  let structured;
  for (let i = 0; i < candidates.length && i < 1000; i++) {
    const item = candidates[i];
    if (!item || typeof item !== "object") continue;
    if (Array.isArray(item)) { candidates.push(...item.slice(0, 100)); continue; }
    if ([item["@type"]].flat().some(type => typeof type === "string" && /(?:^|\/)(NewsArticle|Article)$/.test(type))) {
      structured = item;
      break;
    }
    if (item["@graph"]) candidates.push(item["@graph"]);
    if (item.mainEntity) candidates.push(item.mainEntity);
  }

  const text = value => typeof value === "string" ? value.trim().slice(0, 100000) : "";
  const url = value => {
    const input = text(value);
    if (!input) return "";
    const parsed = URL.parse(input, document.baseURI);
    return parsed && ["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password ? parsed.href : "";
  };
  const getMeta = match => document.querySelector(match)?.content;
  function set(key, ...values) {
    for (const [value, source, selector] of values) {
      if (Array.isArray(value) ? value.length : value) {
        data[key] = value;
        data.evidence[key] = { source, ...(selector ? { selector } : {}) };
        break;
      }
    }
  }

  const title = article?.querySelector("h1")?.textContent ?? document.querySelector("h1")?.textContent;
  const image = [structured?.image].flat()[0];
  const authors = [structured?.author].flat().map(item => text(item?.name ?? item)).filter(Boolean);
  const keywords = [structured?.keywords].flat().filter(item => typeof item === "string")
    .flatMap(item => item.split(",")).map(text).filter(Boolean);
  const head = key => 'meta[property="' + key + '"]';
  const meta = key => 'meta[name="' + key + '"]';
  set("title", [text(structured?.headline), "JSON-LD.headline"], [text(getMeta(head("og:title"))), "Open Graph", head("og:title")],
    [text(title), "DOM", "h1"], [text(document.title), "document.title"]);
  set("sapo", [text(structured?.description), "JSON-LD.description"],
    [text(getMeta(head("og:description"))), "Open Graph", head("og:description")],
    [text(getMeta(meta("description"))), "DOM", meta("description")]);
  set("authors", [authors, "JSON-LD.author"], [[text(getMeta(meta("author")))].filter(Boolean), "DOM", meta("author")]);
  set("publishedAt", [text(structured?.datePublished), "JSON-LD.datePublished"],
    [text(getMeta(head("article:published_time"))), "Open Graph", head("article:published_time")],
    [text(article?.querySelector("time[datetime]")?.dateTime), "DOM", "time[datetime]"]);
  set("channel", [text(structured?.articleSection), "JSON-LD.articleSection"],
    [text(getMeta(head("article:section"))), "Open Graph", head("article:section")]);
  set("tags", [keywords, "JSON-LD.keywords"],
    [[...document.querySelectorAll(head("article:tag"))].map(item => text(item.content)).filter(Boolean),
      "Open Graph", head("article:tag")]);
  set("canonical", [url(document.querySelector('link[rel~="canonical"]')?.href), "DOM", 'link[rel~="canonical"]']);
  const imageNode = article?.querySelector("img");
  set("thumbnail", [url(image?.url ?? image?.contentUrl ?? image), "JSON-LD.image"],
    [url(getMeta(head("og:image"))), "Open Graph", head("og:image")],
    [url(imageNode?.currentSrc || imageNode?.getAttribute("src")), "DOM", "article img"]);
  set("contentText", [text(structured?.articleBody), "JSON-LD.articleBody"],
    [text(article?.innerText), "DOM", selector || "article"]);
  if (article) {
    data.media = [...article.querySelectorAll("img, video, audio")].slice(0, 100)
      .map(node => ({ tag: node.localName, url: url(node.currentSrc || node.getAttribute("src")) })).filter(item => item.url);
  }
  return { data };
}

export function setupArticleInspector(language) {
  setupReport({ language, id: "article", inspect: collectArticle, render(output, data, locale, copy) {
    for (const [key, label] of Object.entries(fields[locale])) {
      const wrapper = document.createElement("label");
      const array = Array.isArray(data[key]);
      const input = document.createElement(array || key === "contentText" ? "textarea" : "input");
      input.value = array ? data[key].join("\n") : data[key] ?? "";
      const evidence = document.createElement("small");
      const source = data.evidence[key];
      evidence.textContent = [source?.source === "manual" ? copy.manual : source?.source ?? copy.missing, source?.selector]
        .filter(Boolean).join(" · ");
      input.addEventListener("input", () => {
        data[key] = array ? input.value.split("\n").map(item => item.trim()).filter(Boolean) : input.value || null;
        data.evidence[key] = { source: "manual" };
        evidence.textContent = copy.manual;
      });
      wrapper.append(label, input, evidence);
      output.append(wrapper);
    }
  } });
}
