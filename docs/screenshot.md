# Chụp màn hình và chú thích

## Điểm vào và các file

- [popup.html](../popup.html) mở công cụ từ danh sách. [popup.js](../popup.js) chỉ chèn `startScreenshotCapture()` vào tab HTTP/HTTPS đang hoạt động (bấm lại khi đang mở thì đóng popup). Quyền `activeTab`, `scripting`, `clipboardWrite`, `storage` và `unlimitedStorage` (cho danh sách ảnh gần đây) nằm trong [manifest.json](../manifest.json).
- [screenshot-overlay.js](../screenshot-overlay.js) chứa toàn bộ giao diện chụp trên trang (shadow DOM đóng): thanh công cụ nổi, vùng chọn, thanh thao tác và việc mở trình chỉnh sửa. Thanh nổi còn có nút **Ảnh gần đây** mở thẳng trình chỉnh sửa ở chế độ duyệt lịch sử (không cần chụp). Hàm phải tự chứa vì `executeScript` chỉ tuần tự hóa chính hàm đó.
- [background.js](../background.js) (service worker dạng module, nhập `startScreenshotCapture` từ file lớp phủ) nhận thông điệp `dev-workbench-capture` từ trang và trả PNG của tab hiện tại bằng `captureVisibleTab()`. Chỉ nhận thông điệp từ chính tiện ích. Nó cũng xử lý phím tắt `capture-area` (xem dưới).
- [screenshot.html](../screenshot.html), [screenshot.css](../screenshot.css) và [screenshot.js](../screenshot.js) là trình chỉnh sửa: canvas, chú thích và xuất ảnh. Iframe của tiện ích cách ly nội dung canvas với trang web và yêu cầu tính năng `clipboard-write`.

## Phím tắt mở chụp vùng từ trang web

Lệnh `capture-area` trong [manifest.json](../manifest.json) (mặc định **Alt+Shift+S**, đổi được ở trang phím tắt tiện ích của trình duyệt, mô tả có tiếng Việt và tiếng Anh trong `_locales`) chèn lớp phủ chụp vùng vào tab HTTP/HTTPS đang hoạt động mà không cần mở popup; nếu lớp phủ đã mở thì không làm gì. Service worker không đọc được `localStorage` của popup nên popup ghi ngôn ngữ vào `chrome.storage.local` (khóa `language`); chưa có thì lấy theo ngôn ngữ giao diện trình duyệt.

## Thanh công cụ chụp trên trang

Bấm thẻ **Chụp màn hình** sẽ hiện thanh nổi ở đầu trang với bốn chế độ, ô **hẹn giờ**, nút **Ảnh gần đây** và nút đóng (Esc cũng đóng; thanh tự xuống dòng khi cửa sổ hẹp):

- **Chụp vùng** (mặc định): chụp tab, đóng băng ảnh làm nền tối, kéo chuột để chọn vùng. Chụp lại khi bấm lại chế độ này; vùng dưới 4 px bị bỏ. Vùng chọn có tám tay cầm (bốn góc, bốn cạnh; cạnh kéo được dọc cả đoạn viền): kéo tay cầm để chỉnh vùng (kéo vượt cạnh đối diện thì vùng lật lại), kéo bên trong để di chuyển (bị giữ trong khung nhìn), bấm ra ngoài để chọn vùng mới. Nhãn kích thước theo pixel của ảnh xuất ra (ví dụ `600×330`, đã nhân tỉ lệ hiển thị) hiện phía trên vùng, hoặc bên trong góc trên trái khi sát mép trên. Con trỏ đổi theo tay cầm. Thanh thao tác ẩn khi đang kéo rồi hiện lại dưới vùng chọn (hoặc bên trong nếu sát đáy): **Sao chép** (PNG vào clipboard rồi đóng), **Lưu** (tải ảnh rồi đóng), hai ô chọn **định dạng** (PNG, JPEG, WebP) và **chất lượng** (100%, 92%, 80%, 60%; chỉ hiện với JPEG/WebP, lưu chung với trình chỉnh sửa trong `chrome.storage.local` khóa `screenshotSave`), **Đánh dấu ảnh** (mở trình chỉnh sửa với vùng đã cắt). **Enter** sao chép vùng đang chọn (không áp dụng khi một nút đang có focus bàn phím). Cuộn chuột bị chặn khi đang chọn để ảnh đóng băng khớp với trang.
- **Chụp phần tử**: chụp lại tab rồi đo vị trí mọi phần tử đang nhìn thấy trong trang (tối đa 8.000, bỏ phần tử ẩn hoặc nhỏ hơn 4 px, dùng `checkVisibility()`). Rê chuột vào trang thì khối nhỏ nhất chứa con trỏ được tô sáng (nền ngoài khối bị làm tối) kèm nhãn `thẻ#id.class · rộng×cao` theo pixel ảnh xuất ra; **↑** chọn khối cha, **↓** chọn lại khối con, **Esc** thoát chế độ này (Esc lần hai mới đóng). Bấm vào khối để biến nó thành vùng chọn như ở Chụp vùng: vẫn có tay cầm chỉnh, thanh thao tác và Enter. Khối lớn hơn màn hình chỉ chụp phần nhìn thấy và có thông báo. Vì dùng số đo lấy lúc chụp (không dò DOM lúc rê chuột), chọn vẫn đúng khi menu đóng lại sau khi chuột rời khỏi nó; ảnh nằm trong iframe chỉ chọn được cả iframe.
- **Chụp màn hình hiển thị**: mở trình chỉnh sửa với toàn bộ phần đang nhìn thấy.
- **Chụp toàn trang**: xem phần dưới.

