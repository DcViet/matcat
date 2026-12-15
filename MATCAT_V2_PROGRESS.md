# Tiến độ Mặt Cắt 2.0 (cập nhật 2026-12-15)

## Đã xong
Rà bản cũ; giao diện và trang chủ; trang đọc; thư viện của tôi; cẩm nang; tìm kiếm; hình dự phòng; trang Giới thiệu; phòng thí nghiệm và mô hình cửa sổ; kiểm liên kết, hreflang, tiêu đề; kiểm tràn ở 360, 390, 430, 768, 1024, 1440, 1920 px; tài liệu.

## Đã đo (máy này, máy chủ cục bộ, khung điện thoại, không giả lập mạng chậm)
| Trang | Bản cũ | Bản mới |
| --- | --- | --- |
| Trang chủ, dữ liệu tải ban đầu | 920 KB | 224 KB |
| Bài Sumiyoshi, dữ liệu tải ban đầu | 201 KB | 102 KB |
| LCP trang chủ | 0,67 s | 0,91 s |
| CLS | 0 | 0 |

## Chưa làm hoặc chưa kiểm
- Chưa chạy Lighthouse (máy chưa cài). Chưa có số INP và số đo người dùng thật.
- Chưa thử trên điện thoại thật, Safari, Firefox, trình đọc màn hình.
- Chưa thử gửi bình luận thật (tránh ghi dữ liệu thật); khung bình luận có hiện.
- Chế độ đêm mới xem trên trang bài.
- Ảnh gốc trong `public/images` vẫn nặng (58 tệp trên 500 KB); chưa nén lại.
- Hai bài trong cẩm nang còn nằm trong hàng đợi đăng, sẽ tự hiện khi đăng.
- Bài Kimbell ghi vòm rộng 20 feet, hình đầu trang vẽ theo 23 feet: cần đối chiếu nguồn.

## Quyết định kỹ thuật
Không thêm thư viện; không đổi framework; bài vẫn là Markdown, khối biên tập là HTML có lớp.

## Gợi ý cho bản sau
Mô hình thứ hai (ánh sáng theo chiều sâu phòng); nối dịch vụ gửi thư; chọn một công cụ đếm lượt đọc không dùng cookie; nén ảnh gốc.
