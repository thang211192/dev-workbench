# Kiểm tra Z-Index / Z-Index Inspector

Mở công cụ trên tab HTTP/HTTPS, rê để đánh dấu rồi bấm để khóa phần tử, hoặc dùng Tab và Enter. Bảng ghi position, z-index và chuỗi phần tử có dấu hiệu tạo ngữ cảnh xếp lớp từ phần tử đến gốc tài liệu. Mỗi mục có selector và giá trị CSS làm bằng chứng.

Module z-index-inspector.js dùng chung bộ chọn element-inspector.js. Phát hiện positioned z-index, con Grid/Flex, fixed/sticky, opacity, isolation, transform, filter, contain và một số will-change. Overlay chạy trong khung chính, được dọn bằng Esc, nút Dừng hoặc khi rời tài liệu. Không thêm quyền. Animation giữ hiệu ứng, pseudo-element và phân tích thứ tự tô vẽ hoàn chỉnh nằm ngoài phạm vi. [MDN về stacking context](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context)
