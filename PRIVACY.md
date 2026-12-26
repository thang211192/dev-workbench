# Dev Workbench Privacy Policy / Chính sách quyền riêng tư

## English

**Effective date:** 19 November 2026.

This policy applies to the Dev Workbench extension for Microsoft Edge.

### What the extension accesses

- **CORS:** Reads the current tab's URL to identify its origin. When you enable CORS, Microsoft Edge applies a session rule scoped to the selected tab and origin. The extension does not store a history of visited pages.
- **JSON Viewer:** Reads JSON already displayed in a matching tab and formats it in that tab. You can disable automatic formatting in Settings.
- **Color Picker and Screenshot:** Read the visible pixels of the current tab when you invoke the respective tool. The captured image and screenshot annotations are processed in memory for the active editing session.
- **Link Extractor:** Reads link destinations from the current page or the block you choose. Extracted links and regex filters stay in memory while the tool is open.
- **SEO Meta One Click:** Reads metadata, headings, image attributes, links and script addresses from the current page on demand. The report stays in memory while the popup is open.
- **Recent screenshots:** After you take a screenshot, the editor keeps the original image, a small thumbnail, the page address (without query string or fragment), your crop and your annotations in the extension's local storage on this device, for up to the 10 most recent captures. You can turn this off, delete single captures or clear them all from the "Recent captures" list in the editor. The editor can optionally draw that address into the exported image as a browser frame. Each recent capture also keeps your browser name and version, operating system, language, window size and pixel density, which the editor can copy as technical notes for an issue or draw under the image if you choose. When you turn on "Hide sensitive data", the capture tool scans the visible text of the page in your browser to blur emails, tokens and similar; nothing is sent anywhere. "Device" reloads the current page in a frame of that size inside the same tab.
- **Clipboard and downloads:** The tools write a color code, URL list, or PNG to your clipboard when you use a copy action. The screenshot editor can save a PNG when you choose to download it. The extension does not read your clipboard.

- **Workbench catalog:** Stores favorite and recent tool IDs locally.
- **Element and Font Inspectors:** Read the current top-level document on demand. Element snapshots and page font counts stay in memory. A copy action writes the selected snapshot to the clipboard.
- **Live CSS:** Applies user-entered styles to the current document and saves drafts locally per origin when requested. CSS containing resource URLs can cause normal browser requests.
- **Live JS Editor:** Runs the JavaScript you type once in the current tab's main frame, after you turn on Allow User Scripts for the extension in the browser. The code runs with the page's access and can read or change the page like the page's own scripts. The code, its result and any error stay in the popup and are not saved.
- **Responsive Viewer:** Prefills the current tab URL in the viewer and opens the chosen URL when requested. It reads viewport dimensions and does not save the URL.

- **Pixel Perfect, Overflow Detector and JSON Formatter:** Process the selected local image, current layout, or pasted JSON in browser memory.
- **Cache Cleaner:** Lists and deletes selected Cache Storage names for the origin shown after confirmation. The extension does not retain the cache names.

- **Web Storage Manager:** Shows localStorage and sessionStorage keys and values in the extension popup. Writes and deletes apply to the key you specify.
- **Media, Article and Paragraph Inspectors:** Read the relevant URLs, metadata or article text from the current top-level document on demand. Reports stay in memory unless you copy or download them.
- **Additional page and network tools:** On request, the extension reads page structure, resource timing, accessibility findings, and available ad or analytics signals. Console Monitor keeps recent messages in frame memory until stopped or navigated away. API Tester, Redirect Checker, Broken Link Checker, Sitemap Checker and Article Compare contact the selected URLs or resources they discover, omitting browser credentials. API Tester sends headers and body you explicitly enter. Redirect Checker can request optional access to observe the redirects of its own request. Tracking reports omit identification parameters. A Network Blocker rule lives in the browser session until reset or the tab closes.
- **Data utilities:** Pasted text, tokens and selected files are processed in memory. The extension writes outputs to the clipboard or a download when you choose.

### Where data is stored and shared

The SEO report is generated locally. Opening an external SEO tool sends the page URL to that service. Opening Social Preview automatically requests preview images from their hosts.

Dev Workbench runs locally. It has no developer-operated data collection endpoint, telemetry, advertising, or user account. The extension does not automatically send or sell page content, screenshots, URLs, or copied data. Clipboard items and PNG files are handed to the browser or operating system when requested. If you paste or send them into another app, that app handles the content under its own privacy terms.

