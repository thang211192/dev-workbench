import { inspectorCopy } from "./element-inspector.js";

export const rulerCopy = {
  vi: {
    rulerTitle: "Thước pixel", rulerSummary: "Đo kích thước và khoảng cách giữa hai phần tử",
    loading: "Đang mở thước…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở thước.", first: "Chọn phần tử A. Tab và Enter cũng có thể chọn. Esc để dừng.",
    second: "Chọn phần tử B.", scope: "Khung chính · Hình chữ nhật hiển thị theo CSS px",
    result: "Khoảng cách giữa hai phần tử", horizontal: "Ngang", vertical: "Dọc", diagonal: "Đường chéo",
    copyResult: "Sao chép số đo"
  },
  en: {
    rulerTitle: "Pixel Ruler", rulerSummary: "Measure the size and distance between two elements",
    loading: "Opening Pixel Ruler…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open Pixel Ruler.", first: "Select element A. Tab and Enter also work. Esc stops.",
    second: "Select element B.", scope: "Main frame · Rendered rectangles in CSS px",
    result: "Distance between elements", horizontal: "Horizontal", vertical: "Vertical", diagonal: "Diagonal",
    copyResult: "Copy measurements"
  }
};

export function rulerOptions(locale) {
  const copy = rulerCopy[locale];
  return { ...inspectorCopy[locale], ...copy, locale, inspectorTitle: copy.rulerTitle, instruction: copy.first, rulerMode: true };
}
