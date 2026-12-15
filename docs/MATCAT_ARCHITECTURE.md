# Cấu trúc trang Mặt Cắt

Astro 5, dựng tĩnh, đăng bằng GitHub Pages. Không có máy chủ riêng, không có tài khoản người đọc.

| Phần | Chỗ |
| --- | --- |
| Nội dung | `src/content/{bai-viet,cong-trinh,nghe-thuat}` |
| Dữ liệu biên tập | `src/data/` (bài nổi bật, cẩm nang, mô hình, sản phẩm) |
| Khung trang, đầu trang, SEO chung | `src/layouts/Base.astro` |
| Trang dùng chung hai ngôn ngữ | `src/components/Trang*.astro`; `src/pages/` chỉ gọi lại với `lang` |
| Chữ giao diện | `src/lib/i18n.ts`, `src/lib/i18n-v2.ts` |
| Giao diện | `src/styles/global.css` (nền tảng), `src/styles/v2.css` (thành phần mới) |
| Script phía người đọc | `src/scripts/` |
| Công cụ | `tools/` (ảnh thu nhỏ, hình dự phòng, kiểm trang, kiểm mô hình, công cụ đăng bài) |

## Dữ liệu trên máy người đọc

`localStorage`: `matcat:kho` (bài đã lưu, tiến độ đọc, cẩm nang theo dõi) và `matcat:tuy` (cỡ chữ, chế độ đêm). Không gửi đi đâu. Người đọc xóa được ở trang Thư viện của tôi.

## Số liệu

`ghiSuKien()` trong `src/scripts/do-luong.ts` phát sự kiện `matcat:su-kien` và chỉ chuyển tiếp nếu trang đã có sẵn gtag, Plausible hoặc Umami. Hiện trang không cài công cụ nào, nên không có gì rời khỏi máy người đọc. Không gửi nội dung người đọc gõ vào ô tìm kiếm.

Sự kiện: `article_view`, `article_read_50`, `article_read_complete`, `article_bookmark`, `article_share`, `search`, `search_no_results`, `related_article_click`, `collection_start`, `collection_complete`, `newsletter_signup_submit`, `interactive_model_start`, `interactive_model_complete`, `download_resource`. Đăng ký thư chỉ đo được lúc bấm gửi, chưa biết có thành công hay không.

## Mô hình "Cửa sổ và góc nhìn"

Hình học ở `src/scripts/goc-nhin.ts`, kiểm bằng `node --experimental-strip-types tools/kiem-mo-hinh.mjs`. Vẽ SVG một tỉ lệ cho cả hai chiều. Giả thiết: sàn ngang mặt vườn, bỏ qua bề dày tường; mắt đứng bằng 0,936 chiều cao người, mắt ngồi bằng 0,45 m cộng 0,44 chiều cao người.

## Sản phẩm số

`src/data/san-pham.json` (đang trống) và `src/lib/san-pham.ts`. Cờ `tinhNang.sanPham` trong `src/cauhinh-site.json` đang tắt; chưa có trang hay thanh toán.

## Những điều cần giữ

- Địa chỉ bài đã đăng không đổi.
- Cẩm nang và bài nổi bật tham chiếu bằng `khu/ten-bai`; tên không tồn tại thì bỏ qua, không làm hỏng bản dựng.
- Trang Portfolio ẩn khỏi Google theo `src/cauhinh-portfolio.json`.
