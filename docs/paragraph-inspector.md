# Kiểm tra đoạn văn / Paragraph Inspector

Mở công cụ trên bài có đúng một thẻ article hoặc nhập CSS selector khớp đúng một container. **DOM P** đánh số mọi thẻ p theo thứ tự DOM. **Text P** chỉ đếm p có văn bản và bỏ p nằm trong figcaption hoặc nhánh mang dấu hiệu quảng cáo. Kết quả chứa selector tính tương đối từ vùng bài, snippet và vị trí dấu hiệu quảng cáo theo số đoạn đứng trước. Chọn chế độ mới để quét lại và tải báo cáo JSON khi cần.

`paragraph-inspector.js` duyệt tối đa 10.000 phần tử khung chính. UI hiển thị tối đa 500 đoạn và 100 dấu hiệu, tổng đếm thuộc mẫu. Dấu hiệu từ data-ad-slot, data-ad-unit và ins.adsbygoogle; chỉ xác nhận marker trong DOM. Báo cáo JSON còn có cờ caption, inAd, hasMedia. `workbench-report.js` quản lý lifecycle đọc và download theo popup. Dữ liệu ở bộ nhớ, không sửa DOM và không thêm quyền.

Smoke test có đoạn rỗng, caption và marker đặt xen kẽ. Hai chế độ cho số đoạn đứng trước marker lần lượt là 3 và 1. Chưa chạy fixture ad sau p7, selector DOM động và các cấu trúc quảng cáo riêng của website.
