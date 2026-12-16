# DEV WORKBENCH — ĐẶC TẢ YÊU CẦU VÀ HƯỚNG DẪN PHÁT TRIỂN

**Phiên bản tài liệu:** 1.0 | **Ngày:** 11/12/2026  
**Đối tượng:** Frontend Developer, QA, SEO Developer, Developer báo điện tử  
**Nền tảng đề xuất:** Chrome và Microsoft Edge (Chromium), Manifest V3  
**Trạng thái:** Đề xuất triển khai; chưa phải xác nhận các chức năng đã được xây dựng hoặc kiểm thử.

## 1. Mục tiêu và phạm vi

Dev Workbench là extension All-in-One Frontend Developer Toolkit, giúp kiểm tra, chỉnh sửa thử nghiệm và phân tích website ngay trong trình duyệt, giảm thao tác lặp lại với DevTools và nhiều extension khác nhau. Ưu tiên thao tác nhanh, dữ liệu xử lý trên máy người dùng, hỗ trợ website báo điện tử nhưng không phụ thuộc OneCMS.

### 1.1. Chức năng hiện có theo giao diện cung cấp

| Chức năng | Yêu cầu giữ lại |
|---|---|
| CORS | Công tắc bật/tắt, phạm vi tab hoặc website được người dùng chọn; kiểm tra lại cơ chế hiện có trước khi sửa |
| Color Picker | Lấy mã màu trên trang |
| Chụp màn hình | Chụp vùng, viewport hoặc toàn trang |
| Lấy liên kết | Chọn khối, lọc và sao chép URL |
| SEO Meta One Click | Kiểm tra SEO trang hiện tại |

Giao diện hiện tại có tên Dev Workbench, ngôn ngữ tiếng Việt, nút cài đặt và bảng màu tím/hồng nhạt. Không suy diễn rằng các chức năng hiện có đã hoạt động đầy đủ chỉ từ ảnh giao diện.

### 1.2. Nguyên tắc bắt buộc

- Không viết lại toàn bộ dự án nếu code hiện tại có thể mở rộng; giữ nguyên hành vi đã được kiểm thử.
- Không thay đổi website thực tế, dữ liệu server hoặc nội dung CMS khi người dùng chỉ đang kiểm tra giao diện.
- Không yêu cầu quyền toàn bộ website mặc định nếu có giải pháp cấp quyền theo nhu cầu.
- Không gửi dữ liệu trang, cookie, token, ảnh chụp hay nội dung API về máy chủ ngoài mặc định.
- Mọi thay đổi CSS/DOM, thiết lập network hoặc giả lập phải có trạng thái đang hoạt động, phạm vi và nút dừng/khôi phục.
- Không có backend bắt buộc trong phiên bản đầu; không yêu cầu tài khoản.
- Hỗ trợ tiếng Việt và tiếng Anh; không hard-code chuỗi giao diện.
- Các công cụ phải phân biệt rõ: dữ liệu quan sát được, dữ liệu suy luận và dữ liệu không xác định.

## 2. Danh mục chức năng và yêu cầu nghiệm thu

Quy ước: **P0** = nền tảng và bảo toàn tính năng hiện có; **P1** = ưu tiên triển khai; **P2** = mở rộng; **P3** = nâng cao, cần thử nghiệm khả thi trước. ID dùng làm mã module và mã ticket. Độ ưu tiên là đề xuất, có thể thay đổi theo nhu cầu thực tế.

### 2.1. HTML & CSS

| ID | Công cụ | Ưu tiên | Yêu cầu chức năng / tiêu chí nghiệm thu |
|---|---|---|---|
| CSS-01 | Element Inspector | P1 | Hover highlight phần tử, click khóa lựa chọn; xem tag, id, class, selector, kích thước, box model, computed style; copy HTML/CSS/selector; Esc thoát; không chặn website sau khi thoát |
| CSS-02 | Pixel Ruler | P1 | Đo chiều rộng, cao, khoảng cách giữa hai phần tử theo CSS pixel; tọa độ đúng khi cuộn trang và zoom; copy kết quả |
| CSS-03 | Font Inspector | P1 | Xem font-family khai báo, font-size, weight, line-height, letter-spacing; thống kê font trên trang; không khẳng định font render thực tế nếu chưa xác định được |
| CSS-04 | Live CSS / JS Editor | P1 CSS / P3 JS | CSS editor áp dụng/xóa tức thời, lưu theo domain, có reset; JS chỉ xem xét sau khi kiểm tra CSP và chính sách MV3; không dùng eval/new Function hoặc cơ chế né chính sách |
| CSS-05 | Z-Index Inspector | P2 | Xem z-index, position và các stacking context liên quan; highlight phần tử; không kết luận chỉ dựa trên số z-index |
| CSS-06 | Grid & Flexbox Inspector | P2 | Highlight container, item, gap, hướng layout, hàng/cột có thể xác định; bật/tắt overlay |
| CSS-07 | HTML Outline | P2 | Viền trực quan các phần tử, tùy chọn phạm vi/màu, bỏ hoàn toàn overlay khi tắt; không làm đổi layout |
| CSS-08 | Color Picker | P0 | Giữ chức năng hiện có; copy HEX/RGB/HSL; lưu lịch sử màu local; fallback rõ ràng nếu EyeDropper không khả dụng |

### 2.2. UI, Responsive & QA

| ID | Công cụ | Ưu tiên | Yêu cầu chức năng / tiêu chí nghiệm thu |
|---|---|---|---|
| UI-01 | Responsive Viewer | P1 | Preset 320, 375, 390, 768, 1024, 1280, 1440 px; chiều rộng/cao tùy chỉnh; portrait/landscape; mở cửa sổ riêng hoặc dùng chế độ giả lập có quyền phù hợp; phân biệt viewport resize và device emulation |
| UI-02 | Pixel Perfect | P1 | Nhập PNG/JPG/WebP local, overlay thiết kế, opacity 0–100%, vị trí x/y, scale, lock, reset; không upload ảnh mặc định |
| UI-03 | Chụp màn hình | P0 | Giữ chụp vùng/viewport/full page; tải PNG; full-page xử lý cuộn, sticky/fixed, lazy-load, khôi phục vị trí cuộn; thông báo giới hạn ảnh lớn |
| UI-04 | Overflow Detector | P1 | Phát hiện phần tử có khả năng gây tràn ngang; highlight và selector; bỏ qua overlay extension, phân biệt carousel/overflow có chủ ý với lỗi nghi ngờ |
| UI-05 | Contrast Checker | P2 | Tính tỷ lệ tương phản foreground/background khi xác định được; mục tiêu WCAG AA 4.5:1 chữ thường, 3:1 chữ lớn; gradient/ảnh nền phức tạp ghi không xác định |
| UI-06 | Color Palette Extractor | P2 | Tổng hợp màu computed style, số lần xuất hiện, lọc text/background/border; copy bảng màu và CSS variables |
| UI-07 | Edit Page | P2 | Chỉnh text DOM tạm thời để thử độ dài tiêu đề; không gửi dữ liệu lên server; undo/restore; không sửa trường mật khẩu |

### 2.3. API, Network & Debug

