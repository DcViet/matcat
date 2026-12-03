# Bật bình luận và lượt thích (Firebase, không cần tài khoản)

Mã đã viết xong và đang TẮT (`src/cauhinh-ban-luan.json` có `"nhaCungCap": "tat"`).
Người bình luận chỉ điền tên hoặc biệt danh; trang không lưu email, ảnh hay bất cứ thông tin cá nhân nào.
Firebase chỉ cấp cho mỗi trình duyệt một mã ẩn danh để mỗi người thích một lần và xóa được bình luận của mình.

Làm các bước sau bằng tài khoản Google của chủ trang rồi gửi cấu hình ở bước 4.

1. Vào https://console.firebase.google.com, tạo dự án (tắt Google Analytics cũng được).
2. Build > Authentication > Get started > Sign-in method > bật **Anonymous** (không phải Google). Ở Settings > Authorized domains, thêm `matcat.blog`.
3. Build > Firestore Database > Create database (chọn vùng gần Việt Nam, ví dụ `asia-southeast1`; chế độ production). Sang tab Rules, dán toàn bộ nội dung `firestore.rules` rồi Publish.
4. Project settings > General > Your apps > thêm ứng dụng Web (`</>`) > copy đoạn `firebaseConfig`. Điền bốn trường `apiKey`, `authDomain`, `projectId`, `appId` vào `src/cauhinh-ban-luan.json`, đổi `"nhaCungCap"` thành `"firebase"`, build và đẩy lên.

Các mã này là công khai, không phải mật khẩu; an toàn nằm ở luật Firestore.

## Lọc bình luận xấu (ba lớp)

1. **Ở trình duyệt** (`src/lib/loc-binh-luan.ts`): chặn lời lẽ xúc phạm (có dấu và né dấu như "dm", "vcl"), đường dẫn, email, số điện thoại, chữ lặp hay viết hoa cả đoạn. Người viết thấy lời nhắn nhẹ nhàng để sửa lại. Cách nhau 30 giây mới gửi được bình luận tiếp. Muốn thêm từ cần chặn, thêm vào hai danh sách ở đầu tệp đó.
2. **Ở máy chủ** (`firestore.rules`): chặn lại đường dẫn, email và các từ nặng nhất, phòng người cố lách qua trình duyệt.
3. **Ẩn tay**: một bình luận xấu lọt qua thì vào Firestore Database > bai > (tên bài) > binhluan > mở bình luận và đặt `an` = true; nó biến mất khỏi trang ngay.

Bộ lọc tự động không bao giờ bắt hết. Nếu sau này có nhiều bình luận, có thể chuyển sang cách duyệt trước (bình luận chỉ hiện sau khi chủ trang bấm cho phép).
Gói miễn phí (Spark) đủ cho một trang như Mặt Cắt.
