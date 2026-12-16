# So khớp thiết kế / Pixel Perfect

Mở thẻ So khớp thiết kế trên một trang HTTP/HTTPS. Chọn ảnh PNG, JPEG hoặc WebP từ máy, đặt độ mờ 0–100%, tọa độ X/Y theo CSS px và tỉ lệ 1–800%. Tọa độ tính từ góc trên bên trái viewport. Khóa kéo mặc định để chuột có thể tương tác với trang. Bỏ khóa để kéo ảnh hoặc dùng trường tọa độ để đặt vị trí bằng bàn phím. **Đặt lại** gỡ ảnh và trả các thông số về mặc định. **Đóng** hoặc Esc kết thúc.

`popup.js` chèn `startPixelPerfect` từ `pixel-perfect.js` vào khung chính. `createImageBitmap` giải mã tệp cục bộ có giới hạn 20 MiB. Canvas nhận ảnh có tối đa 32 triệu pixel sau giải mã. Ảnh, canvas và điều khiển chỉ tồn tại trong phiên tài liệu. Khi chọn ảnh khác, đặt lại hoặc đóng trong lúc giải mã, mã số phiên ngăn kết quả cũ xuất hiện. ImageBitmap được đóng sau khi xử lý. Khi đóng phiên, canvas được giải phóng cùng listener và observer. Không có quyền mới.

Bài test tự động dùng PNG được tạo bằng canvas của fixture, xác nhận import, đặt X, reset và Esc bằng VI/EN. JPEG, WebP, drag thực tế, DPR và tệp lỗi/lớn còn cần kiểm tra.
