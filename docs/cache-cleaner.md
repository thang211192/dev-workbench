# Dọn bộ đệm trang / Cache Cleaner

Mở công cụ trong popup trên HTTPS hoặc localhost. Xem origin ngay trên bảng, chọn tên cache cần xóa, bấm **Xem lại trước khi xóa**, đối chiếu danh sách rồi bấm **Xác nhận xóa**. Mặc định không chọn mục nào. Nút **Hủy** đóng bước xác nhận, còn **Tải lại danh sách** đọc lại origin và dữ liệu hiện tại.

`cache-cleaner.js` dùng `chrome.scripting.executeScript` trong khung chính. Lượt đọc nhận tên từ `CacheStorage.keys()` và ghi ID tài liệu trong bộ nhớ popup. Lượt xóa khóa theo ID tài liệu và origin đã xác nhận, chỉ gọi `caches.delete` cho tên đã chọn, rồi đọc lại danh sách. Các cache của service worker có thể được website tạo lại. Tên được đưa vào UI dưới dạng văn bản. Không lưu tên hoặc nội dung cache vào storage của tiện ích.

Phạm vi đợt này là Web Cache Storage của origin, có thể dùng quyền hiện có. HTTP browser cache, cookies, localStorage, IndexedDB và xóa toàn hồ sơ nằm ngoài phạm vi. HTTP cache theo origin có API `browsingData` nhưng cần quyền riêng. [Chrome browsingData](https://developer.chrome.com/docs/extensions/reference/api/browsingData) · [CacheStorage](https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage)

Bài test chuẩn bị hai cache trong localhost qua profile tạm, xác nhận Hủy giữ cả hai cache và thao tác xóa chỉ bỏ mục đã chọn. Cần kiểm tra thêm trường hợp điều hướng trong lúc xác nhận và HTTPS thực tế.
