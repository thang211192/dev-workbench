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

### Where data is stored and shared

The SEO report is generated locally. Opening an external SEO tool sends the page URL to that service. Opening a social image preview requests the image from its host.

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

### Lưu trữ và chia sẻ

Báo cáo SEO được tạo cục bộ. Khi mở công cụ SEO bên ngoài, dịch vụ đó nhận URL của trang. Khi xem trước ảnh chia sẻ, trình duyệt tải ảnh từ máy chủ lưu trữ ảnh.

Dev Workbench hoạt động cục bộ. Tiện ích không dùng máy chủ thu thập dữ liệu của nhà phát triển, đo lường từ xa, quảng cáo hoặc tài khoản người dùng. Tiện ích không tự động gửi hay bán nội dung trang, ảnh chụp, URL hoặc dữ liệu đã sao chép. Trình duyệt hoặc hệ điều hành nhận dữ liệu clipboard hay file PNG khi bạn yêu cầu. Nếu bạn dán hoặc gửi nội dung sang ứng dụng khác, ứng dụng đó xử lý nội dung theo chính sách riêng.

Ngôn ngữ, lựa chọn Xem JSON và định dạng lưu ảnh chụp (PNG, JPEG hoặc WebP kèm chất lượng) được lưu cục bộ trong hồ sơ trình duyệt. Edge giữ quy tắc CORS trong phiên trình duyệt. Tiện ích xóa quy tắc của tab khi đóng tab. Bạn có thể tắt CORS, đổi ngôn ngữ hoặc cài đặt JSON, hoặc gỡ tiện ích để xóa các tùy chọn đã lưu. File tải về và dữ liệu đã sao chép có thể được xóa riêng qua hệ điều hành.

Nếu có câu hỏi về quyền riêng tư, hãy liên hệ người bảo trì qua [repo Dev Workbench trên GitHub](https://github.com/thang211192/dev-workbench).
