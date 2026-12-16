import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Phần đầu (frontmatter) chung cho mọi bài.
const chung = z.object({
  title: z.string(),
  description: z.string(),
  // Câu trọn vẹn (tối đa ~155 ký tự) dành cho thẻ meta description; bỏ trống thì lấy các câu đầu của description.
  metaDescription: z.string().optional(),
  // Tiêu đề riêng cho kết quả tìm kiếm (thẻ <title>), dùng nguyên văn: tự ghi tên trang nếu muốn. Bỏ trống: lấy title + " · Mặt Cắt".
  seoTitle: z.string().optional(),
  date: z.coerce.date(),
  // Ngày sửa nội dung đáng kể (tùy chọn): hiện ở đầu bài và ghi vào dữ liệu có cấu trúc.
  updated: z.coerce.date().optional(),
  draft: z.boolean().default(false),
  // Bản tiếng Anh nằm cạnh bản tiếng Việt, tên tệp có tiền tố `en-` (en-kimbell-kahn.md).
  lang: z.enum(['vi', 'en']).default('vi'),
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
  coverCredit: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

const tep = (thuMuc: string) =>
  glob({ pattern: '**/*.md', base: `./src/content/${thuMuc}` });

export const collections = {
  'bai-viet': defineCollection({ loader: tep('bai-viet'), schema: chung }),
  'cong-trinh': defineCollection({
    loader: tep('cong-trinh'),
    schema: chung.extend({
      architect: z.string().optional(),
      location: z.string().optional(),
      year: z.string().optional(),
    }),
  }),
  'nghe-thuat': defineCollection({
    loader: tep('nghe-thuat'),
    schema: chung.extend({
      artist: z.string().optional(),
      medium: z.string().optional(),
      year: z.string().optional(),
    }),
  }),
};
