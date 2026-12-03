# Lấy liên kết

## Điểm vào và các file

- [popup.html](../popup.html) và [popup.js](../popup.js) mở công cụ từ thẻ **Lấy liên kết**. Popup chèn `openLinkExtractor()` vào tab HTTP/HTTPS đang mở qua `chrome.scripting.executeScript()` và truyền ngôn ngữ đang chọn.
- [link-extractor.js](../link-extractor.js) chứa giao diện hồng–tím trong Shadow DOM, logic chọn khối, thu thập URL theo loại, chuẩn hóa URL, lọc và sao chép. Chuỗi tiếng Việt và tiếng Anh được khai báo ngay trong hàm chèn.

## Chọn phạm vi

1. Khi mở, **Lấy toàn bộ trang** mặc định được chọn. Bỏ tích để chỉ xem các liên kết trong khối đã chọn.
2. **Chọn khối** tạm đóng hộp thoại và mở lớp chọn trên trang. Khi rê chuột, công cụ đánh dấu phần tử dưới con trỏ. Khi bấm, công cụ giữ phần tử đó và mở lại hộp thoại. **Chọn khối cha** mở rộng phạm vi lên một cấp. Esc hủy chọn và giữ phạm vi trước đó.
3. Khi thay đổi phạm vi, công cụ duyệt lại mọi phần tử trong DOM của tài liệu (kể cả `<head>`) hoặc khối đã chọn, bao gồm chính phần tử được chọn.

## Nguồn liên kết và loại

Mỗi URL được gắn một hoặc nhiều loại theo nơi nó xuất hiện:

| Loại | Nguồn |
| --- | --- |
| Liên kết | `a[href]`, `area[href]`, `<a>` trong SVG (`href`, `xlink:href`) |
| Hình ảnh | `img[src/srcset]`, `source` trong `picture`, `video[poster]`, `input[type=image]`, SVG `image`, thuộc tính `background`, `url()` trong thuộc tính `style`, `link[imagesrcset]`, `meta` dạng ảnh (`og:image`, `twitter:image`…), lazy-load `data-src`/`data-srcset`/`data-original`/`data-lazy-src`… trên `img`/`source` |
| Âm thanh/Video | `video`, `audio`, `track`, `source` trong `video`/`audio` |
| Khung nhúng | `iframe`, `frame`, `embed[src]`, `object[data]` |
| CSS/JS/Tài nguyên | `link[href]` (stylesheet, icon, preload…), `script[src]`, SVG `use`, `url()` trong thẻ `<style>` |
| Biểu mẫu | `form[action]`, `formaction` của `button`/`input` |
| Khác | `cite` của `blockquote`/`q`/`del`/`ins`, `meta` dạng URL (`og:url`, `og:video`…), `meta http-equiv=refresh`, thuộc tính lazy-load `data-*` trên phần tử khác |

- Hàng chip **Loại liên kết** hiển thị số URL duy nhất của từng loại trong phạm vi hiện tại. Mặc định chọn tất cả; bỏ tích để ẩn loại đó. Một URL hiển thị nếu thuộc ít nhất một loại đang được chọn. Loại không có URL nào bị vô hiệu hóa. Nút **Chọn tất cả** và **Bỏ chọn tất cả** ở cuối hàng chip tích hoặc bỏ tích mọi loại cùng lúc.
- Bỏ qua giá trị rỗng, URL `javascript:`, `data:`, `about:` và giá trị chỉ là `#fragment` ở các nguồn không phải thẻ liên kết.

## Chuẩn hóa, lọc và sao chép

- Mọi giá trị được chuyển thành URL tuyệt đối theo `baseURI` của phần tử; `srcset` được tách thành từng URL. Một `Map` lọc trùng theo chuỗi URL tuyệt đối, gộp loại và giữ thứ tự xuất hiện đầu tiên trong DOM. Các query và fragment khác nhau vẫn tạo thành URL riêng.
- Bộ lọc regex áp dụng sau bộ lọc loại.
- Ô lọc nhận mẫu biểu thức chính quy JavaScript trực tiếp, chẳng hạn `example\.com|/docs/`. Khi gõ, bộ lọc kiểm tra từng URL đã chuẩn hóa. Mẫu rỗng hiển thị tất cả, mẫu lỗi có thông báo và khóa nút sao chép.
- Ô lọc là combobox gợi ý. Khi focus hoặc bấm vào ô, danh sách gợi ý mở ra với hai nhóm: **Regex gần đây** từ lịch sử và **Mẫu gợi ý** dựng sẵn (cùng trang web theo hostname hiện tại, chỉ HTTPS, tài liệu, hình ảnh). Khi gõ, cả hai nhóm chỉ giữ mẫu chứa chuỗi đang nhập (không phân biệt hoa thường). Mẫu dựng sẵn đã có trong lịch sử không bị lặp lại.
- Mũi tên lên/xuống chọn gợi ý, Enter áp dụng gợi ý đang chọn, Delete xóa mục lịch sử đang chọn, Esc chỉ đóng danh sách gợi ý mà không đóng hộp thoại. Bấm chuột vào gợi ý để áp dụng, bấm × để xóa một mục, **Xóa lịch sử** xóa toàn bộ.
- Lịch sử được lưu trong `chrome.storage.local` với khóa `linkExtractorRegexHistory`, dùng chung cho mọi trang, tối đa 20 mẫu, mới nhất ở đầu và không trùng lặp. Mẫu được lưu khi nhấn Enter, rời ô nhập, chọn gợi ý hoặc bấm sao chép, chỉ khi mẫu khác rỗng và hợp lệ.
- Khi mở công cụ, ô lọc tự điền regex được lưu gần nhất (mục đầu tiên trong lịch sử) và lọc ngay. Nút × ở bên phải ô nhập (chỉ hiện khi ô có nội dung) xóa nội dung, hiển thị lại toàn bộ URL, đưa focus về ô và mở gợi ý. Thao tác này không xóa lịch sử.
- **Sao chép tất cả URL** lấy toàn bộ kết quả đang hiển thị, mỗi URL một dòng. Công cụ thử Clipboard API, sau đó thử sao chép văn bản đã chọn. Nếu cả hai cách đều lỗi, danh sách được bôi chọn để sao chép thủ công.
- Công cụ đọc DOM của khung chính. Liên kết trong iframe hoặc shadow root riêng của trang nằm ngoài phạm vi.

## Kiểm tra khi nâng cấp

- Thử URL tương đối và tuyệt đối trỏ cùng địa chỉ, rồi kiểm tra link có query hoặc fragment khác.
- Thử trang có `img` với `srcset` và lazy-load, `video`/`audio`/`source`, `iframe`, `link`/`script`, `form`, `style` có `url()` và `meta og:image`. Kiểm tra số đếm từng loại và bật/tắt chip loại.
- Thử chọn một khối, mở rộng lên khối cha, hủy chọn bằng Esc, rồi tích lấy toàn trang.
- Thử regex hợp lệ, regex sai và mẫu không khớp. Kiểm tra clipboard chứa đúng danh sách sau lọc.
- Lưu vài regex, đóng rồi mở lại công cụ trên trang khác và kiểm tra lịch sử còn. Thử lọc gợi ý khi gõ, chọn bằng phím và chuột, xóa từng mục bằng × và Delete, xóa toàn bộ, và Esc khi danh sách đang mở. Mở lại công cụ để kiểm tra regex gần nhất được tự điền, rồi bấm × trong ô để xóa nội dung.
- Chạy lại luồng bằng cả tiếng Việt và tiếng Anh.
