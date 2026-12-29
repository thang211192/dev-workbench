# Nén CSS / JavaScript · CSS / JavaScript Minifier

Trong popup Dev Workbench, tìm **Nén CSS / JavaScript** trong nhóm **Tiện ích dữ liệu**. Chọn CSS hoặc JavaScript, dán mã nguồn, bấm **Nén mã**, rồi bấm **Sao chép** để lấy toàn bộ kết quả.

Bạn cũng có thể dán một URL HTTP(S) trực tiếp vào cùng ô. Popup tự tải và nén ngay khi dán URL. Nếu nhập URL bằng bàn phím, bấm **Nén mã**. Công cụ nhận diện CSS hoặc JavaScript từ Content-Type hoặc đuôi tệp của URL cuối. Khi thiếu cả hai, công cụ dùng loại mã đang chọn. Yêu cầu tải đi theo chuyển hướng, bỏ cookie, giới hạn 6 MB và chờ tối đa 8 giây.

Mã được nén cục bộ. CSS dùng CSS Tree và JavaScript dùng Terser. Trình nén bỏ khoảng trắng thừa và giữ các khoảng trắng có ý nghĩa cú pháp hoặc thuộc nội dung chuỗi. JavaScript giữ tên biến và hàm. Những trường hợp cần xuống dòng, như tagged template literal nhiều dòng và dòng shebang, có thông báo trong popup.

Kiểm tra ở cả tiếng Việt và tiếng Anh với CSS có selector hậu duệ, `calc()` và chuỗi chứa khoảng trắng, cùng JavaScript có comment, regex và câu lệnh dựa vào dấu chấm phẩy tự động. Thử cả đầu vào trống, cú pháp lỗi và thao tác sao chép.

Kiểm tra URL CSS và JS có query string, endpoint có Content-Type phù hợp, link chuyển hướng, link trả về HTML và link trả HTTP 404.
