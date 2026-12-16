# Kiểm tra tràn ngang / Overflow Detector

Mở thẻ trên trang HTTP/HTTPS. Kết quả chia theo phần tử nghi ngờ vượt chiều rộng khung chính và phần tử nằm trong vùng cuộn hoặc cắt ngang riêng. Bấm selector để cuộn tới phần tử và tô vùng viền. **Quét lại** tạo snapshot mới sau khi DOM thay đổi. Esc hoặc **Đóng** dọn lớp phủ.

`overflow-detector.js` duyệt DOM bằng TreeWalker theo batch 250, tối đa 5.000 phần tử, và bỏ qua các nhánh có marker overlay dùng chung hoặc ID Dev Workbench. Giới hạn hiển thị 50 kết quả đầu mỗi nhóm, kèm tổng số trong mẫu. Công cụ so sánh bounding box sau transform với chiều rộng khung chính và kiểm tra ancestor có overflow-x auto/scroll/hidden/clip. Vùng cuộn riêng nằm trong chiều rộng hữu dụng được tách khỏi nhóm nghi ngờ. Đây là heuristic tại thời điểm quét. Iframe, Shadow DOM trang và pseudo-element nằm ngoài phạm vi. Layout RTL, nhiều vùng cuộn lồng nhau và overflow do transform phức tạp cần kiểm tra thêm.

Highlight cập nhật khi scroll hoặc resize. Dừng phiên khi pagehide, gỡ host, Esc hoặc bấm Đóng sẽ hủy observer và animation frame. Công cụ không lưu DOM hay xin quyền mới.

Bài test browser phân loại một khối rộng 200vw và một track rộng đặt trong khung cuộn, rồi xác nhận Esc ở VI/EN.
