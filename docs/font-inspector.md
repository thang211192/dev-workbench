# Kiểm tra phông chữ / Font Inspector

Mở công cụ từ popup, rê chuột để đánh dấu và bấm vào phần tử. Tab và Enter có thể chọn phần tử tương tác được. Công cụ hiển thị font-family, font-size, font-weight, line-height và letter-spacing từ computed style. Họ phông là danh sách khai báo sau cascade. Phông trình duyệt dùng để vẽ từng glyph chưa được xác định.

Nút **Thống kê họ phông** đếm theo chuỗi font-family của các phần tử có text node trực tiếp và hộp hiển thị trong khung chính. `TreeWalker` duyệt theo batch 250 phần tử qua animation frame, giới hạn 5.000 phần tử. Báo cáo có số phần tử duyệt, thông báo khi đạt giới hạn và trạng thái rỗng. Kết quả là snapshot của lượt quét, không gồm pseudo-element, iframe hay Shadow DOM riêng của website.

`font-inspector.js` cấu hình module chọn phần tử được chèn từ `element-inspector.js` bởi popup. Công cụ dùng Shadow DOM để hiển thị, báo trạng thái và cung cấp thao tác sao chép. Nút Dừng, Esc, chuyển tab, mở lại hoặc rời tài liệu dọn cả lượt quét đang chạy. Dữ liệu thống kê nằm trong bộ nhớ. Không có quyền manifest mới.

Kiểm thử browser xác nhận thuộc tính font-family, kết quả thống kê và Esc ở VI/EN trên Chromium và Edge. Kiểm thử font fallback theo glyph, iframe và tài liệu lớn chưa chạy.
