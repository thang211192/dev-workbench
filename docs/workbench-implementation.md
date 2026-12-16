# Dev Workbench · Audit và checklist triển khai

## Công cụ bổ sung theo mục 14

Catalog có thêm 34 mục dùng cùng một popup Việt–Anh với tìm kiếm, yêu thích và lịch sử công cụ. [Danh sách theo ID và tài liệu riêng](Dev_Workbench_Specification.md#14-danh-sách-app-chưa-triển-khai-và-quyết-định-làm-tiếp).

- API Tester, Broken Link Checker, Sitemap Checker và Article Compare gọi HTTP(S) từ popup bằng quyền host đã có. Redirect Checker yêu cầu quyền tùy chọn `webRequest` để ghi từng hop của chính lượt kiểm tra. [Cross-origin requests](https://developer.chrome.com/docs/extensions/develop/concepts/network-requests) · [webRequest](https://developer.chrome.com/docs/extensions/reference/api/webRequest)
- Network Blocker dùng DNR session rules. Console Monitor và Mock API hoạt động trong MAIN world của các frame đã chèn. Mock API là prototype chỉ cho fetch và còn cần kiểm tra thực tế trước khi phát hành. [declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) · [scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting)
- Tiện ích dữ liệu xử lý cục bộ, gồm worker có timeout cho Regex Tester. Thư viện parser, QR, diff và axe-core được đóng gói cùng tiện ích. [Phiên bản và giấy phép](../vendor/README.md)

`tests/workbench-extra-browser.mjs` kiểm tra từng công cụ dưới cả hai ngôn ngữ trên Edge với fixture HTTP cục bộ. Các kiểm tra bao gồm bật/tắt chặn mạng và mock fetch, cảnh báo trong iframe, chuyển hướng có và không có quyền quan sát, sitemap lồng nhau, che tham số nhận dạng GA4 và ghi sự kiện GPT giả lập. Ads Inspector và Performance Monitor còn cần kiểm thử với SDK và dữ liệu thực tế trước khi đánh giá kết quả trên website.

## Baseline

Manifest V3 phiên bản 1.3.2. JavaScript ES modules trong popup, trình chỉnh sửa ảnh và service worker. Các content script chạy trực tiếp theo manifest hoặc được chèn theo yêu cầu. Giao diện HTML/CSS, token tím/hồng trong `popup.css`. Không có package.json, pipeline bundler, TypeScript hoặc test suite ở baseline. Lệnh chuẩn đóng gói là `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/package-edge.ps1`. Node 26.13.1 chạy `node --check` qua các tệp JS gốc, exit 0. Đóng gói baseline exit 0, tạo `dist/edge/dev-workbench-edge-1.3.2.zip`.

| Quyền / cấu hình hiện có | Phạm vi sử dụng |
|---|---|
| `activeTab`, `scripting` | Đọc DOM theo yêu cầu, chèn overlay, chụp tab và thao tác shortcut. Công cụ mới dùng các quyền này khi chèn vào tab đã chọn. |
| `declarativeNetRequestWithHostAccess`, HTTP/HTTPS host permissions | Quy tắc response header theo tab, phụ thuộc quyền host. Quyền host hiện tại rộng, đã có trước audit. |
| HTTP/HTTPS content script, ba cấu hình theo website | JSON tự động trên web. YouTube gồm bridge MAIN world. Reels và TikTok đăng ký theo host cụ thể. |
| `clipboardWrite` | Tác vụ sao chép của công cụ. |
| `storage`, `unlimitedStorage` | Cài đặt, lịch sử, dữ liệu ảnh local. |
| `web_accessible_resources`, `commands` | Trang chỉnh sửa ảnh được nhúng từ HTTP/HTTPS và phím tắt chụp vùng. |

`background.js` quản lý chụp qua message/shortcut và dọn quy tắc CORS khi đóng tab. `popup.js` và các content script quản lý các phiên còn lại theo cơ chế của từng công cụ. API chèn script hỗ trợ khung chính mặc định và quyền tạm thời khi người dùng mở action. [Chrome scripting](https://developer.chrome.com/docs/extensions/reference/api/scripting) · [Chrome activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) · [Edge API support](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support)

## Mapping yêu cầu → module → trạng thái

`existing` xác nhận qua mã nguồn. `partial` là có một phần triển khai hoặc còn thiếu bằng chứng nghiệm thu. `planned` là chưa triển khai. `blocked` là có điều kiện chặn cụ thể.

| Yêu cầu | File/module | Trạng thái và phần chưa xác minh |
|---|---|---|
| NET-01 CORS | `popup.js`, `background.js`, manifest | existing. Có toggle, session rule và cleanup khi đóng tab. Quy tắc có thể hoạt động lại khi quay về origin cũ. Smoke kiểm tra màn hình và origin. Kiểm tra toggle và phạm vi hai tab còn cần chạy tương tác thực. |
| CSS-08 Color Picker | `popup.js`, `color-picker.js` | partial theo spec. Lấy pixel ảnh viewport, kính lúp, sao chép HEX, Esc và bàn phím. RGB/HSL và lịch sử chưa có. |
| UI-03 Screenshot | `screenshot-overlay.js`, `screenshot.js`, worker | existing. Chụp vùng, viewport, toàn trang, editor, lưu và clipboard. Smoke kiểm tra mở và đóng overlay. Hồi quy full page, sticky, lazy load và lỗi giữa phiên chưa có bằng chứng trong đợt này. |
| NEWS-08 Link Extractor | `link-extractor.js` | existing. Scope trang/khối, chuẩn hóa, lọc, dedup, clipboard. Smoke kiểm tra mở và đóng. Chưa chạy ma trận bộ lọc và clipboard trên trình duyệt. |
| SEO-01 SEO Meta One Click | `seo-meta.js`, `seo-meta.css` | partial theo spec. Có metadata, canonical, robots, OG và Twitter Cards. Smoke xác nhận báo cáo trang fixture. Copy/export báo cáo tổng hợp và hồi quy dữ liệu lỗi còn mở. |
| Tự động hóa sẵn có | `youtube-volume*.js`, `facebook-reels.js`, `tiktok-auto-scroll.js` | existing qua mã nguồn và tài liệu module. Kiểm thử tương tác trên các website tương ứng còn mở. |
| Catalog, i18n, favorites, recent | `workbench-catalog.js`, `popup.*` | partial. Search VI/EN, ghim, gần đây, nhóm, mô tả và phiên bản. Theme, import/export và reset cài đặt chưa triển khai. |
| Core quyền, cleanup, messaging | `workbench-tab.js`, `background.js` | partial. Kiểm tra tab chung và xử lý lỗi cho launch mới, cleanup theo module. Chưa hợp nhất hợp đồng messaging của các module legacy. |
| Thu hẹp quyền mặc định (gate P0) | `manifest.json`, JSON Viewer, CORS | blocked ở bản này do cần phương án cấp quyền tương thích với JSON tự động và CORS, kèm hồi quy. ActiveTab là hướng phù hợp cho thao tác theo yêu cầu. |
| CSS-01 Element Inspector | `element-inspector.js` | partial. Đã kiểm chứng luồng chọn, selector, Esc và hai ngôn ngữ. Clipboard, zoom/DPR, iframe, SPA và 10 vòng cleanup còn mở. |
| CSS-04 Live CSS | `live-css.js` | partial. Đã kiểm chứng apply, draft, reload draft, Esc và reset. Cần kiểm tra CSP, SPA và điều hướng giữa origin. Live JS tách riêng ở dòng CSS-04 JS. |
| CSS-04 Live JS | `live-js-editor.js` | partial. userScripts.execute trong world `USER_SCRIPT`, ghi lỗi qua listener tạm, hiển thị kết quả. Chỉ khung chính; promise bị từ chối hiện `null`. [Tài liệu](live-js-editor.md) |
| UI-01 Responsive Viewer | `responsive-viewer.js` | partial. Bảng điều khiển mở trên tab đang xem và đo, chỉnh kích thước cửa sổ thử. Giao diện thật với DPI, giới hạn hệ điều hành và trang hạn chế vẫn cần kiểm tra tương tác. |
| CSS-03 Font Inspector | `font-inspector.js`, `element-inspector.js` | partial. Computed font styles và thống kê có giới hạn; có smoke VI/EN. |
| CSS-02 Pixel Ruler | `pixel-ruler.js`, `element-inspector.js` | partial. Đo hai hình chữ nhật theo CSS px; thử zoom/DPR và clipboard còn mở. |
| UI-02 Pixel Perfect | `pixel-perfect.js` | partial. Ảnh local, opacity, x/y, scale, lock và reset. Smoke PNG trên Chromium/Edge; JPEG/WebP và drag chưa xác minh. |
| UI-04 Overflow Detector | `overflow-detector.js` | partial. Phân nhóm tràn nghi ngờ và vùng cắt riêng; fixture phân loại đã chạy. RTL và các layout phức tạp còn mở. |
| NET-06 Cache Cleaner | `cache-cleaner.js` | partial. Chọn và xác nhận xóa đúng cache trong Cache Storage theo origin. HTTP browser cache nằm ngoài phạm vi triển khai hiện tại. |
| NET-03 / DATA-01 | `json-engine.js`, `json-viewer.js`, `json-formatter.*` | partial. Viewer tự động và formatter độc lập dùng chung tokenizer. UI có format, minify, validate, cây, tìm và copy. Chưa chạy clipboard/download và fixture lớn trong trình duyệt. |
| NET-07 Web Storage Manager | `storage-manager.js` | partial. Đọc tên khóa, thay thế, xóa có xác nhận cho localStorage/sessionStorage. Cookie chưa triển khai, giá trị cũ luôn che. |
| NEWS-03 Media Extractor | `media-extractor.js` | partial. Nguồn DOM, filter, copy URL và export JSON; srcset giữ dữ liệu thô. Không đọc nội dung iframe hoặc media chỉ thấy ở network. |
| NEWS-01 Article Inspector | `article-inspector.js`, `workbench-report.js` | partial. Metadata, vùng chọn, chỉnh thủ công và bằng chứng. PublisherId nhập tay; profile domain và so sánh nguồn mâu thuẫn còn mở. |
| NEWS-04 Paragraph Inspector | `paragraph-inspector.js`, `workbench-report.js` | partial. DOM P, Text P và số đoạn trước marker. Quy tắc phân loại là heuristic, chưa có cấu hình theo website. |
| CSS-05 Z-Index Inspector | z-index-inspector.js, element-inspector.js | partial. Chuỗi ngữ cảnh và bằng chứng CSS, chưa phân tích đầy đủ thứ tự tô vẽ. |
| CSS-06 Grid & Flexbox Inspector | layout-inspector.js, element-inspector.js | partial. Viền container và phần tử con, đọc gap/hướng/track. Chưa vẽ từng đường grid. |
| CSS-07 HTML Outline | html-outline.js | partial. Viền theo phạm vi và màu, dọn stylesheet theo phiên. |
| UI-05 Contrast Checker | contrast-checker.js, element-inspector.js | partial. Đo chữ trên nền sRGB phẳng đã xác định, báo chưa xác định với ảnh/gradient. |
| UI-06 Color Palette Extractor | palette-extractor.js | partial. Đếm màu computed theo loại, xuất clipboard theo bộ lọc. |
| UI-07 Edit Page | edit-page.js, element-inspector.js | partial. Bản xem trước và undo/restore theo text node, ưu tiên tiêu đề và đoạn tĩnh. |
| Các mục P2/P3 còn lại | Catalog và danh mục ở mục 14 | Đã bổ sung các công cụ được chọn. Xem phạm vi và kết quả kiểm thử ở đầu tài liệu. |

## Đợt triển khai · Giai đoạn 0

- **Module / ID** — Catalog và nền tảng popup.
- **Yêu cầu đã triển khai** — Audit, map, tìm kiếm song ngữ, favorites/recent local, hiển thị danh mục và phiên bản.
- **File thêm/sửa** — `popup.*`, `workbench-catalog.js`, `scripts/package-edge.ps1`, `tests/catalog.test.mjs`, `docs/workbench-catalog.md`.
- **Quyền mới** — Không phát sinh.
- **Lệnh và kết quả** — `node --check`, packaging, `git diff --check` exit 0. `node --test tests/catalog.test.mjs` đạt 2/2.
- **Kiểm thử và môi trường** — Smoke tự động với Chromium 159.0.8154.6 và Edge 158.0.4370.61 qua profile mới, dùng tài liệu popup thật trong một tab test. Test cố định tab nguồn khi gọi `tabs.query` để thao tác với cả hai tài liệu, các API injection và storage vẫn là API thật.
- **Hạn chế** — Chưa chạy popup qua toolbar và hồi quy thủ công đủ năm công cụ. Chưa thu hẹp quyền mặc định. Chưa đo p95.
- **Trạng thái** — PARTIAL.
- **Hạng mục tiếp theo** — Hoàn tất gate quyền và ma trận hồi quy P0.

## Đợt triển khai · CSS-01 → CSS-04 → UI-01 → CSS-03 → CSS-02

- **Yêu cầu đã triển khai** — Chọn phần tử và sao chép snapshot; thử stylesheet local theo phiên và lưu draft theo origin; mở cửa sổ test riêng từ preset hoặc kích thước tùy chỉnh.
- **File thêm/sửa** — `element-inspector.js`, `live-css.js`, `workbench-tab.js`, `responsive-viewer.*`, `popup.*`, script đóng gói, `tests/workbench-browser.mjs` và tài liệu của từng công cụ. Font Inspector và Pixel Ruler thêm cấu hình trong `font-inspector.js`, `pixel-ruler.js` và tái sử dụng bộ chọn hiện có.
- **Quyền mới** — Không phát sinh.
- **Lệnh và kết quả** — `node --check` toàn bộ JS runtime và browser test, unit 2/2, packaging và `git diff --check` exit 0.
- **Kiểm thử tương tác** — Chromium 159.0.8154.6 và Edge 158.0.4370.61 đã chạy catalog, Inspector, Live CSS, Responsive Viewer, Font Inspector và Pixel Ruler bằng VI/EN. Fixture thước xác nhận khoảng hở 30 CSS px và kích thước 100 × 40 CSS px. Ma trận manual QA-03–08, QA-17, QA-19, QA-20 chưa chạy đầy đủ.
- **Trạng thái** — PARTIAL.
- **Hạng mục tiếp theo** — Pixel Perfect (UI-02), đã thực hiện ở đợt kế tiếp.

## Đợt triển khai · UI-02 → UI-04 → NET-06 → NET-03/DATA-01

- **Yêu cầu đã triển khai** — Ảnh so khớp local, kiểm tra tràn ngang, dọn Cache Storage theo origin và trang định dạng/xem JSON.
- **File thêm/sửa** — `pixel-perfect.js`, `overflow-detector.js`, `cache-cleaner.js`, `json-engine.js`, `json-formatter.*`, `json-viewer.js`, `manifest.json`, popup, script đóng gói, test và tài liệu module.
- **Quyền mới** — Không phát sinh. Manifest đăng ký engine JSON trước content script cũ.
- **Lệnh và kết quả** — `node --check` toàn bộ JS runtime, `node --test tests/catalog.test.mjs tests/json.test.mjs` 4/4, packaging và `git diff --check` exit 0.
- **Kiểm thử và môi trường** — Chromium 159.0.8154.6 và Edge 158.0.4370.61 chạy thử VI/EN. Pixel Perfect dùng ảnh PNG từ canvas fixture. Overflow kiểm tra cả khối tràn và track trong vùng cuộn riêng. Cache Cleaner kiểm tra Hủy, xóa đúng cache đã chọn, giữ cache còn lại. Thử dữ liệu cache chỉ trên profile tạm và localhost. Smoke trên bản ZIP giải nén cũng thử format/minify, lỗi parse, tìm JSON và viewer tự động.
- **Lỗi đã xử lý** — Test Inspector ban đầu tìm thấy hai highlight sau khi thêm Ruler. Locator đã giới hạn vùng hiện. Fixture PNG base64 đầu tiên không giải mã được; fixture cuối tạo bằng canvas. Assertion tìm kiếm trước đây đếm một kết quả cho cụm từ có thể khớp nhiều công cụ; test cuối xác nhận đúng thẻ có mặt.
- **Hạn chế** — Ma trận thủ công trên toolbar, hồi quy đầy đủ năm công cụ P0, permission denied, kiểm tra tối ưu hiệu năng và các mục trong mapping còn mở.
- **Trạng thái** — PARTIAL.
- **Hạng mục tiếp theo** — Storage Manager (NET-07), Media Extractor, Article Inspector và Paragraph Inspector, đã triển khai ở đợt kế tiếp.

## Đợt triển khai · NET-07 → NEWS-03 → NEWS-01 → NEWS-04

- **Yêu cầu đã triển khai** — Quản lý Web Storage theo tài liệu tab; đọc và lọc nguồn media; đọc bằng chứng bài viết, chỉnh thủ công và export; đếm đoạn và định vị marker theo hai chế độ.
- **File thêm/sửa** — `storage-manager.js`, `media-extractor.js`, `workbench-report.js`, `article-inspector.js`, `paragraph-inspector.js`, popup, script đóng gói, browser smoke test và tài liệu riêng.
- **Quyền mới** — Không phát sinh.
- **Lệnh và kết quả** — `node --check` runtime và browser test, 4/4 unit, packaging và `git diff --check` exit 0.
- **Kiểm thử và môi trường** — Fixture Web Storage xác nhận thay thế, che giá trị, hủy và xóa. Fixture media có nguồn HLS và srcset. Fixture bài viết có headline JSON-LD, đoạn rỗng, caption và marker xen kẽ. Browser smoke trên ZIP giải nén đạt ở Chromium 159.0.8154.6 và Edge 158.0.4370.61, bao phủ cả 13 bước P1 bằng VI/EN. Smoke cũng mở/đóng Link Extractor và Screenshot, xem trạng thái CORS, quét SEO và thu gọn JSON tự động. Color Picker từ toolbar, chụp/clipboard thật và kiểm tra đủ ma trận P0 vẫn cần browser UI.
- **Lỗi đã xử lý** — Locator ban đầu coi hai bản ghi src/currentSrc là một. Test cuối phân biệt thuộc tính nguồn. Test cũng đặt lại chế độ DOM P giữa hai lượt locale.
- **Hạn chế** — Cookie chưa triển khai. Chưa thử tệp JSON tải xuống, clipboard, hay báo điện tử thực tế. Báo cáo nguồn bài viết chọn theo thứ tự ưu tiên. Các trường chưa xác định được hiển thị rõ.
- **Trạng thái** — PARTIAL.
- **Hạng mục tiếp theo** — Chốt hồi quy P0, quyền host và ma trận QA của Giai đoạn 1 trước khi mở rộng P2.

## Load unpacked và chạy lại

Mở `chrome://extensions` hoặc `edge://extensions`, bật Developer mode, chọn Load unpacked và chọn thư mục repository hoặc thư mục đã giải nén bản ZIP. Reload extension và tab nguồn trước mỗi đợt. Thử cả VI/EN, truy cập trang HTTP/HTTPS cục bộ, rồi thử một trang nội bộ của trình duyệt để kiểm tra trạng thái lỗi.

Browser test cần Playwright. Có thể đặt `PLAYWRIGHT_ENTRY` trỏ tới `playwright/index.mjs` đã cài ở ngoài repository và `WORKBENCH_BROWSER` trỏ tới executable Chromium/Edge. Chạy `node tests/workbench-browser.mjs`. Đặt thêm `WORKBENCH_EXTENSION_DIR` để thử thư mục giải nén. Test dùng fixture HTML phục vụ trên localhost và hồ sơ trình duyệt tạm.

## Đợt giao diện · Danh mục và khung trang công cụ

- **Thay đổi** — Mục đã ghim chuyển lên khối Yêu thích. Danh mục bên dưới chia nhóm thu gọn. Responsive Viewer và JSON Formatter căn tiêu đề và nội dung chung hai mép, dùng cùng bán kính bo góc.
- **File** — `popup.html`, `popup.css`, `workbench-catalog.js`, HTML/CSS của Responsive Viewer và JSON Formatter, browser test và tài liệu liên quan.
- **Quyền mới** — Không phát sinh.
- **Kiểm tra** — Unit 4/4, kiểm tra cú pháp và đóng gói thành công. Browser test kiểm tra ghim và tải lại, nhãn VI/EN, căn mép ở 375 px và 1100 px, và các luồng công cụ.

## Đợt nghiệm thu · QA-04, QA-05 và QA-06

- **Phạm vi** — Mở và dừng Inspector 10 lần, dọn phiên khi tải lại và khi phát sự kiện ẩn trang trong fixture, cập nhật highlight khi phần tử đổi transform, và xử lý khi popup không đọc được tab HTTP/HTTPS.
- **File** — `tests/workbench-browser.mjs` và báo cáo này. Bản test cũng kiểm tra Responsive Viewer để trống URL trong trường hợp không có tab nguồn, rồi cho nhập thủ công bằng VI/EN.
- **Quyền** — Không đổi manifest. Hồ sơ test tạm và fixture localhost.
- **Giới hạn** — QA-04 còn các trang store và file. Chromium và Edge headless không phát sự kiện ẩn trang khi đổi tab bằng bringToFront trong harness này. Test phát sự kiện mô phỏng để kiểm tra handler; chuyển tab trong UI thật vẫn cần kiểm tra. QA-06 còn zoom, DPR và sticky. Test popup chạy trong một tab điều khiển. QA phân quyền host và hồi quy Color Picker từ toolbar vẫn mở.
- **Kiểm tra** — Cú pháp test, 4/4 unit test, đóng gói và diff check đạt. Browser smoke mở rộng đạt trên Chromium 159.0.8154.6 và Edge 158.0.4370.61. Fixture transform xác nhận nút 100 × 40 CSS px hiển thị 150 × 60 CSS px sau scale 1,5.
- **Trạng thái** — PARTIAL.

## Đợt Giai đoạn 2 · CSS-05, CSS-06 và CSS-07

- **Module** — Z-Index Inspector, Grid & Flexbox Inspector, HTML Outline.
- **File** — Các module nêu trên, bộ chọn Element Inspector, popup, script đóng gói, test trình duyệt và tài liệu từng công cụ.
- **Quyền** — Không phát sinh. Dùng isolated world của khung chính.
- **Kiểm tra** — Cú pháp JavaScript, 4/4 unit test, đóng gói và diff check đạt. Browser smoke đạt trên Chromium 159.0.8154.6 và Edge 158.0.4370.61 bằng VI/EN. Fixture xác nhận ngữ cảnh do opacity, đổi Grid sang Flex, tắt viền phần tử con, lọc phạm vi HTML Outline, số đo giữ nguyên và dọn khi Esc.
- **Giới hạn** — Chuỗi xếp lớp dựa trên dấu hiệu computed CSS. Grid/Flex ghi track và gap đã tính, còn viền item giới hạn ở 50 phần tử con trực tiếp. HTML Outline có thể tạm thay viền focus nội tại của trang.
- **Trạng thái** — PARTIAL. Giai đoạn 2 mới chạy nhóm HTML/CSS đầu tiên.
- **Hạng mục kế tiếp** — Contrast Checker và Color Palette Extractor.

## Đợt Giai đoạn 2 · UI-05 và UI-06

- **Module** — Contrast Checker và Color Palette Extractor.
- **File** — contrast-checker.js, palette-extractor.js, bộ chọn Element Inspector, popup, script đóng gói, browser test và hai tài liệu module.
- **Quyền** — Không phát sinh. Chỉ đọc computed style ở khung chính theo yêu cầu.
- **Kiểm tra** — Cú pháp JavaScript, unit 4/4, đóng gói và diff check đạt. Smoke toàn bộ và smoke riêng UI-05/UI-06 đạt trên Chromium 159.0.8154.6 và Edge 158.0.4370.61 ở VI/EN. Fixture xác nhận đen/trắng 21:1, gradient báo chưa xác định và viền đỏ được tính một lần.
- **Giới hạn** — Contrast chỉ đo màu sRGB chữ/nền xác định theo CSS; palette giới hạn 2.000 phần tử và không đọc pixel ảnh. Khả năng sao chép trực tiếp vào clipboard hệ điều hành cần kiểm tra tương tác.
- **Trạng thái** — PARTIAL.
- **Hạng mục kế tiếp** — Edit Page (UI-07).

## Đợt Giai đoạn 2 · UI-07

- **Module** — Edit Page Text, bảng nổi ngay trên tab nguồn. Không tạo tab hay cửa sổ mới.
- **File** — edit-page.js, element-inspector.js, popup, script đóng gói, browser test, AGENTS.md và tài liệu Edit Page.
- **Quyền** — Không phát sinh.
- **Kiểm tra** — Cú pháp JavaScript, unit 4/4, đóng gói và diff check đạt. Hồi quy toàn bộ và smoke riêng UI-07 đạt trên Chromium 159.0.8154.6 và Edge 158.0.4370.61 bằng VI/EN. Fixture xác nhận không tạo tab, bỏ qua trường mật khẩu, giữ markup nhập như chữ, undo, restore và Esc. Test JSON Formatter trong trang chờ nhãn khởi tạo rồi mới thao tác để tránh click trước khi module gắn listener.
- **Giới hạn** — Chỉ sửa một text node trực tiếp mỗi lượt chọn. Giữ thay đổi mới của trang khi có xung đột với bản sửa tạm. Form, vùng soạn thảo của trang và iframe nằm ngoài phạm vi.
- **Trạng thái** — PARTIAL.

## Đợt mục 14 · CSS-04 Live JS Editor

- **Module / ID** — CSS-04 phần JavaScript (`CSS-04-JS` trong catalog). Bảng nằm trong popup.
- **Yêu cầu đã hoàn thành** — Chạy đoạn mã một lần trong khung chính qua `chrome.userScripts.execute`, gắn với `documentId`; hiển thị kết quả và lỗi; hướng dẫn bật Allow User Scripts; không eval/new Function.
- **Lỗi đã xử lý** — Edge 158 trả `result: null` không kèm `error` khi đoạn mã ném lỗi, nên công cụ trước đây báo "Đã chạy" cho mã lỗi. Đã thêm script ghi lỗi tạm trong cùng world và gỡ listener sau mỗi lần chạy. Test browser không tìm thấy công tắc User Scripts của Edge vì công tắc là `fluent-switch` không có tên truy cập; locator đã đổi sang tìm theo tiêu đề dòng.
- **File thêm/sửa** — `live-js-editor.js`, `popup.html`, `popup.css`, `tests/live-js.test.mjs`, `tests/workbench-browser.mjs`, `docs/live-js-editor.md`, `PRIVACY.md`, báo cáo này.
- **Quyền mới** — Không thêm trong đợt này; `userScripts` đã có trong manifest.
- **Lệnh và kết quả** — `node --check` toàn bộ JS, `node --test tests/` 5/5, `node tests/workbench-browser.mjs` đạt trên Edge 158.0.4370.61.
- **Hạn chế** — Promise bị từ chối hiện `null`; lỗi muộn sau khi đọc kết quả không được ghi; không chạy trong iframe. Chưa chạy lại trên Chromium trong đợt này.
- **Trạng thái** — PARTIAL.
- **Đợt kế tiếp** — 34 công cụ bổ sung ở mục 14, gồm NET-02 API Tester.
