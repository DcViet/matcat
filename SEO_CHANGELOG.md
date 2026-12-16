# Nhật ký thay đổi SEO

## 2026-12-16 · nhánh `feature/matcat-search-20261216` (đã đưa lên production)

**Ngày triển khai thực tế:** 2026-12-16 (đẩy lên `main` bằng commit `684e0f4`, GitHub Pages dựng xong cùng ngày). Giai đoạn sau: 2026-12-17 đến 2027-01-13. Giai đoạn trước để so: 28 ngày kết thúc 2026-12-15.

### Mốc trước khi sửa (Google Search Console, tìm kiếm Web, 16/11–14/12/2026)

- 390 lượt hiển thị, 11 lượt nhấp, CTR 2,8%, vị trí trung bình 9,4 (toàn miền).
- Báo cáo lập chỉ mục cập nhật 11/12: 164 URL đã lập chỉ mục, 55 URL chưa (phụ lục A, `tools/seo/phu-luc-a.csv`).
- Sitemap chính `/sitemap-index.xml` đọc thành công 12/12 với 236 URL phát hiện. `/sitemap.xml` báo "Couldn't fetch" là do một lần gửi nhầm: tệp này không tồn tại và không có tham chiếu nào tới nó trong dự án, nên **không tạo**.
- Bản dựng gốc ngày 16/12: 482 trang HTML, 435 địa chỉ trong sitemap, 63/63 bài Bài viết, 49/49 Công trình, 28/28 Nghệ thuật (VI/EN).

Không quy hai lượt nhấp của URL Nhà thờ Ánh Sáng (115 lượt hiển thị) cho riêng hai truy vấn "nhà thờ ánh sáng" (41 lượt, vị trí 8,9) và "nhà thờ ánh sáng tadao ando" (15 lượt, vị trí 8,8): hai truy vấn này chưa có nhấp.

### Kết luận kiểm tra 55 URL

Không tìm thấy lỗi kỹ thuật tái hiện được. Cả 50 URL trang (55 trừ 2 RSS và 3 biến thể chuyển hướng) đều: có trang, canonical tự trỏ đúng ngôn ngữ, đúng 1 H1 ngay trong HTML, không `noindex`, không `X-Robots-Tag`, nằm trong sitemap, hreflang vi/en đối ứng, có từ 4 đến 25 trang liên kết đến (riêng trang khu Nghệ thuật có 237) bằng `<a href>` (danh sách khu, trang chủ, cẩm nang, trang chủ đề, bài cùng chủ đề). Trên bản công khai ngày 16/12 cũng trả HTTP 200, không chuyển hướng, title khớp bản dựng. Hai RSS trả XML hợp lệ (140 mục mỗi bản). Ba biến thể trang chủ chuyển một bước 301 về `https://matcat.blog/`, không lặp.

Vì vậy phân loại: **lỗi thật: 0; cải tiến biên tập: 4; theo dõi: 51** (chi tiết từng dòng trong `SEO_CHECK.csv`). Việc "chưa lập chỉ mục" của các URL này không giải thích được bằng cấu hình; không noindex, gộp, xóa hay gửi lại hàng loạt.

Chưa xác minh được (không có quyền Search Console): canonical do Google chọn, trạng thái lập chỉ mục hiện nay, HTTP với Googlebot.

### Thay đổi trong nhánh

