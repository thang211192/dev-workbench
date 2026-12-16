import { inspectorCopy } from "./element-inspector.js";

export const layoutCopy = {
  vi: {
    layoutTitle: "Kiểm tra Grid & Flexbox", layoutSummary: "Đánh dấu container, phần tử con và xem khoảng cách",
    loading: "Đang mở trình kiểm tra bố cục…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở trình kiểm tra bố cục.", scope: "Khung chính · Tím cho container, hồng cho phần tử con.",
    missing: "Chưa xác định được container Grid/Flexbox cho phần tử này.", items: "Số phần tử con được đánh dấu",
    toggleItems: "Hiện phần tử con"
  },
  en: {
    layoutTitle: "Grid & Flexbox Inspector", layoutSummary: "Highlight containers and items, and inspect their gaps",
    loading: "Opening Grid & Flexbox Inspector…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open the layout inspector.", scope: "Main frame · Purple for containers, pink for items.",
    missing: "No Grid/Flexbox container found for this element.", items: "Highlighted items",
    toggleItems: "Show items"
  }
};

export function layoutOptions(locale) {
  const copy = layoutCopy[locale];
  return { ...inspectorCopy[locale], ...copy, locale, inspectorTitle: copy.layoutTitle, layoutMode: true };
}