**Hẹn giờ** (Không / 3 giây / 5 giây, nhớ trong `chrome.storage.local` khóa `screenshotTimer`, áp dụng khi bấm Chụp vùng, Chụp phần tử, Chụp màn hình hiển thị hoặc Chụp toàn trang): sau khi bấm, lớp phủ ẩn hết và chỉ còn một thanh đếm ngược nhỏ ở đáy kèm nút **Hủy**; trang vẫn dùng bình thường để mở menu thả xuống, tooltip hay hover. Hết giờ, thanh đếm và lớp phủ được ẩn rồi mới chụp ảnh mới (nên không có trong ảnh), sau đó vào chế độ đã chọn. Với Chụp màn hình hiển thị, hẹn giờ luôn chụp lại thay vì dùng ảnh đóng băng cũ. Esc hoặc nút Hủy chỉ hủy hẹn giờ ("Đã hủy hẹn giờ"), không đóng lớp phủ. Tooltip mặc định của trình duyệt (thuộc tính `title`) do trình duyệt vẽ nên không có trong ảnh chụp tab.

Tỉ lệ cắt lấy từ chiều rộng ảnh chụp chia cho `innerWidth`, nên đúng cả khi trình duyệt phóng to/thu nhỏ hoặc màn hình có tỉ lệ hiển thị khác 100%. Lớp phủ được tạo ở trạng thái ẩn nên lần chụp đầu không phải chờ vẽ lại, và **Chụp màn hình hiển thị** dùng lại ảnh đã đóng băng thay vì chụp lần hai (Chrome giới hạn khoảng hai lần chụp mỗi giây). Ảnh được giải mã bằng `createImageBitmap` thay vì `fetch()` hay `<img>` để CSP của trang không chặn. Thông báo trạng thái và nhãn có đủ tiếng Việt và tiếng Anh.

## Chụp toàn trang