| ID | Công cụ | Ưu tiên | Yêu cầu chức năng / tiêu chí nghiệm thu |
|---|---|---|---|
| NET-01 | CORS | P0 | Giữ tính năng sau audit; chỉ áp dụng rule vào phạm vi người dùng chọn, tự dọn rule khi dừng; không tuyên bố bypass mọi CORS; ưu tiên gọi API qua extension với quyền host phù hợp khi khả thi |
| NET-02 | API Tester | P2 | GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS, query, header, body, timeout, cancel, status, thời gian, response text/JSON; credential mặc định không gửi; xác nhận request có khả năng thay đổi dữ liệu |
| NET-03 | JSON Viewer | P1 | Format, tree, collapse, tìm key/value, copy path/value; báo lỗi parse; dùng chung engine với DATA-01 |
| NET-04 | Request Monitor | P3 | Ghi request từ thời điểm bắt đầu monitor; URL, method, status, duration, type, lỗi; lọc và export đã che dữ liệu nhạy cảm; body chỉ khi cơ chế được cấp quyền hỗ trợ |
| NET-05 | Console Monitor | P2 | Thu thập lỗi JS, unhandled rejection và warning sau khi bật; phân biệt page/iframe; không hứa lấy đủ console lịch sử hoặc mọi worker |
| NET-06 | Cache Cleaner | P1 | Xóa loại dữ liệu được chọn theo phạm vi website nếu API hỗ trợ; mặc định không xóa cookie/storage; xác nhận thao tác phá hủy dữ liệu; không tự xóa toàn trình duyệt |
| NET-07 | Storage Manager | P1 | Xem/sửa/xóa localStorage, sessionStorage, cookie theo origin/tab; che token/cookie nhạy cảm; quyền cookie tùy chọn; xác nhận xóa; không export session mặc định |
| NET-08 | Request Header | P3 | Quản lý rule header được API cho phép, preview scope, enable/disable, xóa rule; không lưu secret trong cấu hình export |
| NET-09 | User Agent Switcher | P2 | Preset UA, reset, phạm vi rõ ràng; thông báo UA header không đồng nghĩa giả lập đầy đủ UA Client Hints hoặc thiết bị |
| NET-10 | Network Blocker | P2 | Chặn tài nguyên test theo rule URL/type và phạm vi đã chọn; đếm match nếu có dữ liệu; reset sạch |
| NET-11 | Redirect Checker | P2 | Hiển thị chuỗi redirect quan sát được và status; không tự suy diễn redirect không quan sát được |
| NET-12 | Technology Detector | P2 | Nhận diện dấu hiệu React/Vue/jQuery/Bootstrap/GA4/GTM; kèm mức tin cậy, nguồn bằng chứng |
| NET-13 | Mock API | P3 | Prototype response giả lập trên website được phép kiểm thử; match URL/method, body/status/delay, nút reset; phân biệt mock fetch/XHR với interception cấp network; không hứa hỗ trợ mọi request |

### 2.4. SEO & Performance

| ID | Công cụ | Ưu tiên | Yêu cầu chức năng / tiêu chí nghiệm thu |
|---|---|---|---|
| SEO-01 | SEO Meta One Click | P0 | Giữ công cụ hiện tại; title, meta description, canonical, robots, OG, Twitter Card nếu có; copy/export |
| SEO-02 | SEO Audit | P2 | Tổng hợp metadata, heading, canonical, indexability signals; không khẳng định Google đã index chỉ từ HTML |
| SEO-03 | Heading Inspector | P2 | Cây H1–H6, thứ tự DOM, highlight, cảnh báo cấp heading nhảy bất thường |
| SEO-04 | Schema Inspector | P2 | Trích JSON-LD, parse từng block, hiển thị Article/NewsArticle và field; phân biệt hợp lệ JSON với đủ điều kiện rich results |
| SEO-05 | Social Preview | P2 | Mô phỏng thẻ chia sẻ Facebook/Zalo/X bằng metadata quan sát được, ghi rõ không bảo đảm giống kết quả thực tế |
| SEO-06 | Broken Link Checker | P2 | Kiểm tra URL HTTP(S), loại trùng, giới hạn song song, timeout, cancel; 401/403/429/timeout là không xác minh được, không mặc định coi là link hỏng |
| SEO-07 | Image Audit | P2 | Ảnh lỗi, thiếu alt, src/currentSrc, natural/rendered dimensions, lazy-load, tỷ lệ; dung lượng chỉ báo khi có dữ liệu đáng tin cậy |
| SEO-08 | Performance Monitor | P3 | Quan sát LCP, CLS, INP khi có dữ liệu; dùng PerformanceObserver hoặc thư viện phù hợp; ghi thời điểm đo; không thay thế CrUX/Lighthouse |
| SEO-09 | Resource Analyzer | P2 | Thống kê CSS, JS, ảnh, font, thời gian và kích thước nếu Resource Timing cung cấp; đánh dấu cross-origin thiếu dữ liệu |
| SEO-10 | Sitemap Checker | P2 | Đọc robots.txt, sitemap.xml hoặc sitemap URL khai báo; hỗ trợ sitemap index, giới hạn số URL và hủy |
| SEO-11 | Tracking Inspector | P2 | Nhận diện GA4/GTM/Meta Pixel; hiển thị request quan sát được và ID; không xác nhận dữ liệu đã được xử lý trên hệ thống analytics |
| SEO-12 | Accessibility Checker | P2 | Kiểm tra tự động alt, label, name, heading, contrast và lỗi phổ biến; xuất danh sách vấn đề, không chứng nhận tuân thủ đầy đủ WCAG |

### 2.5. Tiện ích dữ liệu độc lập

Các module này không cần truy cập tab, trừ khi người dùng chủ động nhập dữ liệu từ trang. UI chung: input, output, clear, copy, ví dụ, báo lỗi, tùy chọn tải file khi phù hợp. Xử lý local; dữ liệu nhập không tự lưu mặc định.

| ID | Công cụ | Ưu tiên | Yêu cầu / nghiệm thu |
|---|---|---|---|
| DATA-01 | JSON Formatter | P1 | Format, validate, minify, indent 2/4 spaces; dùng chung NET-03 |
| DATA-02 | HTML Formatter | P2 | Format/minify không làm đổi nội dung text; chế độ làm sạch tách riêng |
| DATA-03 | CSS Formatter | P2 | Format/minify CSS, báo lỗi cú pháp khi parser hỗ trợ |
| DATA-04 | Base64 | P2 | Encode/decode UTF-8 và file, báo chuỗi lỗi |
| DATA-05 | URL Encoder | P2 | Encode/decode URL/component, xử lý Unicode |
| DATA-06 | Timestamp | P2 | Unix giây/millisecond ↔ ISO/date, lựa chọn timezone, phân biệt đơn vị |
| DATA-07 | Diff Checker | P2 | So sánh 2 đoạn text/code theo dòng, highlight thêm/xóa, tùy chọn whitespace |
| DATA-08 | Regex Tester | P2 | Pattern/flags, match/group, replace preview; chạy worker có timeout để tránh treo UI |
| DATA-09 | UUID Generator | P2 | UUID v4 bằng crypto.randomUUID, tạo nhiều giá trị |
| DATA-10 | Text Converter | P2 | camelCase, PascalCase, snake_case, kebab-case, upper/lowercase |
| DATA-11 | Data Converter | P2 | JSON ↔ CSV ↔ XML cho cấu trúc được hỗ trợ; quy tắc nested/array rõ ràng, báo chuyển đổi mất dữ liệu |
| DATA-12 | CSS Unit Converter | P2 | px/rem/em/vw/vh; người dùng nhập root font, parent font, viewport; hiển thị giả định |
| DATA-13 | QR Code Generator | P2 | Tạo QR từ text/URL local, tải PNG/SVG |
| DATA-14 | JWT Decoder | P2 | Decode header/payload local; cảnh báo decode không phải verify chữ ký; không lưu hoặc gửi token |

