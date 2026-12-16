# Định dạng và xem JSON / JSON Formatter and Viewer

Chọn **Định dạng và xem JSON** trong menu tiện ích để mở hộp thoại ngay trên trang web đang xem. Bấm **Đóng** hoặc nhấn Esc để quay lại trang. Dán JSON, chọn thụt 2 hoặc 4 dấu cách rồi chọn **Định dạng**, **Thu gọn** hoặc **Kiểm tra hợp lệ**. Dùng **Ví dụ** để nạp dữ liệu mẫu và **Xóa** để bỏ đầu vào, đầu ra và cây. Đầu ra có thao tác sao chép và tải file. Có thể mở/thu gọn các nhánh cây, tìm theo đường dẫn khóa hoặc token giá trị và sao chép đường dẫn JSON Pointer hoặc giá trị gốc.

`json-formatter.html` và `json-formatter.js` chạy trong iframe của tiện ích bên trong hộp thoại, dùng ngôn ngữ VI/EN đã chọn trong menu. Nếu trình duyệt hoặc trang web chặn hộp thoại, menu hiển thị thông báo lỗi. `json-engine.js` cung cấp tokenization dùng chung với `json-viewer.js`. JSON.parse dùng để xác thực, sau đó formatter làm việc trên token gốc để giữ khóa trùng, chữ số dài và cách viết chuỗi. Đường dẫn dùng quy tắc escape JSON Pointer cho dấu ~ và /. Hai khóa trùng xuất hiện thành hai mục có cùng đường dẫn. Nhánh container hiển thị tóm tắt và mở con theo yêu cầu.

Đầu vào giới hạn 262.144 ký tự. Cây đánh chỉ mục tối đa 2.500 giá trị, tìm kiếm trả tối đa 300 mục. Đầu ra định dạng không bị giới hạn bởi số mục cây. Thụt dòng chặn ở độ sâu 40 để hạn chế đầu ra phình lớn. Dữ liệu nằm trong bộ nhớ của hộp thoại đến khi đóng hoặc điều hướng sang trang khác. Chỉ khi người dùng yêu cầu, dữ liệu mới được sao chép vào clipboard hoặc tải xuống.

Kiểm thử unit bao phủ format/minify, dữ liệu lỗi, khóa trùng, số lớn và JSON Pointer. Browser smoke bao phủ UI VI/EN, mở hộp thoại trên cùng tab, đóng bằng nút hoặc Esc, format 4 dấu cách, minify, tìm giá trị, lỗi parse và viewer tự động của trang JSON fixture.

Tiêu đề và vùng biên tập dùng chung khung bo góc với Responsive Viewer. Hai cột chuyển thành một cột ở cửa sổ hẹp và vẫn căn theo tiêu đề.
