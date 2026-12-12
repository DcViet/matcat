import { duong, duongNgon, tatCaBai, timKhu } from './khu';
import type { Lang } from './i18n';

// Chỉ mục để ô tìm kiếm chạy trên trình duyệt. Chỉ gồm bài đã đăng; không có Portfolio.
export async function chiMucTimKiem(lang: Lang) {
  const bai = await tatCaBai(lang);
  return bai.map((b) => ({
    u: duongNgon(lang, `/${b.khu}/${b.slug}/`),
    t: b.data.title,
    d: b.data.description,
    k: timKhu(b.khu).ten[lang],
    g: b.data.tags,
    n: b.data.date.toISOString().slice(0, 10),
    ...(b.data.cover ? { a: b.data.cover.startsWith('/') ? duong(b.data.cover) : b.data.cover, al: b.data.coverAlt || b.data.title } : {}),
  }));
}
