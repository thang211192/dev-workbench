const field = (key, vi, en, type = "text", value = "", choices) => ({ key, vi, en, type, value, choices });
const choice = (key, vi, en, value, choices) => field(key, vi, en, "select", value, choices);
const raw = values => values.map(value => [value, value, value]);
const input = field("input", "Dữ liệu đầu vào", "Input", "textarea");
const url = field("url", "URL HTTP(S)", "HTTP(S) URL", "url");
const method = choice("method", "Phương thức", "Method", "GET", raw(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]));
const compact = choice("mode", "Thao tác", "Operation", "format", [
  ["format", "Định dạng", "Format"], ["minify", "Rút gọn", "Minify"]
]);
const codecModes = [["encode", "Mã hóa", "Encode"], ["decode", "Giải mã", "Decode"]];
const unitOptions = raw(["px", "rem", "em", "vw", "vh"]);
const tableOptions = raw(["JSON", "CSV", "XML"]);

export const extraFields = {
  "NET-02": [url, method, field("query", "Tham số query (key=value&…)", "Query parameters (key=value&…)"),
    field("headers", "Header (Tên: giá trị, mỗi dòng một cặp)", "Headers (Name: value, one per line)", "textarea"),
    field("body", "Nội dung yêu cầu", "Request body", "textarea"), field("timeout", "Thời gian chờ (ms)", "Timeout (ms)", "number", "8000")],
  "NET-10": [field("filter", "Bộ lọc URL DNR, ví dụ ||example.com^", "DNR URL filter, e.g. ||example.com^"),
    choice("type", "Loại tài nguyên", "Resource type", "all", [
      ["all", "Mọi loại liệt kê bên dưới", "All listed types"], ["script", "Tập lệnh", "Script"], ["image", "Ảnh", "Image"],
      ["stylesheet", "Bảng kiểu", "Stylesheet"], ["font", "Phông chữ", "Font"], ["media", "Đa phương tiện", "Media"],
      ["xmlhttprequest", "Fetch/XHR", "Fetch/XHR"], ["sub_frame", "Khung con", "Subframe"]
    ])],
  "NET-11": [url],
  "NET-13": [url, method, field("status", "Mã phản hồi", "Response status", "number", "200"),
    field("contentType", "Kiểu nội dung (Content-Type)", "Content type (Content-Type)", "text", "application/json"),
    field("delay", "Độ trễ (ms)", "Delay (ms)", "number", "0"), field("body", "Nội dung phản hồi", "Response body", "textarea", "{}")],
  "SEO-10": [field("site", "URL website", "Website URL", "url"), field("sitemap", "Sitemap tùy chọn (URL hoặc đường dẫn)", "Optional sitemap (URL or path)")],
  "DATA-02": [compact, input],
  "DATA-03": [compact, input],
  "DATA-04": [choice("mode", "Thao tác", "Operation", "encode", codecModes), input,
    field("file", "Tệp đầu vào tùy chọn", "Optional input file", "file")],
  "DATA-05": [choice("mode", "Thao tác", "Operation", "encode", codecModes),
    choice("type", "Phạm vi", "Scope", "component", [["component", "Thành phần URL", "URL component"], ["url", "URL đầy đủ", "Full URL"]]), input],
  "DATA-06": [field("input", "Giá trị thời gian", "Time value"),
    choice("unit", "Đơn vị đầu vào", "Input unit", "seconds", [
      ["seconds", "Unix giây", "Unix seconds"], ["milliseconds", "Unix mili giây", "Unix milliseconds"], ["iso", "ISO kèm độ lệch hoặc ngày UTC", "ISO with offset or UTC date"]
    ]), field("zone", "Múi giờ IANA (trống dùng giờ máy)", "IANA time zone (blank uses system time)")],
  "DATA-07": [field("input", "Văn bản gốc", "Original text", "textarea"), field("target", "Văn bản mới", "Updated text", "textarea"),
    field("ignore", "Bỏ qua khoảng trắng đầu và cuối dòng", "Ignore leading and trailing whitespace", "checkbox")],
  "DATA-08": [field("pattern", "Biểu thức", "Pattern"), field("flags", "Cờ regex", "Regex flags", "text", "g"),
    input, field("replacement", "Văn bản thay thế", "Replacement")],
  "DATA-09": [field("count", "Số UUID (1–500)", "UUID count (1–500)", "number", "1")],
  "DATA-10": [choice("mode", "Kiểu đầu ra", "Output style", "camel", [
    ["camel", "camelCase", "camelCase"], ["pascal", "PascalCase", "PascalCase"], ["snake", "snake_case", "snake_case"],
    ["kebab", "kebab-case", "kebab-case"], ["upper", "CHỮ HOA", "UPPERCASE"], ["lower", "chữ thường", "lowercase"]
  ]), input],
  "DATA-11": [choice("from", "Nguồn", "From", "JSON", tableOptions), choice("to", "Đích", "To", "CSV", tableOptions), input],
  "DATA-12": [field("value", "Giá trị", "Value", "number", "16"),
    choice("from", "Đơn vị nguồn", "From unit", "px", unitOptions), choice("to", "Đơn vị đích", "To unit", "rem", unitOptions),
    field("root", "Cỡ chữ root (px)", "Root font size (px)", "number", "16"),
    field("parent", "Cỡ chữ tham chiếu cho em (px)", "Reference font size for em (px)", "number", "16"),
    field("width", "Chiều rộng viewport (px)", "Viewport width (px)", "number", "1280"),
    field("height", "Chiều cao viewport (px)", "Viewport height (px)", "number", "720")],
  "DATA-13": [input],
  "DATA-14": [field("input", "JWT gồm ba phần", "Three-part JWT", "textarea")],
  "DATA-15": [choice("type", "Loại mã", "Code type", "css", [
    ["css", "CSS", "CSS"], ["js", "JavaScript", "JavaScript"]
  ]),
    field("input", "Mã nguồn hoặc URL CSS/JS", "Source code or CSS/JS URL", "textarea")],
  "NEWS-05": [input, field("images", "Giữ ảnh hợp lệ", "Keep valid images", "checkbox", true),
    field("frames", "Giữ iframe HTTP(S) có sandbox", "Keep sandboxed HTTP(S) iframes", "checkbox"),
    field("removeEmbedded", "Xóa ảnh base64 thay vì chỉ báo cáo", "Remove base64 images instead of reporting them", "checkbox", true)],
  "NEWS-07": [field("url", "URL bài nguồn", "Source article URL", "url"), field("target", "URL bài đích", "Target article URL", "url")]
};

