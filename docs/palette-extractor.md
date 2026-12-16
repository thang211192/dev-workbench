# Trích xuất bảng màu / Color Palette Extractor

Mở công cụ và chọn nhóm Chữ, Nền, Viền hoặc Tất cả. Kết quả gồm mẫu màu, giá trị CSS và số lần xuất hiện. Sao chép bảng màu tạo danh sách giá trị theo dòng. Sao chép biến CSS tạo một khối :root với các biến --color-N theo bộ lọc đang chọn.

Công cụ quét tối đa 2.000 phần tử DOM trong khung chính, bỏ phần tử không có hình chữ nhật hiển thị và nhánh overlay đã đánh dấu. Màu chữ chỉ tính khi phần tử có text node trực tiếp. Viền cùng màu trên nhiều cạnh của một phần tử được tính một lần. Màu nền là background-color computed. Gradient, ảnh nền, pseudo-element và iframe nằm ngoài phạm vi. Đếm theo phần tử và loại màu, không tính theo diện tích pixel. Có thể quét lại khi giao diện thay đổi. Kết quả nằm trong bộ nhớ popup và clipboard nếu người dùng sao chép. Không thêm quyền.
