# Trích xuất media / Media Extractor

Mở từ popup trên trang HTTP/HTTPS. Dùng bộ lọc loại để xem ảnh, video, âm thanh, iframe hoặc khung YouTube. **Sao chép URL** lấy các URL hiện trong bộ lọc, đã bỏ mục trùng. **Tải JSON** xuất các bản ghi đã lọc gồm loại, thuộc tính nguồn, URL chuẩn hóa, srcset thô và định dạng suy theo đuôi đường dẫn. Quét lại sau khi trang thay đổi.

`media-extractor.js` đọc tối đa 2.000 thẻ img, video, audio, source và iframe của khung chính, thu tối đa 500 bản ghi. Dữ liệu quan sát từ src, currentSrc, srcset và poster. Source được phân loại theo thẻ cha. MP4, WebM và HLS suy từ đuôi URL. Blob được đánh dấu chưa xác định nguồn gốc. Thuộc tính srcset giữ nguyên cú pháp gốc để tránh tách sai URL có dấu phẩy. Bản ghi sống trong bộ nhớ popup, không truy cập nội dung iframe hoặc tải media; tải JSON là thao tác xuất báo cáo. Không thêm quyền.

Smoke test kiểm tra HLS và srcset được đọc, lọc ảnh ẩn video. Clipboard, export, iframe khác origin và media chỉ xuất hiện trong request chưa được kiểm chứng.
