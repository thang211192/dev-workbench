# Kiểm tra phần tử / Element Inspector

Mở công cụ từ popup trên trang HTTP/HTTPS. Rê chuột để xem vùng đánh dấu, bấm để khóa phần tử hoặc dùng Tab đến phần tử tương tác được rồi Enter. **Chọn lại** mở một lượt chọn mới. Công cụ hiển thị tag, id, lớp, kích thước theo CSS px, selector và một tập thuộc tính computed style, gồm width, height, margin, padding và border. Các nút sao chép lần lượt ghi selector, outerHTML hoặc CSS của phần tử vào clipboard.

`popup.js` dùng `workbench-tab.js` để kiểm tra tab và chèn hàm từ `element-inspector.js` vào khung chính trong isolated world bằng `chrome.scripting.executeScript`. Công cụ dùng bounding client rect nên kích thước hiển thị tính cả transform. Selector dùng ID duy nhất nếu có hoặc đường dẫn DOM theo thứ tự con, rồi đếm kết quả khớp trong tài liệu. CSS sao chép là snapshot của các thuộc tính được liệt kê. Iframe và Shadow DOM của trang nằm ngoài phạm vi đọc chi tiết.

Highlight và bảng điều khiển dùng Shadow DOM. Vẽ gộp theo animation frame. Scroll, resize, resize của phần tử và thay đổi DOM giúp cập nhật phần tử đang khóa. Esc, nút Dừng, mở lại, chuyển tab, pagehide hoặc gỡ host sẽ hủy listener, observer và frame đã lên lịch. Nội dung trang chỉ ở bộ nhớ phiên và clipboard khi người dùng yêu cầu. Không có quyền manifest mới.

Browser smoke test kiểm tra launch, rê và khóa phần tử, selector và Esc ở cả hai ngôn ngữ. Các trường hợp còn lại gồm clipboard, DPR/zoom khác nhau, iframe/Shadow DOM và kiểm tra focus thủ công.
