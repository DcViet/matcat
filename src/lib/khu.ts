import { getCollection } from 'astro:content';
import type { Lang } from './i18n';

// Ba khu nội dung của trang. `slug` vừa là tên thư mục trong src/content,
// vừa là đường dẫn trên web (giống nhau ở cả hai ngôn ngữ).
export const KHU = [
  {
    slug: 'bai-viet',
    ten: { vi: 'Bài viết', en: 'Essays' },
    moTa: {
      vi: 'Tiểu luận về thiết kế, cách nghĩ và cách học.',
      en: 'Essays on design, ways of thinking and ways of learning.',
    },
  },
  {
    slug: 'cong-trinh',
    ten: { vi: 'Công trình', en: 'Buildings' },
    moTa: {
      vi: 'Đọc một công trình kiến trúc: bối cảnh, ý tưởng, bản vẽ.',
      en: 'Reading a building: its context, its ideas, its drawings.',
    },
  },
  {
    slug: 'nghe-thuat',
    ten: { vi: 'Nghệ thuật', en: 'Art' },
    moTa: {
      vi: 'Tác phẩm, họa sĩ và những bài học vẽ.',
      en: 'Works, artists and lessons in drawing.',
    },
    // Câu dành riêng cho thẻ meta description của trang khu (câu hiển thị trên trang vẫn là moTa).
    moTaMeta: {
      vi: 'Tranh, vườn và những bài học vẽ, đọc từ góc nhìn người làm nhà: Ryōan-ji, Vermeer, vườn Nhật, vườn Ý, cách treo tranh và tập nhìn khoảng trống.',
      en: 'Paintings, gardens and drawing lessons seen by someone who builds houses: Ryōan-ji, Vermeer, Japanese and Italian gardens, hanging art, empty space.',
    },
  },
] as const;

export type KhuSlug = (typeof KHU)[number]['slug'];

export const timKhu = (slug: string) => KHU.find((k) => k.slug === slug)!;

// Bản tiếng Anh của bài `x` nằm ở tệp `en-x.md`; đường dẫn dùng chung `x`.
export const slugBai = (id: string) => id.replace(/^en-/, '');

// Hẹn giờ đăng: bài có `date` ở tương lai thì chưa hiện, tới ngày đó (lúc trang được dựng lại)
// mới tự hiện. `date: 2026-12-10` hiện từ 0 giờ UTC (7 giờ sáng giờ Việt Nam) ngày 10/12; muốn chính xác giờ
// thì viết `date: 2026-12-10T20:30:00+07:00`. Trang được dựng lại theo lịch ở .github/workflows/deploy.yml.
// Muốn xem trước bài hẹn giờ trên máy mình: đặt XEM_TRUOC_BAI_HEN=1 khi dựng trang (không dùng khi đăng).
export const daToiGio = (d: Date) =>
  (typeof process !== 'undefined' && process.env.XEM_TRUOC_BAI_HEN === '1') || d.valueOf() <= Date.now();

// Các bài đã xuất bản của một khu theo ngôn ngữ, mới nhất trước.
export async function baiCuaKhu(slug: KhuSlug, lang: Lang = 'vi') {
  const bai = await getCollection(
    slug,
    ({ data }) => !data.draft && data.lang === lang && daToiGio(data.date),
  );
  return bai
    .map((b) => ({ ...b, khu: slug, slug: slugBai(b.id) }))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function tatCaBai(lang: Lang = 'vi') {
  const nhom = await Promise.all(KHU.map((k) => baiCuaKhu(k.slug, lang)));
  return nhom.flat().sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// Bài này có bản ở ngôn ngữ kia không (để nút chọn ngôn ngữ biết dẫn đi đâu).
export async function coBanDich(khu: KhuSlug, slug: string, lang: Lang) {
  const bai = await baiCuaKhu(khu, lang);
  return bai.some((b) => b.slug === slug);
}

// Phần đường dẫn gốc của trang ('' hoặc '/matcat'), lấy từ `base` trong astro.config.mjs.
export const GOC = import.meta.env.BASE_URL.replace(/\/$/, '');

// Đường dẫn nội bộ: duong('/bai-viet/') -> '/matcat/bai-viet/'.
export const duong = (p: string) => `${GOC}${p}`;

// Đường dẫn theo ngôn ngữ: duongNgon('en', '/bai-viet/') -> '/matcat/en/bai-viet/'.
export const duongNgon = (lang: Lang, p: string) => duong(lang === 'en' ? `/en${p}` : p);

export const ngayThang = (d: Date, lang: Lang = 'vi') =>
  d.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------------------------------------------------------------------------
// Bài liên quan: chọn tự động theo tiêu đề, mô tả, thẻ và người thực hiện,
// nên bài mới đăng (kể cả bài do lịch tự động viết) tự có liên kết hai chiều với bài cũ.
// ---------------------------------------------------------------------------
const TU_DUNG = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'not', 'but', 'you', 'your', 'its',
  'into', 'have', 'has', 'how', 'why', 'what', 'when', 'can', 'all', 'out', 'their', 'they', 'than', 'then',
  'there', 'about', 'over', 'more', 'most', 'one', 'who', 'which', 'will', 'would', 'been', 'also', 'just',
  'only', 'like', 'each', 'such', 'does', 'did', 'get', 'got', 'too', 'very', 'his', 'her', 'she', 'him',
]);