The language, JSON Viewer preference and screenshot save format (PNG, JPEG or WebP and its quality) are saved locally in your browser profile. Microsoft Edge holds active CORS rules for the browser session. The extension removes a tab's rule when the tab closes. You can turn off a rule in its tab, change language or JSON settings, or uninstall the extension to remove its locally stored preferences. Files you download or data you copy can be removed separately through your operating system.

For privacy questions, contact the maintainer through the [Dev Workbench GitHub repository](https://github.com/thang211192/dev-workbench).

## Tiếng Việt

**Ngày hiệu lực:** 19 tháng 11 năm 2026.

Chính sách này áp dụng cho tiện ích Dev Workbench trên Microsoft Edge.

### Dữ liệu tiện ích truy cập

- **CORS:** Đọc URL của tab hiện tại để xác định origin. Khi bạn bật CORS, Edge áp dụng quy tắc phiên theo tab và origin đã chọn. Tiện ích không lưu lịch sử các trang đã truy cập.
- **Xem JSON:** Đọc JSON trình duyệt đã hiển thị trong tab phù hợp và định dạng tại chỗ. Có thể tắt định dạng tự động trong Cài đặt.
- **Lấy màu và chụp màn hình:** Đọc các điểm ảnh đang hiển thị trong tab khi bạn mở công cụ tương ứng. Ảnh chụp và chú thích được xử lý trong bộ nhớ của phiên chỉnh sửa.
- **Lấy liên kết:** Đọc địa chỉ liên kết trên trang hoặc trong khối được chọn. Danh sách và biểu thức lọc nằm trong bộ nhớ trong lúc mở công cụ.
- **SEO Meta One Click:** Đọc metadata, đề mục, thuộc tính ảnh, liên kết và địa chỉ script của trang hiện tại khi người dùng chọn công cụ. Báo cáo nằm trong bộ nhớ khi popup đang mở.
- **Ảnh chụp gần đây:** Sau khi chụp, trình chỉnh sửa lưu ảnh gốc, ảnh thu nhỏ, địa chỉ trang (không gồm chuỗi truy vấn hay phần sau #), vùng cắt và chú thích trong bộ nhớ cục bộ của tiện ích trên máy này, tối đa 10 ảnh gần nhất. Bạn có thể tắt việc lưu, xóa từng ảnh hoặc xóa tất cả trong danh sách "Ảnh chụp gần đây" của trình chỉnh sửa. Trình chỉnh sửa cũng có thể vẽ địa chỉ này vào ảnh xuất ra dưới dạng khung trình duyệt nếu bạn chọn. Mỗi ảnh gần đây còn giữ tên và phiên bản trình duyệt, hệ điều hành, ngôn ngữ, kích thước cửa sổ và mật độ điểm ảnh, để trình chỉnh sửa sao chép thành ghi chú kỹ thuật cho issue hoặc vẽ dưới ảnh nếu bạn chọn. Khi bật "Che dữ liệu nhạy cảm", công cụ chụp quét văn bản đang hiển thị của trang ngay trong trình duyệt để làm mờ email, token và các dữ liệu tương tự; không có gì được gửi đi. "Thiết bị" nạp lại trang hiện tại trong một khung có kích thước đó ngay trong cùng tab.
- **Clipboard và tải file:** Khi bạn chọn sao chép, tiện ích ghi mã màu, danh sách URL hoặc PNG vào clipboard. Khi bạn chọn tải ảnh, trình chỉnh sửa lưu file PNG. Tiện ích không đọc clipboard.

- **Danh mục công cụ:** Lưu cục bộ ID công cụ đã ghim và công cụ gần đây.
- **Kiểm tra phần tử và phông chữ:** Đọc tài liệu khung chính khi mở công cụ. Snapshot và thống kê phông nằm trong bộ nhớ. Khi chọn sao chép, công cụ ghi snapshot đã chọn vào clipboard.
- **CSS trực tiếp:** Áp dụng CSS người dùng nhập vào tài liệu hiện tại và lưu bản nháp cục bộ theo origin khi được yêu cầu. CSS chứa URL tài nguyên có thể tạo yêu cầu tải thông thường của trình duyệt.
- **JavaScript trực tiếp:** Chạy một lần đoạn JavaScript bạn nhập trong khung chính của tab hiện tại, sau khi bạn bật Cho phép tập lệnh người dùng cho tiện ích trong trình duyệt. Đoạn mã có quyền như script của trang nên có thể đọc hoặc thay đổi trang. Mã, kết quả và lỗi chỉ nằm trong popup, không được lưu.
- **Xem giao diện responsive:** Điền sẵn URL của tab hiện tại và mở địa chỉ đã chọn khi người dùng yêu cầu. Tiện ích đọc kích thước viewport và không lưu URL.

- **So khớp thiết kế, kiểm tra tràn ngang và định dạng JSON:** Xử lý ảnh được chọn, bố cục hiện tại hoặc JSON nhập trong bộ nhớ trình duyệt.
- **Dọn bộ đệm trang:** Liệt kê và xóa các mục Cache Storage đã chọn của origin hiển thị sau khi xác nhận. Tiện ích không lưu tên cache.

- **Quản lý Web Storage:** Hiển thị khóa và giá trị của localStorage và sessionStorage trong popup tiện ích. Khi bạn ghi hoặc xóa, chỉ khóa đã chỉ định được thay đổi.
- **Trích xuất media, kiểm tra bài viết và đoạn văn:** Đọc URL, metadata hoặc văn bản liên quan của khung chính khi được yêu cầu. Báo cáo nằm trong bộ nhớ, trừ khi bạn sao chép hoặc tải xuống.
- **Công cụ trang và mạng bổ sung:** Khi được yêu cầu, tiện ích đọc cấu trúc trang, thời gian tải, kết quả kiểm tra tiếp cận và tín hiệu quảng cáo hoặc đo lường mà trình duyệt cung cấp. Console Monitor giữ tin nhắn gần đây trong bộ nhớ khung tới khi dừng hoặc điều hướng. Công cụ thử API, kiểm tra chuyển hướng, liên kết hỏng, sitemap và so sánh bài viết gửi yêu cầu đến URL đã chọn hoặc tài nguyên tìm được, bỏ thông tin xác thực của trình duyệt. API Tester gửi header và body bạn nhập. Redirect Checker có thể yêu cầu quyền tùy chọn để quan sát các bước chuyển hướng của yêu cầu do chính công cụ gửi. Báo cáo tracking bỏ tham số nhận dạng. Quy tắc Network Blocker tồn tại trong phiên đến khi đặt lại hoặc đóng tab.
- **Tiện ích dữ liệu:** Văn bản, token và tệp được xử lý trong bộ nhớ. Tiện ích ghi kết quả vào clipboard hoặc tệp tải về khi bạn chọn.

### Lưu trữ và chia sẻ

Báo cáo SEO được tạo cục bộ. Khi mở công cụ SEO bên ngoài, dịch vụ đó nhận URL của trang. Khi mở Xem trước khi chia sẻ, trình duyệt tự tải ảnh xem trước từ máy chủ lưu trữ ảnh.

Dev Workbench hoạt động cục bộ. Tiện ích không dùng máy chủ thu thập dữ liệu của nhà phát triển, đo lường từ xa, quảng cáo hoặc tài khoản người dùng. Tiện ích không tự động gửi hay bán nội dung trang, ảnh chụp, URL hoặc dữ liệu đã sao chép. Trình duyệt hoặc hệ điều hành nhận dữ liệu clipboard hay file PNG khi bạn yêu cầu. Nếu bạn dán hoặc gửi nội dung sang ứng dụng khác, ứng dụng đó xử lý nội dung theo chính sách riêng.

Ngôn ngữ, lựa chọn Xem JSON và định dạng lưu ảnh chụp (PNG, JPEG hoặc WebP kèm chất lượng) được lưu cục bộ trong hồ sơ trình duyệt. Edge giữ quy tắc CORS trong phiên trình duyệt. Tiện ích xóa quy tắc của tab khi đóng tab. Bạn có thể tắt CORS, đổi ngôn ngữ hoặc cài đặt JSON, hoặc gỡ tiện ích để xóa các tùy chọn đã lưu. File tải về và dữ liệu đã sao chép có thể được xóa riêng qua hệ điều hành.

Nếu có câu hỏi về quyền riêng tư, hãy liên hệ người bảo trì qua [repo Dev Workbench trên GitHub](https://github.com/thang211192/dev-workbench).
