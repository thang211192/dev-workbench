# Kiểm tra độ tương phản / Contrast Checker

Mở công cụ trên trang HTTP/HTTPS rồi chọn phần tử có chữ trực tiếp. Bảng hiển thị màu chữ, màu nền, tỷ lệ và kết quả theo ngưỡng WCAG AA. Chữ thường dùng 4,5:1. Chữ từ 24 CSS px trở lên hoặc chữ đậm từ khoảng 18,67 CSS px dùng 3:1. Tỷ lệ chưa làm tròn được dùng để so ngưỡng. [W3C WCAG 2.2 về tương phản tối thiểu](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

Công cụ tái sử dụng cơ chế khoanh phần tử của Element Inspector. Nó đọc màu sRGB computed, tìm nền phẳng đặc trong chuỗi tổ tiên và báo chưa xác định khi không tìm thấy nền, hoặc khi màu trong suốt một phần, gradient, ảnh nền hay hiệu ứng CSS làm phép tính không chắc chắn. Phép đo không phân tích lớp phủ của phần tử khác, pseudo-element, chữ trong ảnh hoặc nội dung bên trong iframe. Không dùng screenshot hay thêm quyền. Esc dọn overlay.
