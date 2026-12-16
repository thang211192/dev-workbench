# Kiểm tra liên kết hỏng / Broken Link Checker

Mở công cụ SEO-06 trong popup Dev Workbench. Giao diện dùng ngôn ngữ đã chọn trong catalog.

Quét để kiểm tra tối đa 50 URL HTTP(S) duy nhất trong tab. Có thể hủy trong khi đang chạy.

Gửi HEAD, dùng GET khi nhận 405/501. Tối đa 4 yêu cầu song song, 8 giây mỗi yêu cầu, bỏ credential. 404/410 là hỏng, phản hồi bị chặn hoặc lỗi kết nối là chưa xác minh.
