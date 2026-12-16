# Xem giao diện responsive / Responsive Viewer

Chọn **Xem giao diện responsive** trong popup để mở bảng điều khiển ngay trên tab HTTP/HTTPS đang xem, giống **CSS trực tiếp**. Bảng dùng ngôn ngữ đã chọn trong popup và điền sẵn URL của trang, gồm cả query và fragment. Có thể sửa URL, chọn kích thước mẫu hoặc nhập chiều rộng và chiều cao từ 1 đến 4096 CSS px. Dùng **Xoay** để đổi chỗ hai chiều.

Chọn **Mở cửa sổ thử**, chờ trang tải rồi chọn **Đo và chỉnh lại**. Kết quả hiển thị viewport đo được và kích thước mục tiêu. Dùng **Đóng cửa sổ thử** hoặc nút đóng của trình duyệt để kết thúc. Chọn **Đóng bảng điều khiển** hoặc nhấn Esc khi đang thao tác trong bảng để ẩn bảng. Mở lại bảng trên cùng tài liệu để tiếp tục quản lý cửa sổ thử. Sau khi rời tài liệu nguồn, có thể đóng cửa sổ thử trực tiếp bằng nút đóng của trình duyệt.

`popup.js` dùng cùng cơ chế chọn tab và chèn công cụ như Live CSS. Bảng nằm trong Shadow DOM của trang. `background.js` gọi API cửa sổ để mở trang đích, đo `innerWidth/innerHeight` trong khung chính và dùng chênh lệch giữa khung cửa sổ với viewport để chỉnh kích thước. Hệ điều hành có thể giới hạn kích thước. Trang đích chặn script vẫn có thể mở và phép đo sẽ báo lỗi. Viewport dùng chế độ desktop với UA, DPR và thao tác chạm theo trình duyệt.

Tham chiếu [Chrome windows API](https://developer.chrome.com/docs/extensions/reference/api/windows) và [danh sách API của Microsoft Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support).