- Lớp phủ chuyển sang chế độ làm việc: chỉ còn thanh tiến trình nhỏ ở đáy ("Đang chụp toàn trang: phần 2/6…") kèm nút **Hủy** (Esc cũng chỉ hủy lần chụp, Esc lần hai mới đóng). Lớp phủ chỉ ẩn trong khoảnh khắc chụp mỗi khung. Trang được cuộn từng khung, mỗi khung chụp qua background và ghép trên canvas theo vị trí cuộn thật. Hủy trả lại trang như cũ, không mở trình chỉnh sửa và báo "Đã hủy chụp toàn trang"; lớp phủ vẫn mở ở chế độ chụp vùng. Cuộn chuột trên trang bị chặn trong lúc chụp.
- Thanh cuộn của trang được ẩn tạm để không lặp lại trong từng khung. Sau khung đầu tiên, các phần tử `fixed`/`sticky` bị ẩn tạm để thanh điều hướng không lặp lại. Khi xong hoặc lỗi, kiểu phần tử, hành vi cuộn và vị trí cuộn ban đầu được khôi phục.
- Chrome giới hạn khoảng hai lần chụp mỗi giây nên khoảng cách giữa các khung là khoảng 600 ms. Ảnh bị giới hạn 16.000 pixel chiều cao; trang dài hơn sẽ bị cắt ở mức này và trình chỉnh sửa hiện thông báo "Trang rất dài nên ảnh bị cắt ở 16.000 px" (thông điệp mở trình chỉnh sửa mang trường `notice: "truncated"`). Cần giữ nguyên tab nguồn trong lúc chụp.
- Trang cuộn trong khung riêng: nếu cửa sổ không cuộn nhưng có một phần tử cuộn dọc chiếm ít nhất 40% khung nhìn, phần tử lớn nhất đó được cuộn và ghép thay cho cửa sổ (thanh cuộn của nó cũng bị ẩn tạm bằng thuộc tính `data-dev-workbench-scroll`, vị trí cuộn được khôi phục). Ảnh chỉ gồm vùng của phần tử đó. Nếu không có phần tử phù hợp, chỉ chụp phần đang nhìn thấy.
- Kết quả mở trong trình chỉnh sửa để chú thích.

## Mở trình chỉnh sửa

1. Khi iframe báo sẵn sàng, script đối chiếu cửa sổ gửi và origin, rồi chuyển PNG cùng ngôn ngữ vào iframe bằng `postMessage` với origin cụ thể của tiện ích. Trình chỉnh sửa tạo `ImageBitmap` và giữ ảnh trong bộ nhớ. Nếu iframe không tải được, hộp thoại tự dọn sau năm giây.
2. Canvas dùng kích thước ảnh thật và CSS co ảnh cho vừa cửa sổ. Hàm `point()` đổi tọa độ chuột từ kích thước hiển thị sang pixel ảnh. Trình chỉnh sửa vào thẳng chế độ chú thích; việc chọn vùng đã làm ở bước chụp. Thanh công cụ chú thích nhỏ gọn nằm sát mép trên ảnh, cùng mép trái và cuộn theo ảnh; canvas chừa 36 px chiều cao cho thanh này.

## Cắt ảnh

Công cụ **Cắt ảnh** (phím **X**) sửa lại vùng đã chụp mà không phải chụp lại. Kéo trên canvas để chọn vùng giữ lại (dưới 4 px bị bỏ; vùng ngoài bị làm tối, kèm kích thước), rồi nhấn **Enter** hoặc nút **Áp dụng cắt**; Esc bỏ vùng chọn. Trình chỉnh sửa giữ ảnh gốc đầy đủ và chỉ đổi vùng hiển thị, nên mọi chú thích dịch theo vùng mới, Làm mờ vẫn lấy điểm ảnh từ ảnh gốc, và **Hoàn tác** (một bước lịch sử) trả lại cả vùng lẫn chú thích. Cắt chỉ thu nhỏ vùng đang hiển thị; để lấy lại phần đã cắt hãy Hoàn tác. Vùng cắt và lớp tối không có trong ảnh xuất ra.

## Làm đẹp ảnh khi chia sẻ

Nút **Làm đẹp ảnh** (hình tia sáng) bật một hàng tùy chọn thứ hai; tắt nút thì ảnh xuất ra giữ nguyên như trước. Khi bật:

- **Nền**: không (trong suốt với PNG, trắng với JPEG) hoặc một trong năm gradient chéo 135° (Tím hồng mặc định, Xanh biển, Cam đỏ, Xám tối, Sáng); **Lề** 24, 48 hoặc 80 px hiển thị quanh ảnh.
- **Bóng** (đổ bóng mềm phía dưới), **Bo góc** (10 px) và **Viền** (nét mảnh 20% đen).
- **Khung trình duyệt**: thêm thanh tiêu đề cao 36 px ở đầu ảnh với ba chấm đèn giao thông và ô địa chỉ hiện `domain/đường-dẫn` của trang đã chụp. Địa chỉ không gồm chuỗi truy vấn hay phần sau `#` để không lộ token; lớp phủ gửi `origin + pathname` kèm ảnh (`pageUrl`). Tùy chọn bị vô hiệu khi không có địa chỉ (ví dụ mở từ danh sách ảnh cũ không lưu địa chỉ).