### 2.6. Website báo điện tử

| ID | Công cụ | Ưu tiên | Yêu cầu / nghiệm thu |
|---|---|---|---|
| NEWS-01 | Article Inspector | P1 | Nhận diện title, sapo, tác giả, ngày, nội dung, ảnh đại diện, chuyên mục, tag, canonical, PublisherId nếu có quy tắc URL; hiển thị bằng chứng/selector và cho chỉnh thủ công; export JSON |
| NEWS-02 | Ads Inspector | P2/P3 | Tìm slot và kích thước, ad unit nếu SDK cung cấp, trạng thái render/empty từ sự kiện quan sát được, CSS ẩn/che, vị trí trong bài; hỗ trợ GPT trước; phân biệt unknown, filled, unfilled, blocked/hidden nghi ngờ |
| NEWS-03 | Media Extractor | P1 | Liệt kê ảnh, video MP4/WebM/HLS, YouTube, iframe, audio/podcast, source/currentSrc/srcset; lọc loại, copy URL, export; không tải nội dung bị bảo vệ hoặc khẳng định URL blob là nguồn gốc |
| NEWS-04 | Paragraph Inspector | P1 | Chọn container bài, đánh số thẻ p DOM và đoạn văn có nội dung theo hai chế độ, phân biệt caption/ảnh/quảng cáo; chỉ ra vị trí sau p thứ N |
| NEWS-05 | HTML Cleaner | P2 | Preview trước/sau, loại thẻ/thuộc tính không cần, HTML từ Word, script, event handler; tùy chọn bảo toàn iframe/ảnh hợp lệ; base64 chỉ loại hoặc báo cáo theo lựa chọn; không tự sửa CMS |
| NEWS-06 | GA4 Debugger | P2/P3 | Theo dõi Measurement ID, event page_view/session_start/user_engagement/scroll/click nếu quan sát được, timestamp, dấu hiệu gửi trùng; che thông tin nhận dạng, không gọi Data API chỉ để đo tracking phía client |
| NEWS-07 | Article Compare | P2 | Hai bài nguồn/đích, so sánh title/sapo/content/author/media; normalize text và URL có kiểm soát, hiển thị diff, báo field thiếu; không thay thế kết luận QA thủ công |
| NEWS-08 | Lấy liên kết | P0 | Chọn toàn trang/khối, resolve URL tương đối, loại trùng tùy chọn, lọc domain/path/type, copy hoặc export CSV/JSON |

## 3. Thiết kế UX/UI

### 3.1. Popup chính

Giữ thương hiệu và phong cách tím/hồng hiện có. Popup khoảng 380–420 CSS px chiều rộng (đề xuất), hỗ trợ cuộn dọc và viewport nhỏ. Bố cục:

```text
[Logo] Dev Workbench       [VI/EN] [Settings]
[ Tìm kiếm công cụ...                       ]
[ Tất cả ] [ Yêu thích ] [ Gần đây ]
Công cụ ghim: CORS / Color Picker / Screenshot / Inspector
▸ HTML & CSS
▸ Giao diện & QA
▸ API & Debug
▸ SEO & Performance
▸ Báo điện tử
▸ Tiện ích dữ liệu
[Trạng thái công cụ đang chạy]       [Phiên bản]
```

- Search không phân biệt hoa thường, hỗ trợ tên Việt/Anh, từ khóa không dấu; kết quả có nhóm và mô tả.
- Favorites và recent tools; khi ghim cùng một công cụ không tạo bản sao dữ liệu.
- Toggle chỉ dùng cho công cụ có trạng thái bật/tắt; hiển thị scope bên cạnh trạng thái khi cần.
- Các chức năng dài mở side panel hoặc trang extension riêng; không nhồi editor/network log vào popup.
- Không gắn trạng thái đang chạy chỉ vào popup vì popup có thể đóng bất cứ lúc nào.
- Loading, empty, permission denied, unsupported page, error và success phải có UI riêng; không dùng alert() tràn lan.
- Điều hướng bàn phím, focus rõ ràng, label truy cập được, màu sắc không là dấu hiệu duy nhất.

### 3.2. Side panel, overlay và trang công cụ

Side panel dành cho inspector, SEO, media, logs và QA; nếu API side panel không hỗ trợ thì mở extension tab. Overlay dùng host riêng và Shadow DOM khi phù hợp, namespace CSS, pointer-events:none cho phần trang trí, Esc để thoát. Không chèn HTML không tin cậy bằng innerHTML. Thanh công cụ nổi là tùy chọn, mặc định tắt.

### 3.3. Cài đặt chung

Ngôn ngữ, light/dark/system, favorites, recent, phím tắt, context menu, domain settings, import/export cấu hình, xóa lịch sử, reset. Phím tắt cần tránh xung đột trình duyệt; kiểm tra giới hạn commands API và cho đổi trong trang shortcuts của trình duyệt. Import validate schema/version, preview và không chứa credentials. Không yêu cầu cloud sync.

## 4. Kiến trúc kỹ thuật đề xuất

> Đây là phương án đề xuất cho dự án chưa được cung cấp source code. Khi có repository, ưu tiên stack hiện tại. Nếu tạo mới: TypeScript + React + Vite, Manifest V3, CSS variables, Vitest và Playwright cho Chromium. Không bắt buộc chuyển framework nếu code hiện tại dùng JavaScript/Vue hoặc stack khác.

```text
Popup / Side panel / Tool pages
         | typed runtime messages
Background service worker ---- storage / permissions / network rules
         | tabs.sendMessage / scripting
Content scripts ---- DOM inspection / overlay / page tools
         | optional, narrowly scoped bridge
Page MAIN world (only when justified, e.g. SDK events)
```

| Thành phần | Trách nhiệm |
|---|---|
| Popup | Catalog, search, favorites, launch, permission prompts |
| Side panel / tool pages | Editor, bảng kết quả, logs, export |
| Service worker | Điều phối message, permissions, tab lifecycle, DNR rule, tải tài nguyên được phép |
| Content script | Đọc DOM, chọn phần tử, overlay, đo kích thước, cleanup |
| MAIN-world bridge | Tích hợp SDK trang khi cần; không truyền secret, validate message; không tin dữ liệu từ trang |
| Core / shared | Kiểu dữ liệu, validation, localization, logger, URL utility, export |
| Tool modules | Mỗi công cụ độc lập, dùng core chung; lazy load UI khi khả thi |

