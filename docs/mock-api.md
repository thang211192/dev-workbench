# API giả lập / Mock API

Mở công cụ NET-13 trong popup Dev Workbench. Giao diện dùng ngôn ngữ đã chọn trong catalog.

Trên trang có quyền kiểm thử, nhập URL, phương thức, mã trạng thái, Content-Type, body và độ trễ. Bấm Bắt đầu và xác nhận. Dùng Dừng để khôi phục fetch.

Prototype MV3 chỉ bọc fetch trong MAIN world khung chính và khớp URL đầy đủ cùng phương thức. Tải lại trang cũng xóa mock. XHR, worker, iframe, tải tài nguyên và các tham chiếu fetch đã lưu nằm ngoài phạm vi. Độ trễ tối đa 30 giây. Kiểm thử fixture trước khi cân nhắc phát hành.