export const extraNotes = {
  "NET-02": ["Bỏ cookie và thông tin xác thực tự động. Chỉ gửi các header nhập tay được trình duyệt hỗ trợ. Dừng khi gặp redirect.", "Omits automatic credentials and cookies. Sends manually entered headers the browser supports. Stops at redirects."],
  "NET-05": ["Chỉ ghi lỗi và cảnh báo mới trong các khung truy cập được. Tin nhắn có thể chứa dữ liệu của trang và chỉ giữ trong bộ nhớ khung.", "Records new errors and warnings in accessible frames. Messages may contain page data and are kept in frame memory."],
  "NET-10": ["Phạm vi là tab này, hostname khởi tạo và loại tài nguyên đã chọn. Đọc kết quả để xem số lượt khớp trình duyệt cung cấp.", "Scope is this tab, its initiating hostname and the selected resource types. Read results for any match count the browser provides."],
  "NET-11": ["Quyền tùy chọn cho phép ghi từng bước chuyển hướng. Nếu thiếu quyền, chỉ hiển thị phản hồi cuối và URL ban đầu.", "Optional permission enables per-hop capture. Without it, the tool shows the final response and starting URL."],
  "NET-13": ["Prototype cho trang được phép kiểm thử. Chỉ fetch trong khung chính, khớp URL đầy đủ và phương thức. Dừng để khôi phục.", "Prototype for an authorized test page. Applies to main-frame fetch, matching the full URL and method. Stop to restore."],
  "SEO-02": ["Các tín hiệu lấy từ HTML hiện tại. Trạng thái lập chỉ mục thực tế cần xác minh riêng.", "Signals come from the current HTML. Verify actual search indexing separately."],
  "SEO-04": ["Kết quả kiểm tra cú pháp JSON. Điều kiện rich results cần kiểm tra riêng.", "Results describe JSON syntax. Rich-result eligibility requires a separate check."],
  "SEO-05": ["Thẻ mô phỏng từ metadata của trang. Nền tảng có thể hiển thị khác.", "Cards simulate page metadata. Platforms may render differently."],
  "SEO-06": ["Tối đa 50 URL duy nhất, 4 yêu cầu song song. 404/410 được đánh dấu hỏng. Các phản hồi bị chặn hoặc hết thời gian là chưa xác minh.", "Checks up to 50 unique URLs with four concurrent requests. Marks 404/410 broken. Blocked responses and timeouts are unverified."],
  "SEO-08": ["Đo từ dữ liệu trình duyệt còn lưu và sự kiện mới. INP là ước lượng trong phiên, không thay thế CrUX hoặc Lighthouse.", "Uses buffered browser entries and new observations. Session INP is an estimate and cannot replace CrUX or Lighthouse."],
  "SEO-09": ["Hiển thị tối đa 500 mục Resource Timing. null là số liệu không có hoặc bị giới hạn.", "Shows up to 500 Resource Timing entries. Null indicates unavailable or restricted data."],
  "SEO-10": ["Duyệt tối đa 10 tệp và 500 URL. Tệp vượt giới hạn hoặc XML lỗi được ghi trong kết quả.", "Scans up to 10 files and 500 URLs. Oversize files and XML errors appear in the results."],
  "SEO-11": ["Đọc dấu hiệu thẻ và Resource Timing. Báo cáo chỉ cho biết tín hiệu thấy trong trình duyệt.", "Reads tag evidence and Resource Timing. Results describe signals visible in the browser."],
  "SEO-12": ["Quét tự động bằng axe-core. Kết quả cần được đối chiếu bằng kiểm thử thủ công.", "Runs axe-core automated rules. Review findings alongside manual accessibility testing."],
  "DATA-02": ["Chỉ thay đổi khoảng trắng giữa các thuộc tính để bảo toàn nội dung text.", "Only changes spacing between attributes to preserve text content."],
  "DATA-04": ["Có thể tải đầu ra đã giải mã dưới dạng tệp nhị phân. Tệp đầu vào tối đa 4 MiB.", "Decoded output is available as a binary file. Input files are limited to 4 MiB."],
  "DATA-06": ["Ngày YYYY-MM-DD dùng UTC. ISO có giờ phải có Z hoặc độ lệch. Múi giờ IANA dùng để hiển thị.", "A YYYY-MM-DD date uses UTC. An ISO time requires Z or an offset. IANA zones control display."],
  "DATA-08": ["Chạy trong worker với giới hạn 1 giây. Hiển thị tối đa 1.000 kết quả.", "Runs in a worker with a one-second limit. Shows up to 1,000 matches."],
  "DATA-11": ["Chỉ hỗ trợ bảng phẳng có các cột giống nhau. CSV và XML lưu giá trị dưới dạng chữ, nên kiểu và null có thể bị mất.", "Supports flat tables with the same columns in every row. CSV and XML store text, so types and null may be lost."],
  "DATA-14": ["Giải mã cục bộ. Hãy dùng trình xác minh chữ ký riêng để kiểm tra tính xác thực.", "Decodes locally. Use a signature verifier to establish authenticity."],
  "NEWS-02": ["Kết quả render GPT chỉ có sau khi bắt đầu quan sát. Trạng thái ẩn chỉ là dấu hiệu CSS.", "GPT render results are available after observation starts. Hidden status is a CSS signal."],
  "NEWS-05": ["Xem đầu vào và đầu ra dưới dạng mã nguồn. Không có thay đổi trên CMS.", "Shows input and output as source text. The CMS is never modified."],
  "NEWS-06": ["Đọc GA4 g/collect còn trong Resource Timing. Tham số nhận dạng và sự kiện tùy chỉnh được ẩn. Sự kiện cùng ID trong 1 giây chỉ là dấu hiệu trùng.", "Reads GA4 g/collect entries retained by Resource Timing. Identification parameters and custom events are hidden. A matching event within one second is only a duplicate signal."],
  "NEWS-07": ["So sánh HTML tải về. Dữ liệu dựng bằng JavaScript có thể thiếu. Kiểm tra lại các khác biệt trong QA.", "Compares fetched HTML. JavaScript-rendered data may be missing. Review differences as part of QA."]
};

export const extraExamples = {
  "DATA-02": { input: '<a href="/example" title="Example">Text</a>' },
  "DATA-03": { input: ".card{color:#333;margin:1rem 0}" },
  "DATA-04": { input: "Tiếng Việt" },
  "DATA-05": { input: "Tiếng Việt & English" },
  "DATA-06": { input: "0", zone: "Asia/Ho_Chi_Minh" },
  "DATA-07": { input: "alpha\nbeta\n", target: "alpha\ngamma\n" },
  "DATA-08": { pattern: "(\\w+)@(\\w+)", input: "hello@example", replacement: "$2/$1" },
  "DATA-09": { count: "3" },
  "DATA-10": { input: "Dev Workbench" },
  "DATA-11": { input: '[{"name":"Example","count":3}]' },
  "DATA-12": { value: "24" },
  "DATA-13": { input: "https://example.com/" },
  "DATA-14": { input: "eyJhbGciOiJub25lIn0.eyJzdWIiOiJleGFtcGxlIn0." }
};