### 4.1. Cấu trúc thư mục tham khảo

```text
src/
  background/       index.ts, rule-manager.ts, session-manager.ts
  content/          index.ts, overlay-host.ts, selection.ts, cleanup.ts
  popup/            App.tsx
  sidepanel/        App.tsx
  pages/            tool-page.tsx, options.tsx
  core/             registry.ts, messaging.ts, permissions.ts, storage.ts
  shared/           types.ts, validation.ts, url.ts, export.ts, logger.ts
  tools/
    inspector/      index.ts, types.ts, ui.tsx, content.ts, tests/
    color-picker/
    responsive/
    seo/
    news/
    data/
  styles/           tokens.css, base.css
  i18n/             vi.json, en.json
  manifest/         manifest.ts
public/             icons/
tests/              unit/, integration/, e2e/, fixtures/
```

Không tạo hàng chục module rỗng rồi báo đã hoàn thành. Registry có thể chứa module planned nhưng UI phải ghi rõ chưa hỗ trợ hoặc ẩn khỏi bản phát hành.

### 4.2. Hợp đồng module (TypeScript tham khảo)

```ts
export type ToolStatus = 'planned' | 'available' | 'experimental';
export type ToolMode = 'popup' | 'sidepanel' | 'page' | 'overlay' | 'toggle';
export interface ToolDefinition {
  id: string;
  category: 'css' | 'ui' | 'network' | 'seo' | 'news' | 'data';
  titleKey: string;
  descriptionKey: string;
  icon: string;
  mode: ToolMode;
  status: ToolStatus;
  requiresTab: boolean;
  optionalPermissions?: string[];
  keywords?: string[];
}
export interface ToolSession {
  sessionId: string;
  toolId: string;
  tabId: number;
  frameId: number;
  startedAt: number;
  state: 'starting' | 'running' | 'stopping' | 'error';
}
```

Mỗi module tương tác trang cung cấp start/stop hoặc dispose; module chỉ chạy một lần hoặc toggle idempotent; cleanup listener, observer, overlay, timer và rule thuộc phiên đó. Tool đọc dữ liệu độc lập có thể không cần session.

### 4.3. Messaging

```ts
type RequestMessage = {
  version: 1; requestId: string; toolId: string;
  action: string; tabId?: number; payload?: unknown;
};
type ResponseMessage<T = unknown> =
  | { requestId: string; ok: true; data: T }
  | { requestId: string; ok: false; error: { code: string; message: string } };
```

Validate payload theo action, kiểm tra sender/tab/frame/origin; không cho page gửi action đặc quyền tùy ý. Dùng timeout, xử lý lỗi tab đóng, navigation, content script chưa inject. Nếu bridge MAIN world cần giao tiếp, dữ liệu bridge chỉ là dữ liệu quan sát không tin cậy.

### 4.4. Storage

```json
{
  "schemaVersion": 1,
  "settings": { "locale": "vi", "theme": "system" },
  "favorites": ["CSS-01", "CSS-08", "UI-03"],
  "recentTools": [{ "toolId": "CSS-01", "lastUsedAt": 0 }],
  "domainSettings": {},
  "toolPreferences": {}
}
```

Dùng chrome.storage.local cho cấu hình; chrome.storage.session nếu phù hợp cho state tạm; IndexedDB cho dữ liệu lớn chỉ khi người dùng chọn lưu. Service worker có thể bị dừng, không coi biến global là nguồn trạng thái bền vững. Có migration, giới hạn recent/log, TTL cho dữ liệu tạm, xóa dữ liệu rõ ràng. Domain settings định danh theo origin mặc định, tránh vô tình gộp các subdomain.

## 5. Manifest V3, quyền và giới hạn

Mẫu khởi điểm cho dự án mới (không ghi đè manifest hiện có; các quyền tùy chọn phải được rà soát trước release):

```json
{
  "manifest_version": 3,
  "name": "Dev Workbench",
  "version": "0.1.0",
  "description": "Frontend development and website QA toolkit",
  "permissions": ["activeTab", "scripting", "storage"],
  "optional_permissions": ["contextMenus", "downloads", "cookies", "browsingData", "webRequest", "declarativeNetRequestWithHostAccess", "debugger", "sidePanel"],
  "optional_host_permissions": ["https://*/*", "http://*/*"],
  "background": { "service_worker": "background.js", "type": "module" },
  "action": { "default_popup": "popup.html" },
  "options_page": "options.html"
}
```

Tên file phải khớp output build. Cấu hình side_panel, icons, commands, localization chỉ bổ sung khi module tương ứng được triển khai. Kiểm tra khả năng cấp quyền optional trên phiên bản Chrome/Edge mục tiêu; nếu không được hỗ trợ, chọn fallback hoặc tách phiên bản, không nâng quyền âm thầm. Mẫu không phải manifest hoàn chỉnh sẵn sàng phát hành.

| Công cụ | Cơ chế / quyền cần đánh giá |
|---|---|
| DOM tools, SEO, media | activeTab + scripting, optional host nếu chạy lại tự động hoặc đọc frame khác origin |
| API Tester | Host permission cho endpoint được yêu cầu; fetch từ extension context |
| CORS/header/blocker | declarativeNetRequest và quyền host phù hợp, session rules theo tab khi API hỗ trợ; không tự mở toàn bộ website |
| Request Monitor | webRequest + quyền host cần thiết hoặc debugger theo yêu cầu rõ ràng; webRequest không cung cấp response body thông thường |
| Storage | scripting; cookies + host permission nếu dùng cookies API; localStorage không đồng nghĩa cookie |
| Cache Cleaner | browsingData nếu cần; kiểm tra từng data type có hỗ trợ lọc origin hay không |
| Screenshot | tabs.captureVisibleTab với activeTab hoặc quyền phù hợp; full page cần phương án ghép ảnh và xử lý giới hạn |
| Device emulation, advanced network | debugger/CDP nếu thật sự cần; có thông báo attach/detach, fallback khi xung đột DevTools |
| Side panel | sidePanel nếu hỗ trợ; fallback tool tab |

### 5.1. Quy tắc bảo mật và tính khả thi

- Không remote-hosted executable code, không eval, không nới CSP để chạy mã không được phép; dependencies được bundle và khóa phiên bản.
- Live CSS được ưu tiên; arbitrary JS editor chỉ triển khai nếu cơ chế tuân thủ chính sách hiện hành và có đồng ý rõ ràng. Nếu không khả thi, dùng bộ snippet đóng gói sẵn hoặc hướng dẫn người dùng dùng DevTools.
- CORS không phải công cụ bỏ qua xác thực. Không dùng rule toàn cục, không tự gửi credentials, không coi wildcard origin là hợp lệ với credentialed requests. Preflight và server policy có thể vẫn làm request thất bại.
- Mock API, debugger, request body, cross-origin iframe và UA Client Hints là các hạng mục prototype trước khi cam kết. Không né X-Frame-Options/CSP để ép website vào iframe; Responsive Viewer có thể dùng cửa sổ riêng.
- Không truy cập chrome://, edge://, trang extension store và các trang bị trình duyệt bảo vệ; thông báo unsupported. file:// chỉ khi người dùng cấp quyền riêng.
- Không thu thập token, cookie, form password, Authorization, Set-Cookie mặc định. Che dữ liệu nhạy cảm trong log/export; API Tester không lưu secret tự động.
- Không tự động upload screenshot, bài báo hoặc source. Không chạy tracker riêng mặc định.
- Tài liệu này không xác nhận chính sách Chrome Web Store hoặc khả năng tương thích API tại thời điểm release; developer phải đối chiếu tài liệu chính thức hiện hành trước khi chốt từng module nâng cao.