Xem trước dùng CSS (nền, lề, bóng, bo góc, thanh địa chỉ bọc quanh canvas) nên tọa độ chuột vẫn tính theo canvas. Khi sao chép hoặc tải, hàm `compose()` vẽ lại cùng bố cục lên canvas lớn hơn với mọi kích thước nhân theo tỉ lệ pixel ảnh trên pixel hiển thị, nên ảnh xuất ra khớp bản xem trước. Các tùy chọn này không được lưu giữa các lần mở.

## Ảnh chụp gần đây

- Mỗi lần mở trình chỉnh sửa với một ảnh chụp mới, ảnh gốc (PNG) được lưu vào `chrome.storage.local` (khóa `screenshot:<id>`), kèm bản thu nhỏ JPEG, địa chỉ trang, kích thước, vùng cắt và danh sách chú thích trong khóa `screenshotIndex`. Chỉ giữ 10 ảnh mới nhất; ảnh cũ hơn bị xóa cùng khóa của nó.
- Cắt, chú thích, Hoàn tác/Làm lại được lưu lại sau khoảng 500 ms (và khi đóng trang), nên mở lại ảnh sẽ tiếp tục chỉnh sửa với vùng cắt và chú thích như trước. Lịch sử Hoàn tác của phiên mới bắt đầu lại từ trạng thái đã lưu.
- Nút đồng hồ ở đầu trình chỉnh sửa (hoặc nút **Ảnh gần đây** ở thanh chụp) mở ngăn danh sách: mỗi dòng có hình thu nhỏ, domain, ngày giờ và kích thước; bấm để mở, nút thùng rác xóa từng ảnh, **Xóa tất cả** xóa toàn bộ. Hộp **Lưu ảnh chụp gần đây trên máy này** tắt việc lưu ảnh mới (khóa `screenshotHistoryOn`); ảnh đã lưu vẫn còn cho đến khi xóa. Esc đóng ngăn danh sách trước.
- Ảnh nằm trên máy người dùng và có thể chứa thông tin nhạy cảm, vì vậy việc lưu có thể tắt và xóa bất cứ lúc nào; dữ liệu được ghi ở PRIVACY.md. Nếu hết dung lượng, trình chỉnh sửa báo lỗi lưu lịch sử nhưng vẫn chỉnh sửa bình thường.

## Chú thích và xuất ảnh