const tachTu = (chuoi: string) =>
  chuoi.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u).filter(Boolean);

type BaiTrongKho = Awaited<ReturnType<typeof tatCaBai>>[number];

// Đặc trưng của một bài: từ đơn và cặp từ liền nhau, có trọng số (tiêu đề và thẻ nặng hơn mô tả).
function dacTrung(b: BaiTrongKho) {
  const d = b.data as { title: string; description: string; tags: string[] };
  const kq = new Map<string, number>();
  const cong = (k: string, v: number) => kq.set(k, (kq.get(k) ?? 0) + v);
  const them = (chuoi: string, trong: number) => {
    const t = tachTu(chuoi);
    for (let i = 0; i < t.length; i++) {
      if (t[i].length >= 3 && !TU_DUNG.has(t[i])) cong(t[i], trong);
      if (i + 1 < t.length && t[i].length >= 2 && t[i + 1].length >= 2) cong(t[i] + ' ' + t[i + 1], trong * 1.5);
    }
  };
  them(d.title, 3);
  them(d.description, 1);
  for (const tag of d.tags) them(tag, 3);
  return kq;
}

const nguoiLam = (b: BaiTrongKho) => {
  const d = b.data as Record<string, any>;
  const ten = String(d.architect ?? d.artist ?? '').toLowerCase().trim();
  // Bỏ chỗ điền tạm ("Tên kiến trúc sư") và chuỗi quá dài (ghi chú dài thay cho tên).
  return ten && !ten.startsWith('tên ') && ten.length <= 40 ? ten : '';
};

// Điểm liên quan của mọi cặp bài (cùng ngôn ngữ), tính một lần cho cả lần dựng.
const bangDiem = new Map<string, Promise<Map<string, { b: BaiTrongKho; diem: number }[]>>>();

async function tinhBangDiem(lang: Lang) {
  const tat = await tatCaBai(lang);
  const vector = new Map(tat.map((b) => [b.khu + '/' + b.slug, dacTrung(b)]));

  // IDF: từ xuất hiện ở ít bài thì nặng hơn.
  const df = new Map<string, number>();
  for (const v of vector.values()) for (const k of v.keys()) df.set(k, (df.get(k) ?? 0) + 1);
  const idf = (k: string) => Math.log((tat.length + 1) / ((df.get(k) ?? 0) + 1)) + 1;
  const trongSo = (v: Map<string, number>) => {
    const w = new Map<string, number>();
    let binhPhuong = 0;
    for (const [k, tf] of v) {
      const x = tf * idf(k);
      w.set(k, x);
      binhPhuong += x * x;
    }
    return { w, chuan: Math.sqrt(binhPhuong) || 1 };
  };
  const tsAll = new Map(tat.map((b) => [b.khu + '/' + b.slug, trongSo(vector.get(b.khu + '/' + b.slug)!)]));

  const kq = new Map<string, { b: BaiTrongKho; diem: number }[]>();
  for (const bai of tat) {
    const goc = tsAll.get(bai.khu + '/' + bai.slug)!;
    const tenGoc = nguoiLam(bai);
    const theGoc = new Set(((bai.data as any).tags as string[]).map((t) => t.toLowerCase()));
    const ds = tat
      .filter((b) => !(b.khu === bai.khu && b.slug === bai.slug))
      .map((b) => {
        const kia = tsAll.get(b.khu + '/' + b.slug)!;
        let tich = 0;
        for (const [k, x] of goc.w) tich += x * (kia.w.get(k) ?? 0);
        let diem = tich / (goc.chuan * kia.chuan);
        for (const t of (b.data as any).tags as string[]) if (theGoc.has(t.toLowerCase())) diem += 0.15;
        if (tenGoc && tenGoc === nguoiLam(b)) diem += 0.3;
        if (b.khu === bai.khu) diem += 0.02;
        return { b, diem };
      })
      .sort((x, y) => y.diem - x.diem || y.b.data.date.valueOf() - x.b.data.date.valueOf());
    kq.set(bai.khu + '/' + bai.slug, ds.slice(0, 14));
  }
  return kq;
}

