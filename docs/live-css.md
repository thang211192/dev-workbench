# CSS trực tiếp / Live CSS

Mở công cụ từ popup. Nhập CSS, chọn **Áp dụng** để thử trong khung chính. **Lưu bản nháp** lưu nội dung theo origin gồm giao thức, hostname và cổng. Lần mở sau nạp bản nháp để chỉnh tiếp. **Đặt lại** gỡ CSS, xóa nội dung và xóa bản nháp. **Đóng** hoặc Esc gỡ CSS đang áp dụng. Trạng thái CSS đang chạy và trạng thái lưu hiển thị riêng.

`popup.js` gọi `workbench-tab.js` để chọn tab, rồi chèn `startLiveCss` trong `live-css.js`. CSS được parse bằng constructed stylesheet, thay nội dung qua `replaceSync` và chỉ gỡ stylesheet do phiên thêm vào. Draft có giới hạn 100.000 ký tự, lưu trong `chrome.storage.local` dưới khóa `workbenchLiveCss:<origin>`, dùng chung khi mở lại trên cùng origin. Mở draft không tự áp dụng. UI nằm trong Shadow DOM và được dọn cùng listener, observer và sheet khi kết thúc phiên hoặc rời tài liệu.

Chromium bỏ qua `@import` trong constructed stylesheet và có thể bỏ qua cú pháp CSS sai. Các khai báo CSS chứa URL vẫn chịu cơ chế tải tài nguyên và chính sách của trình duyệt. Công cụ dành cho CSS thử nghiệm từ nguồn người dùng tin cậy. Phạm vi là tài liệu hiện tại của khung chính. Quyền được tái sử dụng từ manifest hiện có. Live JS thuộc giai đoạn 3.

Browser smoke test xác nhận apply, màu computed, lưu và nạp lại bản nháp, Esc khôi phục CSS gốc và reset ở cả hai ngôn ngữ.