- Công cụ mũi tên dùng Pointer Events và pointer capture. Vị trí nhấn là đuôi, vị trí thả là đầu mũi tên. Bản xem trước cập nhật khi kéo. Đầu mũi tên và thân được vẽ theo vectơ hướng kéo. Thao tác kéo quá ngắn được bỏ qua.
- Ba công cụ khung hình **Hình chữ nhật**, **Hình tròn** và **Hình ôvan** mặc định vẽ viền rỗng bằng cách kéo chéo, có bản xem trước khi kéo. Hình tròn luôn có tỉ lệ 1:1 theo cạnh dài hơn của vùng kéo. Khung dùng ô màu chung, và bị bỏ qua nếu kéo quá ngắn. Ba nút tùy chọn bên cạnh bật/tắt **Tô nền** (màu khung với độ mờ 25%, khung tô nền chọn được cả ở bên trong), **Bo góc** (chỉ hình chữ nhật; bán kính bằng 5 lần độ dày nét, tối đa nửa cạnh ngắn) và **Nét đứt** (cũng áp dụng cho đường thẳng). Các nút lưu mỗi chú thích khi tạo; khi đang chọn một khung thì bấm nút sẽ đổi chính khung đó (một bước lịch sử) và các nút hiển thị trạng thái của khung vừa chọn.
- Công cụ **Kính lúp** (phím **M**) kéo hình vuông để tạo vòng kính lúp phóng to 2× phần ảnh bên dưới, có viền màu chung, độ dày theo ô cỡ và đổ bóng. Kính lúp phóng từ **ảnh gốc** (không phóng các chú thích khác, giống Làm mờ); kéo thân để di chuyển, kéo ô vuông ở góc để đổi cỡ (luôn tròn); vùng dưới 4 px bị bỏ.
- Công cụ **Đánh số bước** đặt chấm tròn có số (1, 2, 3…) tại điểm bấm, dùng cho hướng dẫn hoặc báo lỗi. Số tự tăng dần theo các bước đang có, nên **Hoàn tác** trả số vừa gỡ để dùng lại. Chấm có viền trắng và chữ tương phản theo màu nền; cỡ chấm tính theo pixel hiển thị nên đúng khi canvas bị co. Dùng ô màu chung.
- Công cụ **Bút dạ quang** kéo hình chữ nhật để tô nền vàng trong suốt (độ mờ 40%) lên chữ cần nhấn mạnh, chữ bên dưới vẫn đọc được. Có bản xem trước khi kéo, vùng nhỏ hơn 4 px bị bỏ, **Hoàn tác** gỡ được. Màu vàng cố định, không dùng ô màu chung.
- Công cụ **Làm mờ** kéo hình chữ nhật để pixelate vùng nhạy cảm (email, token, số điện thoại). Mỗi ô khối rộng khoảng 12 px hiển thị và được tính trung bình từ **ảnh gốc**, không phải từ canvas, nên xóa chú thích nằm dưới không làm lộ lại nội dung. Ảnh xuất ra chỉ chứa pixel đã ghép khối. Vùng nhỏ hơn 4 px bị bỏ; **Hoàn tác** gỡ được như chú thích khác. Công cụ không có ô màu.
- Ở chế độ văn bản, bấm vị trí cần đặt chữ để mở ô nhập ngay tại điểm đó trên canvas (cỡ chữ của ô nhập theo mức cỡ đang chọn). Trình xử lý `pointerdown` chặn hành vi đổi focus mặc định trước khi đưa focus vào ô nhập. Enter hoặc rời ô nhập sẽ lưu, Esc hủy, và sau khi lưu focus trả về trang để phím tắt hoạt động. Ô **Kiểu chữ** chọn một trong ba kiểu: **Viền** tương phản (mặc định), **Nền đặc** (khung bo tròn có màu tương phản với màu chữ) hoặc **Bóng**; ô này cũng đổi kiểu của chữ đang chọn.
- **Sửa chữ đã đặt**: bấm đúp vào chữ ở chế độ chọn, hoặc bấm vào chữ đã đặt khi đang ở chế độ văn bản, để mở lại ô nhập với nội dung hiện có (chữ gốc ẩn trong lúc sửa). Enter lưu (một bước lịch sử, bỏ qua nếu nội dung không đổi), Esc giữ nguyên, lưu nội dung rỗng sẽ xóa chữ đó. Các icon chức năng có tooltip kèm phím tắt và nhãn truy cập bằng cả hai ngôn ngữ.
- **Phím tắt**: **V** chọn, **X** cắt, **A** mũi tên, **L** đường thẳng, **P** bút vẽ, **R** hình chữ nhật, **C** hình tròn, **O** hình ôvan, **N** số bước, **H** bút dạ quang, **B** làm mờ, **T** chữ; **Enter** sao chép ảnh (hoặc áp dụng cắt khi có vùng cắt); **Ctrl+S** tải ảnh; **Ctrl+Z**, **Ctrl+Shift+Z**/**Ctrl+Y**, **Delete**. Phím chữ cái không hoạt động khi đang nhập chữ hoặc khi focus nằm ở ô chọn/ô màu; sau khi bấm chuột vào một công cụ, focus được trả về trang để Enter vẫn sao chép được.
- Công cụ **Đường thẳng** kéo từ điểm đầu đến điểm cuối (đầu nét tròn). Công cụ **Bút vẽ** vẽ tự do khi giữ chuột; các điểm được làm mượt bằng đường cong bậc hai. Bấm không kéo thì không tạo nét.
- Mũi tên, đường thẳng, bút vẽ, khung hình, số bước và chữ dùng chung một ô chọn màu trên thanh công cụ (mặc định đỏ); Bút dạ quang và Làm mờ không dùng màu này. Ô **Độ dày nét và cỡ chữ** có bốn mức (Nhỏ, Vừa, Lớn, Rất lớn = 0,65×, 1×, 1,6×, 2,5× cỡ gốc: khung/đường/bút 3 px, mũi tên 4 px, bán kính số bước 14 px, chữ 22 px hiển thị) và áp dụng cho các công cụ trên. Mỗi chú thích lưu màu, mức cỡ và kích thước theo pixel ảnh tại thời điểm tạo.
- **Chọn và chỉnh sửa** (công cụ con trỏ): bấm vào một chú thích để chọn (khung hình, vòng tròn, ôvan chỉ chọn được ở phần viền; Bút dạ quang và Làm mờ chọn được trong cả vùng; chú thích nằm trên cùng được ưu tiên). Chú thích đang chọn có viền nét đứt và ô vuông kéo ở hai đầu (mũi tên, đường thẳng) hoặc bốn góc (khung, bút vẽ, Bút dạ quang, Làm mờ). Kéo thân để di chuyển, kéo ô vuông để đổi kích thước (bút vẽ co giãn theo góc đối diện); số bước và chữ đổi cỡ bằng ô cỡ. Đổi màu hoặc cỡ khi đang chọn sẽ áp dụng cho chú thích đó, và ô màu/cỡ hiển thị giá trị của chú thích vừa chọn. **Xóa chú thích** hoặc phím **Delete/Backspace** xóa chú thích đang chọn; số bước đánh lại theo các bước còn lại. **Esc** bỏ chọn trước, bấm Esc lần nữa mới đóng. Viền chọn và ô kéo không có trong PNG xuất ra.
- Mỗi thao tác (thêm, di chuyển, đổi kích thước, đổi màu/cỡ, xóa) là một bước lịch sử gồm bản chụp toàn bộ danh sách chú thích (tối đa 100 bước). **Hoàn tác** hoặc **Ctrl+Z** (**Cmd+Z** trên macOS) lùi một bước; **Làm lại** hoặc **Ctrl+Shift+Z** / **Ctrl+Y** tiến một bước, và thao tác mới sau khi hoàn tác sẽ xóa các bước làm lại. Khi đang nhập chữ hoặc đang kéo, phím tắt không xử lý để ô nhập giữ thao tác hoàn tác riêng. Các chú thích tồn tại trong tab chỉnh sửa hiện tại.
- **Sao chép ảnh** luôn ghi PNG của canvas vào clipboard thông qua `ClipboardItem` để dán vào ứng dụng chat (clipboard chỉ nhận PNG ổn định). **Tải ảnh** (tên file dạng `example.com-2026-12-02-143005.png`: domain bỏ `www.` và ký tự lạ, ngày, rồi giờ phút giây theo giờ máy; không có địa chỉ thì dùng `screenshot-…`; nút Lưu ở lớp phủ đặt tên giống vậy) dùng cùng hàm kết xuất và tạo blob URL tạm để lưu file theo định dạng đã chọn ở hai ô cạnh nút tải: **PNG**, **JPEG** hoặc **WebP**, kèm chất lượng 100/92/80/60% cho JPEG và WebP (ảnh toàn trang PNG rất nặng). Đuôi file theo định dạng thực tế của blob; lựa chọn được nhớ trong `chrome.storage.local` và dùng chung với nút Lưu ở lớp phủ. Cả hai thao tác lưu nội dung đang nhập trước khi kết xuất. **Đóng** hoặc **Esc** trở lại trang nguồn. Nếu đang nhập chữ, Esc trước tiên sẽ hủy nhập.

## Kiểm tra khi nâng cấp

- Chụp phần tử: rê qua khối lồng nhau, ↑/↓, khối lớn hơn màn hình, trang có iframe, và menu hover đóng lại sau khi rê chuột; Esc hai bước; chỉnh tiếp vùng chọn bằng tay cầm.
- Hẹn giờ: 3 và 5 giây với menu thả xuống/tooltip, đếm ngược không có trong ảnh, hủy bằng nút và Esc (cả khi chụp toàn trang), và giá trị được nhớ.
- Chụp vùng nâng cao: kéo từng tay cầm góc và cạnh (kể cả kéo vượt cạnh đối diện), di chuyển vùng sát biên khung nhìn, đọc nhãn kích thước ở zoom khác 100% (khớp kích thước PNG), Enter sao chép, chọn JPEG/WebP rồi Lưu, và phím tắt mở chụp vùng trên trang http và trang không hỗ trợ.
- Cắt ảnh: cắt rồi hoàn tác/làm lại, cắt khi đã có chú thích và làm mờ, cắt nhiều lần, Enter và Esc, và PNG xuất ra khớp vùng cắt.
- Kính lúp: phóng đúng 2× (cạnh ảnh đổi vị trí), viền, chọn, đổi cỡ, xóa.
- Làm đẹp: từng nền, lề, bóng, bo góc, viền, khung trình duyệt; xem trước khớp ảnh xuất ra (kích thước, thanh địa chỉ), JPEG không bị nền đen, và tắt nút thì ảnh trở về như cũ.
- Ảnh gần đây: lưu sau lần chụp, mở lại có đủ chú thích và vùng cắt, xóa từng ảnh/tất cả, giới hạn 10 ảnh, tắt lưu, và tên file có domain cùng ngày giờ.
- Khung tô nền/bo góc/nét đứt, chữ nền đặc/bóng, sửa chữ đã đặt, và đổi kiểu cho chú thích đang chọn.
- Chụp vùng: kéo theo hai chiều, kéo ra ngoài biên trang và kiểm tra kích thước PNG (khớp vùng chọn nhân tỉ lệ hiển thị). Thử Sao chép, Lưu, Đánh dấu ảnh, chọn lại vùng và Esc.
- Chụp toàn trang: thanh tiến trình đếm đúng, nút Hủy và Esc dừng hẳn và khôi phục vị trí cuộn, trang cuộn trong khung riêng (ứng dụng web có body cố định), và thông báo khi ảnh bị cắt ở 16.000 px.
- Chụp màn hình hiển thị và chụp toàn trang với trang ngắn, trang dài, trang có header cố định và trang vượt 16.000 pixel; kiểm tra không có đường nối, thanh cuộn hay header lặp, và vị trí cuộn được khôi phục.
- Vẽ khung chữ nhật, tròn, ôvan theo nhiều hướng kéo, đổi màu (ô màu chung áp dụng cho mọi công cụ), hoàn tác và kiểm tra khung hiển thị đúng trong PNG.
- Đánh số bước: đặt vài số liên tiếp (kể cả từ 10 trở lên), hoàn tác rồi đặt lại để kiểm tra số được dùng lại, đổi màu, và kiểm tra chấm đúng vị trí trong PNG.
- Chọn và chỉnh sửa: chọn từng loại chú thích (kể cả khi nằm chồng nhau), di chuyển, kéo ô vuông đổi kích thước, đổi màu và cỡ khi đang chọn, xóa bằng nút và phím Delete, Hoàn tác/Làm lại bằng nút và phím (Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y), Esc bỏ chọn, và PNG xuất ra không có viền chọn. Kiểm tra khi canvas bị co (tọa độ, vùng bấm).
- Đường thẳng và bút vẽ: vẽ nhiều hướng, bốn mức cỡ, bấm không kéo không tạo nét, co giãn bút vẽ bằng ô góc.
- Bút dạ quang: tô lên chữ trên nền sáng và tối, kiểm tra chữ vẫn đọc được, vùng chồng nhau đậm hơn, hoàn tác và PNG xuất ra khớp bản xem trước.
- Làm mờ chữ nhỏ và chữ lớn, kiểm tra không đọc được nội dung gốc trong PNG xuất ra (cả khi đã vẽ mũi tên/khung chồng lên), hoàn tác và vùng sát biên ảnh.
- Vẽ mũi tên ở nhiều hướng, đổi màu, nhập chữ tại hai vị trí, hoàn tác, sao chép và tải PNG. Kiểm tra tọa độ khi CSS co canvas và dán ảnh vào ứng dụng hỗ trợ PNG.
- Kiểm tra nhập chữ bằng thao tác chuột và bàn phím của trình duyệt để xác nhận ô vẫn nhận focus sau khi thả chuột và Enter vẽ chữ vào ảnh.
- Kiểm tra hộp thoại mở ngay trên tab nguồn, ảnh không chứa hộp thoại, nút Đóng và Esc hoạt động, và thử một trang chặn iframe.
- Kiểm tra trạng thái lỗi, nhãn và hướng dẫn ở tiếng Việt lẫn tiếng Anh.