## 6. Đặc tả triển khai các luồng quan trọng

### 6.1. Inspector / Pixel Ruler / Overlay

1. Người dùng mở công cụ và cấp quyền nếu cần.
2. Inject content script idempotent; chọn phần tử qua pointer event hoặc elementFromPoint, bỏ qua host extension.
3. Đọc getBoundingClientRect, getComputedStyle; phân biệt kích thước viewport/CSS pixel và tọa độ document.
4. Overlay cập nhật khi scroll/resize, dùng requestAnimationFrame để gộp sự kiện; không scan toàn DOM trên mỗi mousemove.
5. Click khóa lựa chọn; copy selector/HTML/CSS; selector có kiểm tra tính duy nhất, ghi giới hạn với iframe/Shadow DOM.
6. Esc hoặc Stop: xóa host, listener, observer; khôi phục tương tác trang. Không phá overlay của module khác.

### 6.2. Responsive, Pixel Perfect, Screenshot

Responsive: ưu tiên cửa sổ test riêng, đo innerWidth/innerHeight thực tế; không đồng nhất resize cửa sổ với mobile device. Chỉ dùng CDP sau khi user đồng ý. Pixel Perfect: overlay ảnh local, kéo vị trí, chỉnh opacity/scale, không đổi layout. Screenshot: loại overlay của extension khỏi ảnh nếu người dùng chọn; lưu scroll, chụp từng đoạn, tính DPR, ghép ảnh, phục hồi scroll và style trong finally; giới hạn canvas/bộ nhớ; không hứa ảnh hoàn hảo trên mọi trang động.

### 6.3. Ads Inspector và Paragraph Inspector

- Chọn container nội dung bài hoặc tự phát hiện có bằng chứng; nếu không rõ, yêu cầu chọn thủ công.
- Paragraph Inspector có chế độ **DOM P** (tất cả thẻ p trong phạm vi) và **Text P** (đoạn văn thực theo quy tắc cấu hình), đánh số từ 1; hiển thị selector và vị trí quảng cáo gần nhất.
- Ads Inspector ưu tiên Google Publisher Tag: đọc slot có sẵn khi API cho phép; đăng ký sự kiện từ thời điểm monitor bật (ví dụ slotRenderEnded, isEmpty); không khẳng định unfilled nếu không quan sát được sự kiện.
- Phân biệt trạng thái phân phối quảng cáo với hiển thị CSS: `fillStatus = unknown|filled|unfilled`, `visibility = visible|hidden|zero-size|offscreen|unknown`. Quảng cáo filled vẫn có thể bị CSS ẩn.
- Kiểm tra kích thước, display/visibility/opacity, clipping, iframe, ancestor bị ẩn; report bằng chứng, không sửa tự động.
- Không tạo impression hoặc click quảng cáo để thử; không tự refresh slot. Không gọi network riêng để suy đoán doanh thu.

Mẫu export minh họa (không phải dữ liệu quan sát thực tế):

```json
{
  "pageUrl": "https://example.com/article.html",
  "observedAt": "2026-12-11T08:00:00Z",
  "slots": [{
    "elementId": "ad-inarticle-1",
    "adUnitPath": null,
    "fillStatus": "unknown",
    "visibility": "zero-size",
    "domParagraphBefore": 7,
    "evidence": ["Rendered element height is 0"],
    "source": "dom"
  }]
}
```

### 6.4. Article Inspector / Compare / Media

Ưu tiên JSON-LD Article/NewsArticle, Open Graph, metadata và DOM; nguồn có thể mâu thuẫn nên lưu provenance và cho người dùng xác nhận. Không hard-code toàn bộ vào một tên miền. Cho phép domain profile với CSS selector tùy chỉnh. So sánh bài theo từng trường, không chỉ dựa vào độ giống text. Giữ URL gốc và URL normalize riêng; không loại query nếu chưa biết có phải tracking param. Media Extractor chỉ báo nguồn có thể quan sát và không vượt qua quyền truy cập nội dung.

```json
{
  "schemaVersion": 1,
  "url": "https://example.com/example-123.html",
  "canonical": null,
  "publisherId": null,
  "title": "Example article",
  "sapo": null,
  "authors": [],
  "publishedAt": null,
  "channel": null,
  "tags": [],
  "contentText": null,
  "thumbnail": null,
  "media": [],
  "evidence": { "title": { "source": "document.title" } },
  "warnings": []
}
```

PublisherId chỉ điền nếu domain profile hoặc quy tắc đã xác nhận; không mặc định mọi số cuối URL là PublisherId. HTML đầy đủ chỉ export khi chọn và cần xử lý an toàn khi preview.

### 6.5. Network / API / Tracking

Monitor có start/pause/clear/export, bộ lọc tab/method/status/type/text; ring buffer giới hạn mặc định đề xuất 1.000 bản ghi; không ghi body mặc định. API Tester có AbortController, timeout mặc định đề xuất 30 giây, giới hạn preview response, cho tải dữ liệu nếu phù hợp. Tracking Inspector và GA4 Debugger dùng chung bộ phân tích request; hiển thị thời gian quan sát, nguồn dữ liệu, trạng thái gửi, không suy diễn event được Google ghi nhận thành công chỉ từ HTTP status.

## 7. Hiệu năng và tính ổn định

Các mục tiêu sau là tiêu chí đề xuất để đo trên máy test xác định, không phải benchmark đã đạt:

| Chỉ tiêu | Mục tiêu |
|---|---|
| Popup mở và tương tác được (warm) | ≤ 500 ms, đo p95 |
| Công cụ DOM nhẹ sẵn sàng sau khi cấp quyền | ≤ 1 giây trên fixture thông thường |
| Search catalog local | ≤ 100 ms |
| Inspector overlay | Không gây giật rõ rệt, không scan toàn DOM mỗi frame |
| Quét bài/SEO trên fixture thông thường | ≤ 2 giây; trang lớn chia batch, có tiến độ/cancel |
| Log network | Giới hạn số record/bộ nhớ; UI virtualized hoặc phân trang |
| Cleanup | Không còn overlay/rule/listener thuộc phiên đã dừng |

Không polling background liên tục khi không có tool chạy. Debounce input, lazy-load module nặng, dùng worker cho parsing/regex/diff lớn khi phù hợp; giới hạn file input, scan link song song (đề xuất 4), timeout và hủy tác vụ. Không cam kết quét toàn bộ website lớn dưới thời gian cố định.

## 8. Kế hoạch triển khai

### Giai đoạn 0 — Audit và nền tảng (P0)

