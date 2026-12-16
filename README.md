# Dev Workbench

Extension Manifest V3 cho Chrome và Microsoft Edge. Giao diện hỗ trợ tiếng Việt và tiếng Anh.

1. Mở `chrome://extensions` hoặc `edge://extensions` và bật **Developer mode**.
2. Chọn **Load unpacked** và chọn thư mục repository chứa `manifest.json`.
3. Mở một trang HTTP/HTTPS, bấm biểu tượng Dev Workbench và chọn ngôn ngữ. Sau khi sửa mã, chọn **Reload** trên trang extensions và tải lại tab cần thử.

```powershell
node --test tests/catalog.test.mjs tests/json.test.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/package-edge.ps1
```

ZIP xuất vào `dist/edge`. Giải nén ZIP trước khi dùng **Load unpacked**. Xem [trạng thái triển khai, quyền và kiểm thử](docs/workbench-implementation.md) và [chính sách quyền riêng tư](PRIVACY.md).
