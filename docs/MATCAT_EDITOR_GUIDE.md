# Cẩm nang cho người viết Mặt Cắt

## Xem thử trên máy

```bash
node node_modules/astro/astro.js dev      # vừa sửa vừa xem, mở địa chỉ hiện ra
node node_modules/astro/astro.js build    # dựng bản thật vào dist/
node tools/kiem-trang.mjs                 # sau khi dựng: tìm liên kết hỏng, hreflang, tiêu đề trùng
```

## Viết một bài

Tệp đặt ở `src/content/<khu>/<ten-bai>.md`, bản tiếng Anh là `en-<ten-bai>.md` cùng thư mục. Phần đầu bài như trước. Có thêm một trường không bắt buộc:

```yaml
updated: 2026-12-20   # chỉ thêm khi sửa nội dung đáng kể; hiện "Cập nhật" ở đầu bài
```

Đề mục `##` và `###` tự thành mục lục khi bài có từ ba đề mục `##`. Thời gian đọc tự tính.

## Bài tuyển chọn ở trang chủ

Sửa `src/data/noi-bat.json`: `chinh` là một bài ảnh lớn, `phu` là 2 hoặc 3 bài phụ, viết dạng `khu/ten-bai`. Bài chưa đăng hoặc viết sai tên thì được bỏ qua, trang tự chọn bài mới có ảnh bìa để thế vào.

## Cẩm nang

Thêm một mục vào `src/data/cam-nang.json`:

```json
{
  "id": "ten-khong-dau",
  "hienO": ["cam-nang"],
  "cover": "cua-so",
  "title": { "vi": "...", "en": "..." },
  "description": { "vi": "...", "en": "..." },
  "sections": [
    { "title": { "vi": "...", "en": "..." }, "articles": ["bai-viet/ten-bai", "cong-trinh/ten-bai"] }
  ]
}
```

- `hienO`: `cam-nang` là hiện trong danh sách cẩm nang, `bat-dau` là hiện ở sáu lối vào trên trang chủ (khi đó thêm `"loiVao": { "thuTu": 1, "vi": "Tôi ...", "en": "I ..." }`).
- `cover`: tên một hình trong `public/du-phong/`, không kèm đuôi.
- Số bài, tổng thời gian, tiến độ và "bài kế tiếp" tự tính. Bài chưa đăng tự ẩn cho tới ngày đăng. Một bài có thể nằm trong nhiều cẩm nang.

## Mô hình

`src/data/mo-hinh.json` liệt kê các mô hình đã làm xong. Mỗi mục có `id`, `title`, `description`, `articles`, và một trong hai:

- `file` + `height`: hình tương tác đơn trong `public/hinh/`;
- `page`: trang riêng (như `cua-so-goc-nhin`).

Chỉ thêm mô hình đã chạy được. Bài nằm trong `articles` sẽ có lời mời thử mô hình.

Để đặt một mô hình vào giữa bài:

```html
<iframe src="/hinh/huong-nha-3d.html" title="Hướng nhà và mặt trời" width="100%" height="520" loading="lazy"></iframe>
```

## Ảnh

- Ảnh bìa và ảnh trong bài để ở `public/images/`. Ảnh thu nhỏ WebP tự tạo mỗi lần dựng trang (`public/anh-nho/`), không cần làm tay.
- Bài không có ảnh bìa sẽ nhận một hình minh họa trong `public/du-phong/`, chọn theo thẻ và tiêu đề. Đó là hình minh họa chung, không phải bản vẽ của công trình nào.
- Luôn ghi `coverAlt` và `coverCredit`.

## Khối biên tập (dán thẳng vào bài Markdown)

Để một dòng trống trước và sau mỗi khối.

**Hình có chú thích và nguồn**

```html
<figure><img src="/images/ten-anh.jpg" alt="Mô tả điều thấy trong ảnh" /><figcaption>Chú thích.<span class="nguon-anh">Nguồn: tác giả, giấy phép.</span></figcaption></figure>
```

**Câu trích lớn**

```html
<blockquote class="trich-lon">Một câu đáng dừng lại.</blockquote>
```

**Ghi chú của người viết**

```html
<aside class="ghi-chu-tac-gia"><p>...</p></aside>
```

**Danh sách cần kiểm ngoài công trường**

```html
<div class="can-kiem"><ul><li>Đo chiều rộng cửa.</li><li>Xem hướng nắng.</li></ul></div>
```

**Mời người đọc tự thử**

```html
<div class="tu-thu"><p><strong>Tự thử.</strong> ...</p></div>
```

**So trước và sau** (hai ảnh cùng kích thước; người đọc kéo thanh để so)

```html
<div class="so-sanh"><img src="/images/truoc.jpg" alt="Trước khi sửa" /><img src="/images/sau.jpg" alt="Sau khi sửa" /></div>
```

**Bảng so sánh**: dùng bảng Markdown thường. **Chú thích chân trang**: viết `câu văn.[^1]` rồi ở cuối bài `[^1]: nguồn`. **Danh sách tài liệu**: đặt trong `<div class="tai-lieu">`.

## Đăng ký nhận thư

Chưa nối dịch vụ gửi thư: nút đăng ký mở ứng dụng thư của người đọc. Khi có dịch vụ, điền địa chỉ nhận vào `dangKyTin.action` trong `src/cauhinh-site.json`.
