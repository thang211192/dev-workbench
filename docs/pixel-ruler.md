# Thước pixel / Pixel Ruler

Mở thẻ Thước pixel và chọn hai phần tử khác nhau trong khung chính. Thước giữ vùng A trong lúc rê để chọn B. Có thể dùng Tab và Enter để chọn phần tử có thể nhận focus. Khi cả hai phần tử đã chọn, bảng hiển thị kích thước A/B và khoảng cách ngang, dọc, chéo theo CSS px. **Sao chép số đo** ghi bảng kết quả dưới dạng văn bản. **Chọn lại** đặt lại cả hai đầu đo, còn **Dừng** hoặc Esc đóng phiên.

`pixel-ruler.js` cấu hình module chọn phần tử `element-inspector.js`. Hai hình chữ nhật được lấy từ `getBoundingClientRect()`; khoảng hở mỗi trục bằng khoảng giữa hai mép gần nhất, bằng 0 khi chồng nhau trên trục đó. Khoảng chéo tính từ hai khoảng hở bằng `Math.hypot`. Dùng CSS px nên số đo mô tả hình học CSS sau transform. Hai hình chữ nhật và kết quả cập nhật khi cuộn, resize hoặc DOM thay đổi. Vùng đo thuộc khung chính, không vào iframe, pseudo-element hoặc Shadow DOM của trang.

Dữ liệu phiên nằm trong bộ nhớ. Công cụ dọn listener, observer, animation frame và overlay theo vòng đời chung của bộ chọn phần tử. Không có quyền mới. Fixture gồm hai nút 100×40 và 90×40 CSS px với khoảng hở ngang 30 CSS px. Zoom/DPR, clipboard và giao nhau trên các trục cần kiểm tra thêm.
