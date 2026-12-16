# Cuộn để chỉnh âm lượng YouTube

Trong **Cài đặt** của Dev Workbench, khung **Cuộn để chỉnh âm lượng YouTube** chứa công tắc và thanh kéo **Mức đổi âm lượng mỗi nấc (%)**. Giá trị hiển thị thay đổi khi kéo hoặc dùng phím mũi tên. Công tắc mặc định bật. Mỗi nấc cuộn mặc định đổi 5 điểm phần trăm và có thể đặt từ 1 đến 100. Tiện ích lưu cả hai cài đặt cục bộ và áp dụng thay đổi trên các tab YouTube đang mở.

Trên trang xem video YouTube, rê chuột lên trình phát rồi cuộn lên để tăng hoặc cuộn xuống để giảm âm lượng. Âm lượng nằm trong khoảng 0–100%. Khi video đang tắt tiếng, cuộn lên bật tiếng từ mức âm lượng 0%. Cuộn bên ngoài trình phát vẫn cuộn trang.

Mức phần trăm hiển thị ở giữa trình phát và tự ẩn sau 1,2 giây kể từ lần cuộn cuối. Tiện ích ưu tiên đặt âm lượng qua trình phát YouTube để thanh âm lượng gốc cập nhật theo. Nếu phương thức của trình phát không khả dụng, tiện ích chỉnh trực tiếp âm lượng video.

## Trình phát nổi YouTube

**Trình phát nổi YouTube** mặc định bật. Bạn có thể bật hoặc tắt trong **Cài đặt** độc lập với cuộn để chỉnh âm lượng. Chọn một trong bốn góc và chỉnh **Chiều rộng** từ 240 đến 960 px. Mặc định là góc dưới phải và 360 px. Tiện ích lưu lựa chọn cục bộ và áp dụng ngay cho các tab YouTube đang mở. Nếu cửa sổ hẹp hoặc thấp, khung sẽ tự thu nhỏ để vừa vùng hiển thị.

Khi video đang phát và bạn cuộn xuống qua hết khung video, trình phát YouTube xuất hiện ở góc đã chọn trong cùng tab. Video giữ vị trí phát và các điều khiển YouTube. Cuộn trở lại khung gốc để trả trình phát về chỗ cũ. Nút **Đóng trình phát nổi** đưa trình phát về chỗ cũ và ẩn khung nổi cho đến khi bạn cuộn trở lại khung video hoặc chuyển sang video khác. Trình phát nổi tạm ngừng trong chế độ toàn màn hình hoặc Picture-in-Picture của trình duyệt.

Bạn có thể bấm trực tiếp lên thanh tiến trình hoặc kéo đến vị trí muốn xem. Khung nổi tính điểm tua theo chiều rộng đang hiển thị và tua trong khoảng thời gian video cho phép.

## Kiểm tra

- Kiểm tra mặc định, bật/tắt, lưu mức điều chỉnh và giao diện Cài đặt bằng tiếng Việt và tiếng Anh.
- Kiểm tra cuộn trong và ngoài trình phát, âm lượng 0% và 100%, tắt tiếng, toàn màn hình và chuyển sang video khác trong cùng tab.
- Đối chiếu mức phần trăm giữa khung với thanh âm lượng YouTube và kiểm tra chỉ báo tự ẩn sau khi ngừng cuộn.
- Bật trình phát nổi và kiểm tra bốn góc, chiều rộng và bản dịch tiếng Việt/Anh. Cuộn qua khung gốc khi video đang phát, tạm dừng trong khung nổi, thu hẹp cửa sổ, đóng khung và cuộn trở lại. Kiểm tra khi chuyển video trong cùng tab và khi tắt tính năng từ Cài đặt.
- Bấm và kéo thanh tiến trình ở các kích thước khung nổi nhỏ và lớn để đối chiếu vị trí con trỏ với thời điểm phát.

Chạy `node tests/youtube-float-browser.mjs` để kiểm tra trình phát nổi bằng Playwright. Có thể đặt `PLAYWRIGHT_ENTRY` trỏ tới bản Playwright cài ngoài repository và `WORKBENCH_BROWSER` trỏ tới Edge hoặc Chromium.
