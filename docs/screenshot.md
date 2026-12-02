# Chụp màn hình và chú thích

## Điểm vào và các file

- [popup.html](../popup.html) mở công cụ từ danh sách. [popup.js](../popup.js) chỉ chèn `startScreenshotCapture()` vào tab HTTP/HTTPS đang hoạt động (bấm lại khi đang mở thì đóng popup). Quyền `activeTab`, `scripting` và `clipboardWrite` nằm trong [manifest.json](../manifest.json).
- [screenshot-overlay.js](../screenshot-overlay.js) chứa toàn bộ giao diện chụp trên trang (shadow DOM đóng): thanh công cụ nổi, vùng chọn, thanh thao tác và việc mở trình chỉnh sửa. Hàm phải tự chứa vì `executeScript` chỉ tuần tự hóa chính hàm đó.
- [background.js](../background.js) nhận thông điệp `dev-workbench-capture` từ trang và trả PNG của tab hiện tại bằng `captureVisibleTab()`. Chỉ nhận thông điệp từ chính tiện ích.
- [screenshot.html](../screenshot.html), [screenshot.css](../screenshot.css) và [screenshot.js](../screenshot.js) là trình chỉnh sửa: canvas, chú thích và xuất ảnh. Iframe của tiện ích cách ly nội dung canvas với trang web và yêu cầu tính năng `clipboard-write`.

## Thanh công cụ chụp trên trang

Bấm thẻ **Chụp màn hình** sẽ hiện thanh nổi ở đầu trang với ba chế độ và nút đóng (Esc cũng đóng):

- **Chụp vùng** (mặc định): chụp tab, đóng băng ảnh làm nền tối, kéo chuột để chọn vùng. Chụp lại khi bấm lại chế độ này; kéo lại để chọn vùng khác, vùng dưới 4 px bị bỏ. Thanh thao tác hiện dưới vùng chọn (hoặc bên trong nếu sát đáy): **Sao chép** (PNG vào clipboard rồi đóng), **Lưu** (tải PNG rồi đóng), **Đánh dấu ảnh** (mở trình chỉnh sửa với vùng đã cắt). Cuộn chuột bị chặn khi đang chọn để ảnh đóng băng khớp với trang.
- **Chụp màn hình hiển thị**: mở trình chỉnh sửa với toàn bộ phần đang nhìn thấy.
- **Chụp toàn trang**: xem phần dưới.

Tỉ lệ cắt lấy từ chiều rộng ảnh chụp chia cho `innerWidth`, nên đúng cả khi trình duyệt phóng to/thu nhỏ hoặc màn hình có tỉ lệ hiển thị khác 100%. Lớp phủ được tạo ở trạng thái ẩn nên lần chụp đầu không phải chờ vẽ lại, và **Chụp màn hình hiển thị** dùng lại ảnh đã đóng băng thay vì chụp lần hai (Chrome giới hạn khoảng hai lần chụp mỗi giây). Ảnh được giải mã bằng `createImageBitmap` thay vì `fetch()` hay `<img>` để CSP của trang không chặn. Thông báo trạng thái và nhãn có đủ tiếng Việt và tiếng Anh.

## Chụp toàn trang

- Thanh công cụ ẩn đi, trang được cuộn từng khung, mỗi khung chụp qua background và ghép trên canvas theo vị trí cuộn thật.
- Thanh cuộn của trang được ẩn tạm để không lặp lại trong từng khung. Sau khung đầu tiên, các phần tử `fixed`/`sticky` bị ẩn tạm để thanh điều hướng không lặp lại. Khi xong hoặc lỗi, kiểu phần tử, hành vi cuộn và vị trí cuộn ban đầu được khôi phục.
- Chrome giới hạn khoảng hai lần chụp mỗi giây nên khoảng cách giữa các khung là khoảng 600 ms. Ảnh bị giới hạn 16.000 pixel chiều cao; trang dài hơn sẽ bị cắt ở mức này. Cần giữ nguyên tab nguồn trong lúc chụp. Các trang cuộn trong khung riêng (không phải cửa sổ chính) chỉ chụp được phần đang nhìn thấy.
- Kết quả mở trong trình chỉnh sửa để chú thích.

## Mở trình chỉnh sửa

1. Khi iframe báo sẵn sàng, script đối chiếu cửa sổ gửi và origin, rồi chuyển PNG cùng ngôn ngữ vào iframe bằng `postMessage` với origin cụ thể của tiện ích. Trình chỉnh sửa tạo `ImageBitmap` và giữ ảnh trong bộ nhớ. Nếu iframe không tải được, hộp thoại tự dọn sau năm giây.
2. Canvas dùng kích thước ảnh thật và CSS co ảnh cho vừa cửa sổ. Hàm `point()` đổi tọa độ chuột từ kích thước hiển thị sang pixel ảnh. Trình chỉnh sửa vào thẳng chế độ chú thích; việc chọn vùng đã làm ở bước chụp. Thanh công cụ chú thích nhỏ gọn nằm sát mép trên ảnh, cùng mép trái và cuộn theo ảnh; canvas chừa 36 px chiều cao cho thanh này.

