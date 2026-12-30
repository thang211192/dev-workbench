# Theo dõi Console & API / Console & API Monitor

Trong popup Dev Workbench, bấm **Theo dõi Console & API** trên tab HTTP hoặc HTTPS. Bảng tự mở ở góc dưới bên phải, dùng tông sáng tím nhạt của Dev Workbench và ngôn ngữ đã chọn trong popup.

Bảng cập nhật log trực tiếp, hiển thị giờ, mức log và vị trí nguồn khi trình duyệt cung cấp. Lỗi có màu đỏ, cảnh báo màu vàng, thông tin màu xanh, debug màu tím và log thường có màu trung tính. Dùng bộ lọc mức log, **Xóa log** hoặc **Thu gọn** khi cần. Thu gọn vẫn tiếp tục ghi log.

Bảng lấy sự kiện Console, lỗi JavaScript và chẩn đoán trình duyệt như lỗi tải tài nguyên từ Chrome DevTools Protocol. Các iframe và dedicated worker được đọc khi trình duyệt cung cấp phiên tương ứng. Lịch sử Console ban đầu là phần trình duyệt còn giữ. Giá trị object hiển thị dưới dạng bản xem trước.

Thẻ **Fetch/XHR** ghi yêu cầu phát sinh từ trang và tài liệu cùng origin sau khi bắt đầu theo dõi, kể cả lúc chúng gọi API ở tên miền khác. Mỗi dòng có URL đầy đủ, phương thức, loại yêu cầu, mã HTTP hoặc lỗi, thời gian và biểu tượng **Sao chép URL**. **Chỉ tên miền hiện tại** khớp chính xác hostname của trang, ví dụ `nguoiquansat.vn`. Ô **Lọc theo URL** tìm một phần của URL và có thể dùng cùng bộ lọc tên miền. Bảng ghi tối đa 500 dòng Console và 500 yêu cầu Fetch/XHR trong bộ nhớ.

Bấm URL trong danh sách để mở **Phản hồi** ngay dưới yêu cầu, hoặc bấm lại để thu gọn. Phản hồi cùng origin được đọc từ dữ liệu trình duyệt còn giữ, không gửi lại yêu cầu. JSON đầy đủ và hợp lệ dùng cùng cây với [JSON Viewer](json-viewer.md). Cây tô màu theo cú pháp, mở sẵn cấp gốc và thu gọn các object, mảng lồng bên trong. Chuỗi dài hơn 120 ký tự có nút **Xem đầy đủ**. Nội dung văn bản, kể cả HTML và JSON bị cắt, được hiển thị dưới dạng mã nguồn. Bản xem trước giới hạn 100.000 ký tự đầu của phản hồi. Công cụ báo khi yêu cầu đang chờ, phản hồi trống, ở origin khác, là dữ liệu nhị phân hoặc không còn trong bộ đệm trình duyệt.

Khi tải lại trang hoặc chuyển sang trang cùng origin trong cùng tab, bảng tự hiện lại sau khi trang tải xong. Phiên theo dõi tiếp tục ghi log trong lúc tải và giữ lịch sử, bộ lọc và trạng thái thu gọn. Mỗi tab có phiên riêng.

Khi mở phiên mới, công cụ dùng thẻ **Console** hoặc **Fetch/XHR** và trạng thái ô **Chỉ tên miền hiện tại** bạn đã chọn gần nhất. Lần đầu mở mặc định là **Console** và bộ lọc tên miền được bật.

Khi theo dõi, trình duyệt hiện thanh báo gỡ lỗi. Bấm **Cancel** trên thanh này sẽ dừng theo dõi và tự đóng bảng Console & API. Đóng bảng, đóng tab hoặc chuyển sang origin khác cũng kết thúc lượt theo dõi và xóa lịch sử của phiên.

Khi bấm **Đóng** (**Close**), bảng biến mất ngay và công cụ ngắt debugger ngay khi kết nối được thiết lập, kể cả khi quá trình khởi tạo vẫn đang chạy. Chromium tự ẩn thanh **Cancel** khoảng 5 giây sau khi phiên debugger cuối cùng kết thúc. Thanh có thể tiếp tục hiện nếu công cụ vẫn đang theo dõi ở tab khác.