- Đọc repository, manifest, package scripts, UI, service worker, content scripts và các tính năng có sẵn. Chạy build/test hiện có; lập danh sách lỗi và baseline.
- Chuẩn hóa registry, messaging, permissions, cleanup, storage migration, i18n và design tokens.
- Popup mới, search, favorites, recent, settings; kiểm thử hồi quy 5 chức năng hiện tại.
- Không thay thế kiến trúc cũ nếu không có lý do kỹ thuật được ghi lại.

**Gate:** build load unpacked thành công trên Chrome/Edge mục tiêu, không mất chức năng hiện có, không lỗi nghiêm trọng và không xin quyền thừa mặc định.

### Giai đoạn 1 — Frontend toolkit dùng hàng ngày (P1)

Thứ tự: Element Inspector → Live CSS → Responsive Viewer → Font Inspector → Pixel Ruler → Pixel Perfect → Overflow Detector → Cache Cleaner → JSON Formatter/Viewer → Storage Manager → Media Extractor → Article Inspector → Paragraph Inspector.

**Gate:** từng module có test và cleanup; các fixture responsive, scroll, zoom, trang động và trang lỗi quyền đều được kiểm thử. Live JS không phải điều kiện hoàn thành giai đoạn này.

### Giai đoạn 2 — Mở rộng QA, SEO, dữ liệu và báo điện tử (P2)

Z-Index, Grid/Flex, Outline, Contrast, Palette, Edit Page; API Tester, Console Monitor, UA/Blocker/Redirect/Technology; SEO Audit, Heading, Schema, Social Preview, Broken Link, Image Audit, Resource, Sitemap, Tracking, Accessibility; toàn bộ DATA còn lại; Ads Inspector cơ bản, HTML Cleaner, GA4 Debugger cơ bản, Article Compare; side panel và context menu.

**Gate:** không trùng engine JSON/SEO/tracking, có export và privacy checks, không báo kết quả suy đoán là dữ liệu xác thực.

### Giai đoạn 3 — Công cụ nâng cao (P3)

Prototype Request Monitor nâng cao, Mock API, Request Header, Performance Monitor, device emulation nâng cao, Ads/GA4 deep debugging, Live JS nếu khả thi. Mỗi prototype cần tài liệu giới hạn, quyền, khả năng phát hành, test case và quyết định go/no-go. Không đưa tính năng không khả thi vào production bằng workaround vi phạm chính sách.

## 9. Kiểm thử và nghiệm thu

### 9.1. Ma trận kiểm thử tối thiểu

| Mã | Tình huống | Kết quả mong đợi |
|---|---|---|
| QA-01 | Cài mới / nâng cấp từ version hiện tại | Build chạy; cấu hình cũ migrate hoặc giữ nguyên; 5 tool cũ không hồi quy |
| QA-02 | Mở popup, search tiếng Việt không dấu, đổi ngôn ngữ | Kết quả đúng; chuỗi UI không thiếu; favorites lưu đúng |
| QA-03 | Từ chối optional permission | Tool báo lý do và fallback nếu có, extension vẫn hoạt động |
| QA-04 | Trang chrome://, edge://, store, file chưa cấp quyền | Thông báo unsupported; không lỗi uncaught |
| QA-05 | Inspector bật/tắt 10 lần, Esc, chuyển tab, reload | Không trùng host/listener; không còn phiên rác |
| QA-06 | Scroll/zoom, DPR khác nhau, sticky, transformed element | Overlay và đo kích thước đúng trong giới hạn công bố |
| QA-07 | iframe cùng/khác origin, Shadow DOM mở/đóng | Xử lý phần hỗ trợ, ghi rõ phần không truy cập được |
| QA-08 | Live CSS áp dụng và reset | CSS test được xóa, stylesheet gốc không thay đổi |
| QA-09 | CORS/header/blocker: bật trên tab A, tab B không chọn | Không tác động ngoài scope; rule sạch sau stop/tab close |
| QA-10 | API/JSON/regex input lỗi, response lớn/timeout | Báo lỗi, cancel, UI không treo, không leak secret |
| QA-11 | Cache/Storage clear | Có xác nhận và chỉ xóa phạm vi/loại được hỗ trợ và đã chọn |
| QA-12 | Trang báo có caption, iframe, ảnh lazy, p rỗng, ad sau p7 | Paragraph numbering đúng theo mode; media phân loại đúng |
| QA-13 | GPT filled/unfilled/không có event, CSS hidden | Trạng thái phân phối và hiển thị độc lập, unknown đúng |
| QA-14 | GA4 event gửi trùng hoặc không có event | Có bằng chứng/dấu hiệu; không kết luận quá dữ liệu |
| QA-15 | SEO thiếu meta/schema sai/link 403 | Cảnh báo đúng; 403 không tự coi là 404 |
| QA-16 | Screenshot trang dài, lỗi giữa chừng | Khôi phục scroll/style; thông báo lỗi; giới hạn bộ nhớ |
| QA-17 | Worker bị suspend/restart, tab đóng | Khôi phục state phù hợp hoặc dọn phiên an toàn |
| QA-18 | Export/import cấu hình, log có token | Schema validation; secret không xuất mặc định |
| QA-19 | Chrome và Edge stable mục tiêu | Chức năng cốt lõi tương thích; khác biệt được ghi rõ |
| QA-20 | Trang SPA thay route, DOM thay đổi liên tục | Dữ liệu cập nhật hoặc báo stale; không leak observer |

### 9.2. Definition of Done cho từng module

- UI đủ trạng thái, i18n VI/EN, keyboard accessibility.
- Đúng scope, quyền tối thiểu, cleanup và xử lý lỗi.
- Có unit test cho logic, integration/E2E hoặc checklist manual có bằng chứng cho browser API không mô phỏng được.
- Không có lỗi TypeScript/lint/build do module mới, không làm hỏng tính năng cũ.
- Có hướng dẫn sử dụng, giới hạn, dữ liệu lưu và quyền cần thiết.
- Không đưa mock data vào UI production như kết quả thật; không đánh dấu DONE nếu chưa chạy kiểm thử.

## 10. Deliverables

Repository source đầy đủ; manifest và build scripts; extension build dạng thư mục load unpacked và ZIP nếu phù hợp; README cài đặt/sử dụng; danh mục chức năng và quyền; test fixtures/test report; changelog; known limitations; privacy policy draft nếu phát hành store. Không đưa secret, token, nội dung trang thật nhạy cảm vào repository hoặc fixture.

Với dự án mới, lệnh đề xuất: `npm ci`, `npm run dev`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, `npm run test:e2e`. Developer phải tạo scripts tương ứng hoặc dùng lệnh thật của repository; không khẳng định lệnh đã có. Load unpacked tại `chrome://extensions` hoặc `edge://extensions` bằng thư mục output thực tế của build.

## 11. Hướng dẫn giao việc cho AI coding agent

Sử dụng nguyên văn yêu cầu dưới đây cùng tài liệu này và repository Dev Workbench:

