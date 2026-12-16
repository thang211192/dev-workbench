import { inspectorCopy } from "./element-inspector.js";

export const fontInspectorCopy = {
  vi: {
    fontTitle: "Kiểm tra phông chữ", fontSummary: "Xem thuộc tính chữ và thống kê họ phông",
    loading: "Đang mở trình kiểm tra phông chữ…",
    unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở trình kiểm tra phông chữ.",
    scope: "Khung chính · Họ phông trong computed style. Phông thực tế dùng để vẽ chữ chưa xác định.",
    scan: "Thống kê họ phông", scanning: "Đang thống kê…", empty: "Không có phần tử văn bản trong mẫu quét.",
    sample: "Số phần tử đã duyệt", limited: "Đã đạt giới hạn mẫu."
  },
  en: {
    fontTitle: "Font Inspector", fontSummary: "Inspect text styles and count font families",
    loading: "Opening Font Inspector…",
    unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open Font Inspector.",
    scope: "Main frame · Computed font families. The font used to render individual glyphs is unknown.",
    scan: "Count font families", scanning: "Counting…", empty: "No text elements found in the sample.",
    sample: "Elements scanned", limited: "Sample limit reached."
  }
};

export function fontInspectorOptions(locale) {
  const copy = fontInspectorCopy[locale];
  return { ...inspectorCopy[locale], ...copy, locale, inspectorTitle: copy.fontTitle, fontMode: true };
}