// Chọn bài liên quan cho từng bài theo thứ tự cố định, và trừ nhẹ điểm những bài đã được chọn nhiều lần,
// để bài ít được trỏ tới cũng có lúc hiện ra. Độ liên quan vẫn là chính (mức trừ có trần), nên bài hiện ra vẫn cùng đề tài.
const bangChon = new Map<string, Promise<Map<string, BaiTrongKho[]>>>();

async function tinhBangChon(lang: Lang, n: number) {
  const diem = await (bangDiem.get(lang) ?? bangDiem.set(lang, tinhBangDiem(lang)).get(lang)!);
  const tat = await tatCaBai(lang);
  const daChon = new Map<string, number>();
  const thuTu = [...tat].sort((x, y) => (x.khu + '/' + x.slug).localeCompare(y.khu + '/' + y.slug));
  const kq = new Map<string, BaiTrongKho[]>();
  for (const bai of thuTu) {
    const id = bai.khu + '/' + bai.slug;
    const ung = (diem.get(id) ?? [])
      .map((x) => ({ ...x, dieuChinh: x.diem - Math.min(0.06 * (daChon.get(x.b.khu + '/' + x.b.slug) ?? 0), 0.3) }))
      .sort((x, y) => y.dieuChinh - x.dieuChinh || y.b.data.date.valueOf() - x.b.data.date.valueOf())
      .slice(0, n)
      .map((x) => x.b);
    for (const b of ung) daChon.set(b.khu + '/' + b.slug, (daChon.get(b.khu + '/' + b.slug) ?? 0) + 1);
    kq.set(id, ung);
  }
  return kq;
}

// Trả về tối đa `n` bài liên quan với `bai` (cùng ngôn ngữ).
export async function baiLienQuan(bai: BaiTrongKho, lang: Lang = 'vi', n = 3) {
  const khoa = lang + ':4';
  if (!bangChon.has(khoa)) bangChon.set(khoa, tinhBangChon(lang, 4));
  const bang = await bangChon.get(khoa)!;
  return (bang.get(bai.khu + '/' + bai.slug) ?? []).slice(0, n);
}

// ---------------------------------------------------------------------------
// Mô tả cho thẻ meta: một hoặc vài câu trọn vẹn, tối đa ~155 ký tự, không cắt bằng "…".
// Bài có `metaDescription` trong phần đầu tệp thì dùng đúng câu đó; không có thì lấy các câu đầu của
// `description` cho tới khi sắp vượt giới hạn.
// ---------------------------------------------------------------------------
export const GIOI_HAN_MO_TA = 155;
const gon = (s: string) => s.replace(/\s+/g, ' ').trim();
export function moTaMeta(mo: string, rieng?: string, gioiHan = GIOI_HAN_MO_TA): string {
  if (rieng) return gon(rieng);
  const d = gon(mo);
  if (d.length <= gioiHan) return d;
  const cau = d.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ỵ"“(])/);
  let kq = cau[0];
  if (kq.length > gioiHan) {
    const c = kq.slice(0, gioiHan);
    const i = Math.max(c.lastIndexOf(', '), c.lastIndexOf(': '), c.lastIndexOf('; '));
    kq = (i > 40 ? c.slice(0, i) : c.slice(0, c.lastIndexOf(' '))).replace(/[\s,;:.\-–]+$/, '') + '.';
  }
  for (let i = 1; i < cau.length; i++) {
    if ((kq + ' ' + cau[i]).length <= gioiHan) kq += ' ' + cau[i];
    else break;
  }
  return kq;
}

// ---------------------------------------------------------------------------
// Thẻ chủ đề: mỗi thẻ có từ 3 bài trở lên (cùng ngôn ngữ) có một trang riêng.
// ---------------------------------------------------------------------------
export const slugThe = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export async function cacThe(lang: Lang = 'vi', toiThieu = 3) {
  const bai = await tatCaBai(lang);
  const nhom = new Map<string, { slug: string; ten: string; bai: typeof bai }>();
  for (const b of bai) {
    for (const t of (b.data as { tags: string[] }).tags) {
      const s = slugThe(t);
      if (!s) continue;
      const m = nhom.get(s) ?? { slug: s, ten: t, bai: [] as typeof bai };
      if (!m.bai.includes(b)) m.bai.push(b);
      nhom.set(s, m);
    }
  }
  return [...nhom.values()]
    .filter((m) => m.bai.length >= toiThieu)
    .sort((a, b) => b.bai.length - a.bai.length || a.ten.localeCompare(b.ten, lang));
}

// ---------------------------------------------------------------------------
// Thời gian đọc ước tính (phút). Tiếng Việt đếm theo tiếng (âm tiết) nên tốc độ tính cao hơn tiếng Anh.
// ---------------------------------------------------------------------------
export function phutDoc(b: { body?: string; data: { lang?: string } }) {
  const chu = (b.body ?? '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1');
  const so = chu.split(/\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;
  return Math.max(1, Math.round(so / (b.data.lang === 'en' ? 220 : 280)));
}
