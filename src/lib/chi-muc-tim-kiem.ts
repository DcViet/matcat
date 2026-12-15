import { duong, duongNgon, tatCaBai, timKhu, phutDoc, slugThe } from './khu';
import { anhBia, soDoTrongBai } from './anh';
import MO_HINH from '../data/mo-hinh.json';
import type { Lang } from './i18n';

// Các tiếng khác nhau trong thân bài (bỏ chú thích ẩn, thẻ HTML và địa chỉ liên kết): đủ để tìm theo nội dung
// mà tệp vẫn gọn, vì không lưu lặp lại và không lưu cả câu.
const tuTrongBai = (body = '') =>
  [
    ...new Set(
      body
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\]\([^)]*\)/g, ' ')
        .toLowerCase()
        .split(/[^\p{L}\p{N}]+/u)
        .filter((x) => x.length > 1),
    ),
  ].join(' ');

// Chỉ mục để ô tìm kiếm chạy trên trình duyệt. Chỉ gồm bài đã đăng; không có Portfolio.
export async function chiMucTimKiem(lang: Lang) {
  const bai = await tatCaBai(lang);
  return bai.map((b) => ({
    u: duongNgon(lang, `/${b.khu}/${b.slug}/`),
    t: b.data.title,
    d: b.data.description,
    k: timKhu(b.khu).ten[lang],
    z: b.khu,
    g: b.data.tags,
    s: b.data.tags.map(slugThe),
    n: b.data.date.toISOString().slice(0, 10),
    p: phutDoc(b),
    h: MO_HINH.some((m) => m.articles.includes(`${b.khu}/${b.slug}`)) || /<iframe[^>]+-3d\.html/.test(b.body ?? '') ? 1 : 0,
    c: tuTrongBai(b.body),
    a: b.data.cover ? anhBia(b.data.cover).src : duong(soDoTrongBai(b.body) ?? '/og.png'),
    al: b.data.cover ? b.data.coverAlt || b.data.title : '',
  }));
}