> Bạn là senior frontend engineer có kinh nghiệm Chrome/Edge Extension Manifest V3. Hãy triển khai Dev Workbench theo tài liệu này. Trước tiên đọc toàn bộ repository, xác định stack, cấu trúc, manifest, quyền và trạng thái thực tế của 5 công cụ hiện có. Chạy build/test baseline nếu môi trường cho phép. Lập mapping yêu cầu → file/module → trạng thái (existing/partial/planned/blocked), ghi rõ điểm chưa xác minh. Không viết lại toàn bộ dự án hoặc làm mất tính năng hiện có.
>
> Bắt đầu Giai đoạn 0, sau đó triển khai Giai đoạn 1 theo thứ tự. Mỗi module độc lập, tái sử dụng core, UI theo thiết kế hiện có, xử lý local, quyền tối thiểu, có cleanup và test. Không triển khai toàn bộ danh mục cùng lúc bằng mã giả. Không tự bổ sung backend, đăng nhập, analytics hoặc cloud sync. Nếu API không khả thi hoặc vi phạm chính sách, ghi blocker và đưa fallback được hỗ trợ. Đối chiếu tài liệu chính thức của Chrome/Edge cho API có thể thay đổi.
>
> Sau mỗi nhóm thay đổi, chạy các lệnh kiểm tra thật, ghi kết quả thực tế, file đã sửa, test chưa chạy, lỗi còn lại và hướng dẫn load extension để kiểm thử. Cập nhật checklist trạng thái; không đánh dấu hoàn thành khi chưa có bằng chứng. Ưu tiên sản phẩm chạy được hơn số lượng chức năng. Không hỏi lại những yêu cầu đã có trong tài liệu; nếu thiếu chi tiết không chặn triển khai, chọn phương án bảo thủ và ghi rõ giả định.

### Mẫu báo cáo sau mỗi đợt code

```markdown
## Đợt triển khai
- Module / ID:
- Yêu cầu đã hoàn thành:
- File thêm/sửa:
- Quyền mới và lý do:
- Lệnh build/test đã chạy + kết quả thật:
- Kiểm thử thủ công và môi trường:
- Hạn chế / blocker / giả định:
- Trạng thái: DONE / PARTIAL / BLOCKED / PLANNED
- Ghi toàn bộ logic hiện tại vào file md riêng trong thư mục docs để nâng cấp về sau.
- Hạng mục tiếp theo:
```

## 12. Nguồn tham chiếu kỹ thuật cần kiểm tra khi triển khai

Các link dưới đây là điểm bắt đầu tra cứu, chưa được kiểm tra trực tuyến trong lúc soạn tài liệu này:

- Chrome Extensions: https://developer.chrome.com/docs/extensions/
- Manifest: https://developer.chrome.com/docs/extensions/reference/manifest
- API reference: https://developer.chrome.com/docs/extensions/reference/api
- Microsoft Edge Extensions: https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/
- Chrome Web Store policies: https://developer.chrome.com/docs/webstore/program-policies/
- Google Publisher Tag: https://developers.google.com/publisher-tag/reference
- Web Vitals: https://web.dev/articles/vitals
- WCAG: https://www.w3.org/WAI/standards-guidelines/wcag/

## 13. Những điểm chưa xác nhận

Chưa có source code hiện tại, manifest, framework, phiên bản trình duyệt mục tiêu, kết quả build/test hoặc cơ chế thực thi của 5 công cụ cũ. Kiến trúc, độ ưu tiên, ngưỡng hiệu năng, schema, preset và quyền trong tài liệu là đề xuất để bắt đầu; cần audit repository trước khi quyết định cuối cùng. Tài liệu này là đầu bài triển khai, không phải extension đã code xong. Các module network/debugger/Live JS cần xác minh chính sách và khả năng API hiện hành trước khi triển khai hoặc phát hành.

## 14. Danh sách app chưa triển khai và quyết định làm tiếp

Danh sách dưới đây ghi lại quyết định triển khai. 34 công cụ được bổ sung vào catalog sau Live JS Editor và dùng popup Việt–Anh. Theo dõi phạm vi và kết quả kiểm thử trong [báo cáo triển khai](workbench-implementation.md).

Kết quả lựa chọn ngày 11/12/2026: 35 mục Cần làm, 3 mục Không cần làm, 0 mục Để sau. Các dòng quyết định thể hiện phạm vi đã chọn. Giữ ưu tiên popup hoặc bảng nổi ngay trên tab hiện tại khi chức năng cho phép.

