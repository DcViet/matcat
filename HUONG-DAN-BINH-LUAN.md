# Bật bình luận và lượt thích (Firebase, đăng nhập Google)

Mã đã viết xong và đang TẮT (`src/cauhinh-ban-luan.json` có `"nhaCungCap": "tat"`).
Làm các bước sau bằng tài khoản Google của chủ trang rồi gửi cấu hình ở bước 4.

1. Vào https://console.firebase.google.com, tạo dự án (tắt Google Analytics cũng được).
2. Build > Authentication > Get started > Sign-in method > bật Google. Ở mục Settings > Authorized domains, thêm `matcat.blog`.
3. Build > Firestore Database > Create database (chọn vùng gần Việt Nam, ví dụ `asia-southeast1`; chọn chế độ production). Sang tab Rules, dán toàn bộ nội dung `firestore.rules` rồi Publish.
4. Project settings > General > Your apps > thêm ứng dụng Web (`</>`) > copy đoạn `firebaseConfig`. Điền bốn trường `apiKey`, `authDomain`, `projectId`, `appId` vào `src/cauhinh-ban-luan.json`, đổi `"nhaCungCap"` thành `"firebase"`, build và đẩy lên.

Các mã này là công khai, không phải mật khẩu; an toàn nằm ở luật Firestore.
Ẩn một bình luận xấu: Firestore Database > bai > (tên bài) > binhluan > mở bình luận và đặt `an` = true.
Gói miễn phí (Spark) đủ cho một trang như Mặt Cắt.
