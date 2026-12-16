import { inspectorCopy } from "./element-inspector.js";

export const contrastCopy = {
  vi: {
    contrastTitle: "Kiểm tra độ tương phản", contrastSummary: "Đo tương phản chữ trên nền màu phẳng",
    loading: "Đang mở trình kiểm tra tương phản…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở trình kiểm tra tương phản.", scope: "Khung chính · Màu sRGB tính từ CSS.",
    unknown: "Chưa xác định được tỷ lệ. Hãy chọn chữ trên nền màu phẳng có thể đọc từ CSS.",
    ratio: "Tỷ lệ tương phản", foreground: "Màu chữ", background: "Màu nền",
    regular: "Chữ thường · ngưỡng AA 4,5:1", large: "Chữ lớn · ngưỡng AA 3:1",
    pass: "Đạt ngưỡng", fail: "Dưới ngưỡng"
  },
  en: {
    contrastTitle: "Contrast Checker", contrastSummary: "Measure text contrast on solid backgrounds",
    loading: "Opening Contrast Checker…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open Contrast Checker.", scope: "Main frame · Computed sRGB colors.",
    unknown: "Contrast is unknown. Select text with a solid background that can be resolved from CSS.",
    ratio: "Contrast ratio", foreground: "Text color", background: "Background color",
    regular: "Regular text · AA threshold 4.5:1", large: "Large text · AA threshold 3:1",
    pass: "Meets threshold", fail: "Below threshold"
  }
};

export function contrastOptions(locale) {
  const copy = contrastCopy[locale];
  return { ...inspectorCopy[locale], ...copy, locale, inspectorTitle: copy.contrastTitle, contrastMode: true };
}