| ID | App hoặc phần chưa làm | Ưu tiên | Tính năng dự kiến | Quyết định |
|---|---|---|---|---|
| CSS-04 | [Live JS Editor](live-js-editor.md) | P3 | Thử JavaScript cục bộ trên trang kiểm thử. Chỉ nghiên cứu khả thi sau khi đối chiếu CSP và chính sách Manifest V3. Phần Live CSS đã có. | Cần làm · Đã có triển khai |
| NET-02 | [API Tester](api-tester.md) | P2 | GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS, query, header, body, timeout, cancel, status, thời gian, response text/JSON; credential mặc định không gửi; xác nhận request có khả năng thay đổi dữ liệu | Cần làm · Đã có triển khai |
| NET-04 | Request Monitor | P3 | Ghi request từ thời điểm bắt đầu monitor; URL, method, status, duration, type, lỗi; lọc và export đã che dữ liệu nhạy cảm; body chỉ khi cơ chế được cấp quyền hỗ trợ | Không cần làm |
| NET-05 | [Console Monitor](console-monitor.md) | P2 | Thu thập lỗi JS, unhandled rejection và warning sau khi bật; phân biệt page/iframe; không hứa lấy đủ console lịch sử hoặc mọi worker | Cần làm · Đã có triển khai |
| NET-08 | Request Header | P3 | Quản lý rule header được API cho phép, preview scope, enable/disable, xóa rule; không lưu secret trong cấu hình export | Không cần làm |
| NET-09 | User Agent Switcher | P2 | Preset UA, reset, phạm vi rõ ràng; thông báo UA header không đồng nghĩa giả lập đầy đủ UA Client Hints hoặc thiết bị | Không cần làm |
| NET-10 | [Network Blocker](network-blocker.md) | P2 | Chặn tài nguyên test theo rule URL/type và phạm vi đã chọn; đếm match nếu có dữ liệu; reset sạch | Cần làm · Đã có triển khai |
| NET-11 | [Redirect Checker](redirect-checker.md) | P2 | Hiển thị chuỗi redirect quan sát được và status; không tự suy diễn redirect không quan sát được | Cần làm · Đã có triển khai |
| NET-12 | [Technology Detector](technology-detector.md) | P2 | Nhận diện dấu hiệu React/Vue/jQuery/Bootstrap/GA4/GTM; kèm mức tin cậy, nguồn bằng chứng | Cần làm · Đã có triển khai |
| NET-13 | [Mock API](mock-api.md) | P3 | Prototype response giả lập trên website được phép kiểm thử; match URL/method, body/status/delay, nút reset; phân biệt mock fetch/XHR với interception cấp network; không hứa hỗ trợ mọi request | Cần làm · Đã có triển khai |
| SEO-02 | [SEO Audit](seo-audit.md) | P2 | Tổng hợp metadata, heading, canonical, indexability signals; không khẳng định Google đã index chỉ từ HTML | Cần làm · Đã có triển khai |
| SEO-03 | [Heading Inspector](heading-inspector.md) | P2 | Cây H1–H6, thứ tự DOM, highlight, cảnh báo cấp heading nhảy bất thường | Cần làm · Đã có triển khai |
| SEO-04 | [Schema Inspector](schema-inspector.md) | P2 | Trích JSON-LD, parse từng block, hiển thị Article/NewsArticle và field; phân biệt hợp lệ JSON với đủ điều kiện rich results | Cần làm · Đã có triển khai |
| SEO-05 | [Social Preview](social-preview.md) | P2 | Mô phỏng thẻ chia sẻ Facebook/Zalo/X bằng metadata quan sát được, ghi rõ không bảo đảm giống kết quả thực tế | Cần làm · Đã có triển khai |
| SEO-06 | [Broken Link Checker](broken-link-checker.md) | P2 | Kiểm tra URL HTTP(S), loại trùng, giới hạn song song, timeout, cancel; 401/403/429/timeout là không xác minh được, không mặc định coi là link hỏng | Cần làm · Đã có triển khai |
| SEO-07 | [Image Audit](image-audit.md) | P2 | Ảnh lỗi, thiếu alt, src/currentSrc, natural/rendered dimensions, lazy-load, tỷ lệ; dung lượng chỉ báo khi có dữ liệu đáng tin cậy | Cần làm · Đã có triển khai |
| SEO-08 | [Performance Monitor](performance-monitor.md) | P3 | Quan sát LCP, CLS, INP khi có dữ liệu; dùng PerformanceObserver hoặc thư viện phù hợp; ghi thời điểm đo; không thay thế CrUX/Lighthouse | Cần làm · Đã có triển khai |
| SEO-09 | [Resource Analyzer](resource-analyzer.md) | P2 | Thống kê CSS, JS, ảnh, font, thời gian và kích thước nếu Resource Timing cung cấp; đánh dấu cross-origin thiếu dữ liệu | Cần làm · Đã có triển khai |
| SEO-10 | [Sitemap Checker](sitemap-checker.md) | P2 | Đọc robots.txt, sitemap.xml hoặc sitemap URL khai báo; hỗ trợ sitemap index, giới hạn số URL và hủy | Cần làm · Đã có triển khai |
| SEO-11 | [Tracking Inspector](tracking-inspector.md) | P2 | Nhận diện GA4/GTM/Meta Pixel; hiển thị request quan sát được và ID; không xác nhận dữ liệu đã được xử lý trên hệ thống analytics | Cần làm · Đã có triển khai |
| SEO-12 | [Accessibility Checker](accessibility-checker.md) | P2 | Kiểm tra tự động alt, label, name, heading, contrast và lỗi phổ biến; xuất danh sách vấn đề, không chứng nhận tuân thủ đầy đủ WCAG | Cần làm · Đã có triển khai |
| DATA-02 | [HTML Formatter](html-formatter.md) | P2 | Format/minify không làm đổi nội dung text; chế độ làm sạch tách riêng | Cần làm · Đã có triển khai |
| DATA-03 | [CSS Formatter](css-formatter.md) | P2 | Format/minify CSS, báo lỗi cú pháp khi parser hỗ trợ | Cần làm · Đã có triển khai |
| DATA-04 | [Base64](base64.md) | P2 | Encode/decode UTF-8 và file, báo chuỗi lỗi | Cần làm · Đã có triển khai |
| DATA-05 | [URL Encoder](url-encoder.md) | P2 | Encode/decode URL/component, xử lý Unicode | Cần làm · Đã có triển khai |
| DATA-06 | [Timestamp](timestamp.md) | P2 | Unix giây/millisecond ↔ ISO/date, lựa chọn timezone, phân biệt đơn vị | Cần làm · Đã có triển khai |
| DATA-07 | [Diff Checker](diff-checker.md) | P2 | So sánh 2 đoạn text/code theo dòng, highlight thêm/xóa, tùy chọn whitespace | Cần làm · Đã có triển khai |
| DATA-08 | [Regex Tester](regex-tester.md) | P2 | Pattern/flags, match/group, replace preview; chạy worker có timeout để tránh treo UI | Cần làm · Đã có triển khai |
| DATA-09 | [UUID Generator](uuid-generator.md) | P2 | UUID v4 bằng crypto.randomUUID, tạo nhiều giá trị | Cần làm · Đã có triển khai |
| DATA-10 | [Text Converter](text-converter.md) | P2 | camelCase, PascalCase, snake_case, kebab-case, upper/lowercase | Cần làm · Đã có triển khai |
| DATA-11 | [Data Converter](data-converter.md) | P2 | JSON ↔ CSV ↔ XML cho cấu trúc được hỗ trợ; quy tắc nested/array rõ ràng, báo chuyển đổi mất dữ liệu | Cần làm · Đã có triển khai |
| DATA-12 | [CSS Unit Converter](css-unit-converter.md) | P2 | px/rem/em/vw/vh; người dùng nhập root font, parent font, viewport; hiển thị giả định | Cần làm · Đã có triển khai |
| DATA-13 | [QR Code Generator](qr-code-generator.md) | P2 | Tạo QR từ text/URL local, tải PNG/SVG | Cần làm · Đã có triển khai |
| DATA-14 | [JWT Decoder](jwt-decoder.md) | P2 | Decode header/payload local; cảnh báo decode không phải verify chữ ký; không lưu hoặc gửi token | Cần làm · Đã có triển khai |
| NEWS-02 | [Ads Inspector](ads-inspector.md) | P2/P3 | Tìm slot và kích thước, ad unit nếu SDK cung cấp, trạng thái render/empty từ sự kiện quan sát được, CSS ẩn/che, vị trí trong bài; hỗ trợ GPT trước; phân biệt unknown, filled, unfilled, blocked/hidden nghi ngờ | Cần làm · Đã có triển khai |
| NEWS-05 | [HTML Cleaner](html-cleaner.md) | P2 | Preview trước/sau, loại thẻ/thuộc tính không cần, HTML từ Word, script, event handler; tùy chọn bảo toàn iframe/ảnh hợp lệ; base64 chỉ loại hoặc báo cáo theo lựa chọn; không tự sửa CMS | Cần làm · Đã có triển khai |
| NEWS-06 | [GA4 Debugger](ga4-debugger.md) | P2/P3 | Theo dõi Measurement ID, event page_view/session_start/user_engagement/scroll/click nếu quan sát được, timestamp, dấu hiệu gửi trùng; che thông tin nhận dạng, không gọi Data API chỉ để đo tracking phía client | Cần làm · Đã có triển khai |
| NEWS-07 | [Article Compare](article-compare.md) | P2 | Hai bài nguồn/đích, so sánh title/sapo/content/author/media; normalize text và URL có kiểm soát, hiển thị diff, báo field thiếu; không thay thế kết luận QA thủ công | Cần làm · Đã có triển khai |

Side panel, context menu và giả lập thiết bị nâng cao là hạng mục giao diện hoặc mở rộng của công cụ hiện có. Chúng được theo dõi ở Mục 8.
