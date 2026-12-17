// Cẩm nang (hành trình đọc) khai trong src/data/cam-nang.json. Bài viết theo dạng "khu/slug".
// Bài chưa đăng (còn trong hàng đợi) hoặc chưa có bản ở ngôn ngữ đang xem thì tự bỏ qua, không tạo liên kết hỏng.
import CAM_NANG from '../data/cam-nang.json';
import { tatCaBai, duongNgon, phutDoc } from './khu';
import type { Lang } from './i18n';

export type BaiDay = Awaited<ReturnType<typeof tatCaBai>>[number];

export async function cacCamNang(lang: Lang) {
  const bai = await tatCaBai(lang);
  const theoMa = new Map(bai.map((b) => [`${b.khu}/${b.slug}`, b]));
  return CAM_NANG.map((c) => {
    const sections = c.sections
      .map((s) => ({ ten: s.title[lang], bai: s.articles.map((m) => theoMa.get(m)).filter((b): b is BaiDay => Boolean(b)) }))
      .filter((s) => s.bai.length > 0);
    const ds = sections.flatMap((s) => s.bai);
    return {
      id: c.id,
      hienO: c.hienO as string[],
      loiVao: c.loiVao ? { thuTu: c.loiVao.thuTu, ten: c.loiVao[lang] } : undefined,
      hinh: c.alt ? `/anh-cam-nang/${c.id}.webp` : `/du-phong/${c.cover}.svg`,
      alt: c.alt?.[lang] ?? '',
      ten: c.title[lang],
      moTa: c.description[lang],
      duong: duongNgon(lang, lang === 'en' ? `/guides/${c.id}/` : `/cam-nang/${c.id}/`),
      sections,
      bai: ds,
      phut: ds.reduce((t, b) => t + phutDoc(b), 0),
      cacDuong: ds.map((b) => duongNgon(lang, `/${b.khu}/${b.slug}/`)),
    };
  }).filter((c) => c.bai.length > 0);
}
