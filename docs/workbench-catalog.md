# Danh mục Dev Workbench

`workbench-catalog.js` ánh xạ ID đặc tả tới thẻ trong popup. Các điểm vào công cụ cũ tiếp tục sử dụng handler sẵn có. Tìm kiếm đối chiếu ID, tên, nhóm và mô tả VI/EN sau khi bỏ dấu, chuyển đ thành d và không phân biệt hoa thường. Mỗi thẻ có nút ghim và nhóm. Bộ lọc hiển thị tất cả, công cụ đã ghim hoặc tối đa năm mục gần đây theo thứ tự truy cập.

Dữ liệu danh mục nằm trong `chrome.storage.local` tại khóa `workbenchCatalog`, schema 1, gồm hai danh sách ID. Khi đọc, danh mục lọc ID đã bỏ và mục trùng. Cài đặt cũ được đọc trực tiếp từ các khóa hiện có. Locale dùng bộ chọn ở popup rồi truyền vào công cụ khi mở. Danh mục chỉ lưu ID công cụ. Công cụ mới dùng `workbench-tab.js` để kiểm tra tab HTTP/HTTPS và xử lý lỗi chèn script. Hai module mới chạy trong tab nên phiên có thể tiếp tục sau khi popup đóng.

Kiểm thử unit bao phủ tìm không dấu và đọc schema. Kiểm thử browser bao phủ tìm tiếng Việt không dấu, ghim, lọc, tải lại và đổi ngôn ngữ.

Trong chế độ Tất cả, công cụ đã ghim chuyển lên khối Công cụ yêu thích theo thứ tự ghim. Các công cụ còn lại nằm trong nhóm mở/thu gọn. Tìm kiếm tự mở nhóm khớp và khôi phục trạng thái mở trước đó khi xóa truy vấn.

34 công cụ bổ sung ở [mục 14](Dev_Workbench_Specification.md#14-danh-sách-app-chưa-triển-khai-và-quyết-định-làm-tiếp) đăng ký qua `workbench-extra-catalog.js` và mở hộp thoại trong popup. Các công cụ cho tab dùng ngôn ngữ đang chọn lúc mở. Chức năng Bắt đầu/Đọc kết quả/Dừng cho phép đọc lại phiên còn hoạt động sau khi popup đóng.
