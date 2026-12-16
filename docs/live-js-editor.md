# JavaScript trực tiếp / Live JS Editor (CSS-04 · JS)

## Cách dùng

Mở **JavaScript trực tiếp** trong nhóm HTML & CSS của popup. Bảng nằm ngay trong popup, không mở tab hay cửa sổ mới. Công cụ hiển thị origin và đường dẫn của tài liệu đích. Nhập đoạn mã rồi chọn **Chạy một lần**. Mã chạy một lần trong khung chính của tab hiện tại. Mục **Kết quả** hiển thị giá trị của biểu thức cuối, hoặc lỗi nếu đoạn mã báo lỗi. Muốn bỏ thay đổi DOM tạm thời thì tải lại trang.

Trình duyệt chỉ cho chạy khi người dùng đã bật **Allow User Scripts** (Cho phép tập lệnh người dùng) trong trang chi tiết tiện ích tại `edge://extensions` hoặc `chrome://extensions`. Nếu chưa bật, công cụ hướng dẫn bật tùy chọn này và khóa nút chạy. Không có tùy chọn này thì dùng Snippets trong DevTools.

## Cơ chế

- `live-js-editor.js` export `liveJsCopy` (nhãn VI/EN) và `setupLiveJsEditor(language)`. `popup.js` gắn vào catalog với ID `CSS-04-JS`.
- Khi mở, `activeWebTab()` trong `workbench-tab.js` chọn tab HTTP/HTTPS, loại trang store. `chrome.scripting.executeScript` đọc `location.href` để lấy `documentId` và xác nhận URL tài liệu trùng URL tab. Phiên chạy gắn với `{ tabId, documentIds: [documentId] }`. Khi trang đã tải lại hoặc điều hướng, lần chạy sau thất bại thay vì chạy trên tài liệu mới.
- Mã chạy qua `chrome.userScripts.execute` trong world `USER_SCRIPT`, tách khỏi world của trang và của content script. Không dùng `eval`, `new Function` hay nới CSP của extension. Mã được người dùng nhập trực tiếp, giới hạn 32.768 ký tự, không lưu và không tải từ xa.
- Edge 158 trả `result: null` và không có trường `error` khi đoạn mã ném lỗi, lỗi cú pháp hoặc trả promise bị từ chối. Vì vậy mỗi lần chạy gửi hai script trong cùng một lệnh: script mở đầu tạo phiên ghi lỗi trong `globalThis.__devWorkbenchLiveJs`, thêm listener `error` và `unhandledrejection`, rồi tới mã của người dùng. Lệnh thứ hai đọc tối đa năm lỗi khác nhau, gỡ listener và xóa biến phiên. Listener của lần chạy trước được gỡ trước khi tạo phiên mới.
- Có lỗi thì trạng thái là thất bại và **Kết quả** hiện "Đoạn mã báo lỗi:" kèm stack. Không có lỗi thì hiện giá trị của biểu thức cuối. Promise được chờ tới khi xong. Chuỗi và object được định dạng JSON, `undefined` hiện "Không có giá trị trả về". Giá trị không tuần tự hóa được dùng `String()`. Kết quả dài quá 4.000 ký tự bị rút gọn. `describeResult` là hàm thuần, có unit test.
- Kết quả và lỗi ghi bằng `textContent`, không chèn HTML.

## Quyền và dữ liệu

Dùng quyền `userScripts`, `scripting`, `activeTab` và quyền host hiện có. Không lưu mã, kết quả hay URL. Mã chạy với quyền của tài liệu trang, nên có thể đọc DOM, cookie không HttpOnly và gửi request như script của trang.

## Giới hạn

- Chỉ khung chính, không chạy trong iframe.
- Promise bị từ chối do biểu thức cuối trả về hiện `null`, không có lỗi kèm theo, vì trình duyệt không phát sự kiện cho promise đã được xử lý. Dùng `try/catch` trong đoạn mã để xem lỗi.
- Lỗi phát sinh muộn, ví dụ trong `setTimeout` chạy sau khi đã đọc kết quả, không được ghi nhận.
- Lỗi của chính trang xảy ra trong lúc chạy có thể bị ghi lẫn vào kết quả.
- World `USER_SCRIPT` không thấy biến JavaScript của trang, chỉ dùng chung DOM.

## Kiểm thử

- Unit: `tests/live-js.test.mjs` kiểm tra định dạng giá trị và giới hạn độ dài.
- Browser (`tests/workbench-browser.mjs`): VI/EN báo cần bật User Scripts và khóa nút chạy; sau khi bật trong hồ sơ tạm, chạy đoạn mã sửa DOM, hiển thị kết quả `"vi"`/`"en"`, không mở tab mới, hiển thị lỗi `throw`, và từ chối chạy sau khi trang tải lại. Edge 158 hiển thị công tắc là `fluent-switch` không có tên, nên test tìm theo dòng có tiêu đề "Allow User Scripts".
