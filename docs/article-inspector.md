# Kiểm tra bài viết / Article Inspector

Mở công cụ để đọc metadata trang hiện tại. Nhập CSS selector để chọn một vùng nội dung cụ thể khi có nhiều vùng. Báo cáo ghi rõ nguồn dữ liệu như JSON-LD, thẻ meta hoặc DOM. Có thể chỉnh từng trường, gồm PublisherId, rồi tải JSON; trường được chỉnh có bằng chứng nhập thủ công.

`article-inspector.js` đọc tối đa 30 block JSON-LD và giới hạn duyệt ứng viên. Các field ưu tiên Article/NewsArticle, rồi Open Graph và DOM khi có nguồn. Content lấy từ articleBody hoặc vùng article duy nhất/vùng chọn thủ công. Bằng chứng DOM có selector, JSON-LD có đường dẫn thuộc tính. Thumbnail chọn từ image, OG hoặc ảnh vùng nội dung. Chuyên mục và tag đọc từ metadata; canonical lấy từ thẻ link. PublisherId mặc định chưa xác định vì chưa có profile URL đáng tin cậy. Dữ liệu và các chỉnh sửa nằm trong bộ nhớ popup, do `workbench-report.js` điều phối quét và export. Không thêm quyền.

Giới hạn hiện tại gồm một ứng viên Article/NewsArticle ưu tiên, thiếu UI so sánh nguồn mâu thuẫn và không lưu profile domain. Smoke test kiểm tra headline JSON-LD được chọn và chỉnh thủ công tạo bằng chứng mới ở VI/EN.
