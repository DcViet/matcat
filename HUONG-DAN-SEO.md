# Gửi sitemap lên Google và Bing, ô đăng ký nhận tin, email

Soạn ngày 2026-12-12 sau bản đánh giá blog. Mọi thứ cần điền nằm ở một tệp: `src/cauhinh-site.json`.

## 1. Sitemap

- Địa chỉ để gửi: **https://matcat.blog/sitemap-index.xml** (đã có sẵn, cũng được khai trong `public/robots.txt`).
- Sitemap chỉ có bài đã đăng, trang chủ, các khu, trang chủ đề. **Không có Portfolio** và không có trang tìm kiếm.
- Trang Portfolio vẫn `noindex`, không vào menu, chỉ vào được bằng ký hiệu nhỏ ở chân trang.

## 2. Google Search Console

Tên miền đã xác minh bằng bản ghi DNS ở Namecheap. Việc còn lại:

1. Vào Search Console, chọn thuộc tính `matcat.blog`.
2. Mục **Sơ đồ trang web (Sitemaps)**, nhập `sitemap-index.xml`, bấm Gửi.
3. Vài ngày sau xem mục Lập chỉ mục để biết trang nào đã được nhận.

Nếu một ngày cần xác minh bằng thẻ meta thay cho DNS: chép mã trong thẻ `google-site-verification` vào `xacMinh.google` trong `src/cauhinh-site.json`. Thẻ sẽ tự có mặt ở mọi trang.

## 3. Bing Webmaster Tools

Cách nhanh nhất: vào Bing Webmaster Tools, chọn **Import from Google Search Console** (nhập từ Google). Bing lấy luôn trang và sitemap, không cần xác minh lại.

Nếu muốn xác minh riêng:

- Xác minh bằng DNS: Bing đưa một bản ghi CNAME, thêm vào Namecheap giống cách đã làm với Google.
- Hoặc bằng thẻ meta: chép mã `msvalidate.01` vào `xacMinh.bing` trong `src/cauhinh-site.json`, rồi đẩy lên.

Sau đó gửi `https://matcat.blog/sitemap-index.xml` ở mục Sitemaps.

## 4. Ô đăng ký nhận tin

Hiện form gửi một thư tới email liên hệ (bạn bấm "Đăng ký", trình thư mở ra, người đọc gửi đi). Cách này không cần tài khoản dịch vụ nào, nhưng bạn phải tự chép địa chỉ vào danh sách gửi.

Muốn đăng ký tự động: mở một tài khoản ở dịch vụ gửi thư (Buttondown, MailerLite, Substack...), lấy địa chỉ nhận form của họ, điền vào `dangKyTin.action`. Ví dụ Buttondown: `https://buttondown.com/api/emails/embed-subscribe/ten-cua-ban`. Ô đăng ký sẽ gửi thẳng vào dịch vụ đó.

## 5. Email liên hệ

Email ở chân trang, trang Giới thiệu và About lấy từ `email` trong cùng tệp. Đổi một chỗ là đổi khắp trang.

## 6. Nhịp đăng

Giữ nhịp cũ cho tới khi đạt mục tiêu số bài: 2 bài lúc 8 giờ 30, 3 bài lúc 20 giờ 30, và lịch 3 giờ 30 viết 6 bài mỗi đêm vào hàng đợi (tối đa 30 bài). Khi đạt mục tiêu sẽ cân nhắc giảm còn một bài mỗi ngày vào giờ cố định.
