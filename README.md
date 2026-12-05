# Mặt Cắt

Trang viết về kiến trúc, nghệ thuật và cách nghĩ. Dựng bằng [Astro](https://astro.build), nội dung viết bằng Markdown.

## Chạy thử trên máy

```bash
npm install
npm run dev
```

Mở http://localhost:4321/.

## Viết bài mới

Mỗi bài là một tệp `.md` trong `src/content/`:

| Khu | Thư mục | Tệp mẫu |
| --- | --- | --- |
| Bài viết | `src/content/bai-viet/` | `dong-tu-mo-ra-kha-nang.md` |
| Công trình | `src/content/cong-trinh/` | `mau-cong-trinh.md` |
| Nghệ thuật | `src/content/nghe-thuat/` | `mau-tac-pham.md` |

1. Sao chép tệp mẫu, đặt tên không dấu, nối bằng gạch ngang (ví dụ `nha-tho-da.md`). Tên tệp là đường dẫn của bài.
2. Sửa phần đầu tệp (giữa hai dòng `---`): `title`, `description`, `date`.
3. Bài có `draft: true` sẽ không hiện trên trang. Đổi thành `false` khi viết xong.
4. Ảnh đặt trong `public/images/` và gọi bằng `/images/ten-anh.jpg`. Ghi nguồn ảnh ở `coverCredit`.

Có thể mở thư mục `src/content/` bằng Obsidian để viết.

### Hẹn giờ đăng bài

Muốn đăng trước, hẹn ngày hiện bài: viết xong bài, **đặt `date` là ngày muốn bài hiện** (ví dụ `date: 2026-12-10`) rồi đẩy lên như bình thường. Bài có `date` ở tương lai chưa hiện ở đâu cả (trang chủ, danh sách khu, RSS, sitemap, bài liên quan, đường dẫn riêng đều chưa có). Tới ngày đó, lần dựng trang kế tiếp tự đưa bài lên.

- Trang được dựng lại tự động hai lần mỗi ngày (8 giờ 30 và 20 giờ 30 giờ Việt Nam), do GitHub chạy, không cần bật máy. Mỗi lần đẩy bài lên cũng dựng lại.
- `date: 2026-12-10` hiện ở lần dựng 8 giờ 30 sáng ngày 10/12. Muốn hiện lúc 20 giờ 30: `date: 2026-12-10T20:30:00+07:00`. Giờ có thể lệch vài phút đến nửa tiếng vì GitHub xếp hàng.
- Muốn dời hoặc hủy hẹn: sửa `date` (hoặc đặt `draft: true`) rồi đẩy lên.
- Bài ở bản tiếng Anh (`en-...md`) hẹn riêng bằng `date` của nó; nên để cùng ngày với bản Việt.
- Bài hẹn giờ chỉ liên kết tới bài đã hiện hoặc hẹn sớm hơn nó.

## Xuất bản

Trang chạy tại https://matcat.blog (GitHub Pages; địa chỉ cũ dcviet.github.io/matcat tự chuyển sang). Mỗi lần đẩy mã lên nhánh `main`, GitHub tự build và cập nhật trang (xem `.github/workflows/deploy.yml`):

```bash
git add -A
git commit -m "Thêm bài mới"
git push
```

Khi chuyển sang tên miền riêng, đổi `SITE` và `BASE` ở đầu `astro.config.mjs`.
