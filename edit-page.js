import { inspectorCopy } from "./element-inspector.js";

export const editPageCopy = {
  vi: {
    editPageTitle: "Sửa chữ trên trang", editPageSummary: "Thử nội dung chữ ngay trên trang và khôi phục khi đóng",
    loading: "Đang mở bảng sửa chữ…", unsupported: "Công cụ chỉ hỗ trợ trang HTTP/HTTPS có thể truy cập.",
    error: "Không thể mở bảng sửa chữ.", scope: "Khung chính · Bản sửa tạm thời trong phiên này.",
    text: "Văn bản thử", apply: "Áp dụng", undo: "Hoàn tác", restore: "Khôi phục tất cả",
    unavailable: "Hãy chọn tiêu đề hoặc đoạn có văn bản trực tiếp. Trường nhập và vùng soạn thảo của trang bị bỏ qua.",
    changed: "Trang đã thay đổi văn bản này. Hãy chọn lại.",
    applied: "Đã áp dụng văn bản thử.", undone: "Đã hoàn tác lần sửa gần nhất.",
    restored: "Đã dọn các bản sửa còn hiệu lực."
  },
  en: {
    editPageTitle: "Edit Page Text", editPageSummary: "Preview text changes on this page and restore them on close",
    loading: "Opening the text editor…", unsupported: "This tool requires an accessible HTTP/HTTPS web page.",
    error: "Could not open the text editor.", scope: "Main frame · Temporary changes in this session.",
    text: "Preview text", apply: "Apply", undo: "Undo", restore: "Restore all",
    unavailable: "Choose a heading or paragraph with direct text. Form fields and page editors are excluded.",
    changed: "The page changed this text. Pick it again.",
    applied: "Preview text applied.", undone: "Last edit undone.",
    restored: "Active preview edits cleared."
  }
};

export function editPageOptions(locale) {
  const copy = editPageCopy[locale];
  return { ...inspectorCopy[locale], ...copy, locale, inspectorTitle: copy.editPageTitle, editMode: true };
}
