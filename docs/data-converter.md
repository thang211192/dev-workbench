# Đổi định dạng dữ liệu / Data Converter

Mở công cụ DATA-11 trong popup Dev Workbench. Giao diện dùng ngôn ngữ đã chọn trong catalog.

Chọn nguồn và đích JSON, CSV hoặc XML. CSV phải có dòng tiêu đề. XML dùng table chứa columns/column và row/cell.

JSON hỗ trợ mảng object phẳng có cùng khóa. Mảng hoặc object lồng, dòng thiếu cột và số nguyên vượt độ chính xác an toàn của JavaScript được báo lỗi. CSV/XML dùng giá trị chữ, nên số, boolean và null có thể mất kiểu.
