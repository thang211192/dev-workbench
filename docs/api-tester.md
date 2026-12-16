# Thử API / API Tester

Mở công cụ NET-02 trong popup Dev Workbench. Giao diện dùng ngôn ngữ đã chọn trong catalog.

Chọn phương thức, URL, query, header và body. Đặt timeout từ 1 đến 60.000 ms. Yêu cầu có thể thay đổi dữ liệu cần xác nhận. Hủy dừng thao tác chờ tại máy khách.

Dùng fetch của extension với quyền HTTP(S), credentials omit và chặn redirect. Chỉ gửi các header nhập tay được trình duyệt hỗ trợ. Đọc tối đa 512 KiB, báo status, thời gian và kiểu đầu ra. Hủy không đảo ngược yêu cầu đã gửi.
