# Quản lý Web Storage / Web Storage Manager

Mở công cụ trên tab HTTP/HTTPS, kiểm tra origin và chọn localStorage hoặc sessionStorage. Bảng hiển thị tối đa 500 khóa, với giá trị hiện tại được che ở tất cả các hàng. Chọn khóa hoặc nhập tên khóa rồi nhập giá trị thay thế để tạo/cập nhật. Khi xóa, kiểm tra khóa đã chọn và bấm xác nhận riêng. Hủy giữ dữ liệu cũ. Giá trị thay thế bị xóa khỏi form sau khi ghi thành công.

`storage-manager.js` chèn hàm vào khung chính qua `workbench-tab.js`. Tab, document ID và origin ghi nhận khi đọc được dùng để khóa thao tác ghi/xóa, tránh áp dụng sau khi điều hướng sang tài liệu khác. Chỉ gửi tên khóa về popup, không đọc hay xuất giá trị cũ. localStorage theo origin và sessionStorage theo origin trong phiên tab. Giá trị nhập chỉ lưu theo hành vi của Web Storage của chính trang. Công cụ không thêm quyền manifest. Phạm vi cookie (gồm HttpOnly, Domain/Path và phân vùng) chưa triển khai.

Smoke test dùng sessionStorage trên fixture tạo trong profile tạm, xác nhận che giá trị, sửa, Hủy xóa và xóa đã xác nhận bằng VI/EN. Cần thử localStorage với nhiều tab, tài liệu chuyển hướng và trường hợp quyền bị từ chối.