## Chú thích và xuất ảnh

- Công cụ mũi tên dùng Pointer Events và pointer capture. Vị trí nhấn là đuôi, vị trí thả là đầu mũi tên. Bản xem trước cập nhật khi kéo. Đầu mũi tên và thân được vẽ theo vectơ hướng kéo. Thao tác kéo quá ngắn được bỏ qua.
- Ba công cụ khung hình **Hình chữ nhật**, **Hình tròn** và **Hình ôvan** vẽ viền rỗng (không tô nền) bằng cách kéo chéo, có bản xem trước khi kéo. Hình tròn luôn có tỉ lệ 1:1 theo cạnh dài hơn của vùng kéo. Khung dùng ô chọn màu riêng, mặc định đỏ, và bị bỏ qua nếu kéo quá ngắn.
- Công cụ **Làm mờ** kéo hình chữ nhật để pixelate vùng nhạy cảm (email, token, số điện thoại). Mỗi ô khối rộng khoảng 12 px hiển thị và được tính trung bình từ **ảnh gốc**, không phải từ canvas, nên xóa chú thích nằm dưới không làm lộ lại nội dung. Ảnh xuất ra chỉ chứa pixel đã ghép khối. Vùng nhỏ hơn 4 px bị bỏ; **Hoàn tác** gỡ được như chú thích khác. Công cụ không có ô màu.
- Ở chế độ văn bản, bấm vị trí cần đặt chữ để mở ô nhập ngay tại điểm đó trên canvas. Trình xử lý `pointerdown` chặn hành vi đổi focus mặc định trước khi đưa focus vào ô nhập. Enter hoặc rời ô nhập sẽ lưu, Esc hủy. Viền tương phản giúp chữ dễ đọc trên ảnh. Các icon chức năng có tooltip và nhãn truy cập bằng cả hai ngôn ngữ.
- Mũi tên và chữ dùng hai ô chọn màu riêng. Mỗi chú thích lưu màu và kích thước tại thời điểm tạo. **Hoàn tác** hoặc phím **Ctrl+Z** (**Cmd+Z** trên macOS) xóa chú thích cuối cùng; khi đang nhập chữ hoặc đang kéo, phím tắt không xử lý để ô nhập giữ thao tác hoàn tác riêng. Các chú thích tồn tại trong tab chỉnh sửa hiện tại.
- **Sao chép ảnh** ghi PNG của canvas vào clipboard thông qua `ClipboardItem` để dán vào ứng dụng chat. **Tải PNG** dùng cùng hàm kết xuất và tạo blob URL tạm để lưu file. Cả hai thao tác lưu nội dung đang nhập trước khi kết xuất. **Đóng** hoặc **Esc** trở lại trang nguồn. Nếu đang nhập chữ, Esc trước tiên sẽ hủy nhập.

## Kiểm tra khi nâng cấp

- Chụp vùng: kéo theo hai chiều, kéo ra ngoài biên trang và kiểm tra kích thước PNG (khớp vùng chọn nhân tỉ lệ hiển thị). Thử Sao chép, Lưu, Đánh dấu ảnh, chọn lại vùng và Esc.
- Chụp màn hình hiển thị và chụp toàn trang với trang ngắn, trang dài, trang có header cố định và trang vượt 16.000 pixel; kiểm tra không có đường nối, thanh cuộn hay header lặp, và vị trí cuộn được khôi phục.
- Vẽ khung chữ nhật, tròn, ôvan theo nhiều hướng kéo, đổi màu khung, hoàn tác và kiểm tra khung hiển thị đúng trong PNG.
- Làm mờ chữ nhỏ và chữ lớn, kiểm tra không đọc được nội dung gốc trong PNG xuất ra (cả khi đã vẽ mũi tên/khung chồng lên), hoàn tác và vùng sát biên ảnh.
- Vẽ mũi tên ở nhiều hướng, đổi màu, nhập chữ tại hai vị trí, hoàn tác, sao chép và tải PNG. Kiểm tra tọa độ khi CSS co canvas và dán ảnh vào ứng dụng hỗ trợ PNG.
- Kiểm tra nhập chữ bằng thao tác chuột và bàn phím của trình duyệt để xác nhận ô vẫn nhận focus sau khi thả chuột và Enter vẽ chữ vào ảnh.
- Kiểm tra hộp thoại mở ngay trên tab nguồn, ảnh không chứa hộp thoại, nút Đóng và Esc hoạt động, và thử một trang chặn iframe.
- Kiểm tra trạng thái lỗi, nhãn và hướng dẫn ở tiếng Việt lẫn tiếng Anh.
