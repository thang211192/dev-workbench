import { inspectorCopy } from "./element-inspector.js";

export const zIndexCopy = {
  vi: {
    zIndexTitle: "Kiểm tra Z-Index", zIndexSummary: "Xem z-index, position và các ngữ cảnh xếp lớp",
    loading: "Đang mở trình kiểm tra Z-Index…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở trình kiểm tra Z-Index.", scope: "Khung chính · So sánh z-index trong cùng ngữ cảnh xếp lớp.",
    contexts: "Ngữ cảnh xếp lớp · từ phần tử đến gốc", root: "Gốc tài liệu", topLayer: "Lớp trên cùng"
  },
  en: {
    zIndexTitle: "Z-Index Inspector", zIndexSummary: "Inspect z-index, position and stacking contexts",
    loading: "Opening Z-Index Inspector…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open Z-Index Inspector.", scope: "Main frame · Compare z-index within the same stacking context.",
    contexts: "Stacking contexts · element to root", root: "Document root", topLayer: "Top layer"
  }
};

export function zIndexOptions(locale) {
  const copy = zIndexCopy[locale];
  return { ...inspectorCopy[locale], ...copy, locale, inspectorTitle: copy.zIndexTitle, zIndexMode: true };
}
