# Kiểm tra chuyển hướng / Redirect Checker

Mở công cụ NET-11 trong popup Dev Workbench. Giao diện dùng ngôn ngữ đã chọn trong catalog.

Nhập URL và bấm Chạy. Cấp quyền tùy chọn để xem từng hop HTTP quan sát được. Nếu từ chối quyền, xem URL và mã trạng thái cuối.

Quyền webRequest chỉ được yêu cầu khi chạy. Listener lọc về yêu cầu của extension và gỡ sau khi kết thúc. Fetch thực hiện GET, bỏ credential và theo redirect HTTP; điều hướng bằng JavaScript và meta refresh nằm ngoài phép đo.
