# Color Picker

Bấm biểu tượng Dev Workbench rồi chọn **Color Picker** trên trang HTTP hoặc HTTPS. Menu tự đóng và con trỏ chuyển thành hình ống hút màu, điểm lấy màu là đầu ống hút ở góc dưới bên trái. Khi di chuột, một kính lúp tròn đi theo con trỏ, phóng to vùng 15×15 pixel quanh điểm đang trỏ (ô giữa có viền đen trắng), kèm nhãn mã HEX viết hoa và chấm màu mẫu ngay bên dưới. Bấm vào một điểm để tự động sao chép mã HEX đó. Nhấn Esc hoặc chuyển tab để hủy.

Bàn phím: phím mũi tên dịch điểm chọn đúng một pixel của ảnh chụp (giữ Shift để dịch 10 pixel), Enter sao chép màu tại điểm đang chọn. Nếu chưa di chuột, phím mũi tên bắt đầu từ giữa màn hình.

[popup.js](../popup.js) dùng `chrome.tabs.captureVisibleTab()` để chụp vùng đang hiển thị, sau đó kiểm tra tab còn hoạt động và mở bộ chọn trong tài liệu nguồn. [color-picker.js](../color-picker.js) dùng ảnh chụp làm nền trong Shadow DOM để đọc đúng pixel dưới con trỏ và vẽ kính lúp từ chính ảnh đó (không làm mượt, mỗi pixel thành một ô). Kính lúp cập nhật theo `requestAnimationFrame`, tự lật sang trái hoặc lên trên khi gần mép cửa sổ và ẩn khi con trỏ rời trang. Dòng hướng dẫn ở đỉnh màn hình tự chuyển xuống đáy khi con trỏ tiến gần.

Mỗi tab có tối đa một bộ chọn đang mở. Sau khi chọn, thông báo sao chép ở góc dưới bên phải tự ẩn sau ba giây. Các nhãn và thông báo dùng ngôn ngữ đã chọn trong menu.

Bộ chọn lấy màu trong vùng đã chụp của trang. Nếu kích thước vùng hiển thị thay đổi trong lúc chọn, bộ chọn tự đóng.

## Kiểm tra khi nâng cấp

- Mở trang có mảng màu đồng nhất. Bấm thẻ **Color Picker**, kiểm tra menu tự đóng và con trỏ là hình ống hút. Di chuột và kiểm tra kính lúp, mã HEX đổi theo vị trí. Bấm vào mảng màu rồi dán để kiểm tra mã HEX.
- Di chuột tới bốn mép và góc màn hình để kiểm tra kính lúp tự lật và dòng hướng dẫn không che vùng cần chọn. Thử trên màn hình có tỉ lệ điểm ảnh lớn hơn 1.
- Thử phím mũi tên, Shift + mũi tên và Enter.
- Thử Esc, chuyển tab và thay đổi kích thước cửa sổ. Clipboard phải giữ nguyên khi hủy. Mở công cụ nhiều lần và kiểm tra số tab và cửa sổ.
- Thử trên trang nội bộ của trình duyệt để kiểm tra thông báo lỗi. Lặp lại với tiếng Việt và tiếng Anh.
