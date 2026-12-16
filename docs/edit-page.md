# Sửa chữ trên trang / Edit Page Text

Mở công cụ từ popup khi đang ở trang HTTP/HTTPS. Bảng nổi xuất hiện ngay trên tab hiện tại. Bấm một tiêu đề hay đoạn văn có đúng một text node trực tiếp, nhập văn bản thử rồi chọn Áp dụng. Hoàn tác lùi một bước, còn Khôi phục tất cả gỡ các bản sửa còn hiệu lực. Bấm Chọn lại để thử trên phần tử khác. Đóng, Esc hoặc rời phiên sẽ khôi phục chữ đã sửa nếu trang vẫn giữ giá trị do công cụ áp dụng.

Edit Page dùng chung bộ chọn và vòng đời overlay của Element Inspector. Chỉ ghi chuỗi vào text node, không phân tích HTML, không gửi form, không gọi mạng hay lưu bản sửa. Không đọc hoặc sửa trường nhập, mật khẩu, form hay vùng contenteditable. Nếu trang thay thế node hoặc tự cập nhật giá trị, công cụ giữ kết quả mới của trang. Phạm vi là DOM khung chính. Chọn trực tiếp phần tử con nếu tiêu đề có markup lồng nhau. Không thêm quyền và không tạo tab.