| Việc | Tệp | Chi tiết |
|---|---|---|
| Trường `seoTitle` tùy chọn | `src/content.config.ts`, `src/layouts/Base.astro`, `src/components/TrangBai.astro` | Có thì `<title>` dùng nguyên văn (không thêm "· Mặt Cắt", tránh lặp tên trang); không có thì giữ cách cũ. H1, og:title và JSON-LD vẫn dùng tiêu đề biên tập. |
| Nhà thờ Ánh Sáng | `cong-trinh/nha-tho-anh-sang-ando.md` | title "Nhà thờ Ánh Sáng của Tadao Ando ở Ibaraki \| Mặt Cắt" (51 ký tự); mô tả 133 ký tự theo đề xuất. Bản EN giữ nguyên. |
| Liên kết tới Nhà thờ Ánh Sáng | `bai-viet/anh-sang-tot-khong-phai-anh-sang-nhieu.md` (+ bản EN) | Thêm câu dẫn cuối đoạn "Một ô tròn trên đỉnh" với liên kết đúng bài. Pantheon và Sumiyoshi đã dẫn ngược từ trước nên không thêm. Cẩm nang Ánh sáng và thông gió đã có bài. |
| Phòng ngủ | `bai-viet/phong-ngu-chua-bao-nhieu-quanh-giuong.md` | title "Khoảng cách giữa giường và tủ quần áo bao nhiêu là đủ? \| Mặt Cắt", mô tả 120 ký tự. Hai mặt bằng, nội dung, nguồn giữ nguyên. |
| Liên kết tới bài Phòng ngủ | `bai-viet/nha-cho-ca-luc-ve-gia.md` (+ bản EN) | Một câu ở mục chỗ ngủ tầng trệt. Hai cẩm nang nội thất và Cải thiện căn nhà đang ở đã có bài. |
| Ba trang còn cơ hội | `cong-trinh/bawa-...`, `bai-viet/huong-nha-va-mat-troi.md`, `bai-viet/ba-ban-ve-...` | title riêng theo đề xuất và mô tả bám ví dụ thật trong bài (Lunuganga và nhà De Silva; 15:00 tháng 6 mặt tây 85% nắng với mái đua 1,2 m; ngôi nhà mẫu 8 × 10 m, cắt ở 1,2 m). Chỉ bản tiếng Việt. |
| Trang khu Nghệ thuật | `src/lib/khu.ts`, `src/components/TrangKhu.astro` | Mô tả meta riêng (VI 143, EN 148 ký tự) thay cho câu 37 ký tự; câu hiển thị trên trang giữ nguyên. |
| Mô hình tỉ lệ người 3D | `public/hinh/ti-le-nguoi-3d.html`, `public/hinh/lib/mc3d.css` | Thêm title, mô tả, canonical; khi mở riêng hiện lối "Đọc bài giải thích" dưới bảng điều khiển (có `?lang=en`); khi nhúng trong bài thì ẩn, không che mô hình. URL và việc lập chỉ mục không đổi. |
| Kiểm tra tự động | `tools/kiem-trang.mjs`, `npm run kiem-trang` | Thêm: canonical sai, hreflang không đối ứng và `<html lang>` khớp hreflang, sitemap chứa URL chuyển hướng/noindex/không có trang, tham chiếu `/sitemap.xml` hỏng, robots khai sitemap-index. Chỉ đọc `dist/`, không phụ thuộc dữ liệu Search Console. |
| Công cụ rà soát | `tools/seo/` | `thu-thap.mjs` (bằng chứng từ dist), `kiem-song.mjs` (kiểm công khai, chỉ đọc), `hoi-quy.mjs`, `xuat-csv.mjs`; dữ liệu `phu-luc-a.csv`, `phu-luc-b.csv`. |

### Kết quả sau sửa (bản dựng cục bộ)

- 482 trang, 435 địa chỉ sitemap: danh sách trang và sitemap giống hệt bản gốc (đã diff). Số bài VI/EN không đổi.
- `node tools/kiem-trang.mjs`: ĐẠT, kể cả các phép kiểm mới. Phép kiểm mới đã thử trên một bản dựng giả cố ý hỏng và bắt đúng canonical sai, hreflang không đối ứng, sitemap chứa URL chuyển hướng.
- Hồi quy 7 trang có nhấp: canonical, H1, hreflang không đổi; BlogPosting và BreadcrumbList còn đủ trên các bài; ở trang Nhà thờ Ánh Sáng ảnh bìa có alt, width/height, `fetchpriority="high"`, bản WebP 38 KB; không trang nào thiếu alt. Trang khu `/cong-trinh/` chưa có dữ liệu có cấu trúc (không phải lỗi, ghi để cân nhắc BreadcrumbList sau).
- Quét giọng văn các bài đã sửa: sạch.
- Chưa có: đo tốc độ thật trên production, kiểm cảm ứng trên thiết bị thật (đã thử giả lập mobile 375 px, không tràn ngang).

### Cách hoàn tác

Mọi thay đổi nằm trong commit `08fcdb0` (nhánh `feature/matcat-search-20261216`), đã gộp vào `main` ở `684e0f4`. Bỏ toàn bộ: `git revert -m 1 684e0f4` hoặc revert `08fcdb0`, rồi đẩy lên `main`. Bỏ riêng từng bài: xóa dòng `seoTitle`/`metaDescription` trong phần đầu tệp, trang trở về title và mô tả cũ.

### Đề xuất đo sau triển khai

- So hai giai đoạn **28 ngày trước** và **28 ngày sau** ngày triển khai, cùng loại tìm kiếm Web, lọc từng trang và từng truy vấn.
- Theo dõi nhấp, hiển thị, CTR, vị trí và trạng thái lập chỉ mục (URL Inspection) cho: Nhà thờ Ánh Sáng, Phòng ngủ, ba trang còn cơ hội, `/nghe-thuat/` và hai bài Nghệ thuật P1.
- Không kết luận từ vài lượt hiển thị: trang Nhà thờ Ánh Sáng có 115, các trang khác từ 4 đến 22.
- Hành động của chủ trang sau khi gộp: gửi lại `sitemap-index.xml` (không gửi `/sitemap.xml`); chỉ yêu cầu lập chỉ mục cho vài URL mới sửa nếu muốn, không hàng loạt.
