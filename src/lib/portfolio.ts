import cauHinh from '../cauhinh-portfolio.json';
import du_an from '../data/portfolio.json';
import type { Lang } from './i18n';

export type CheDo = 'tat' | 'an' | 'hien';
export const CHE_DO = (['tat', 'an', 'hien'].includes(cauHinh.cheDo) ? cauHinh.cheDo : 'tat') as CheDo;

// "tat": không tạo trang. "an": không có trên menu, sitemap, Google; chỉ vào bằng ký hiệu nhỏ ở chân trang.
// "hien": công khai, có trên menu.
export const CO_PORTFOLIO = CHE_DO !== 'tat';
export const HIEN_TREN_MENU = CHE_DO === 'hien';

type Chu = Record<Lang, string>;
export interface BuocQuyTrinh {
  ten: Chu;
  anh: string[];
  // Bản vẽ, mặt bằng: hiện nguyên tỉ lệ trên nền trắng, không cắt.
  banVe?: boolean;
}
export interface DuAn {
  slug: string;
  so: string;
  title: Chu;
  typology: Chu;
  location: Chu;
  country: Chu;
  status: 'completed' | 'design' | string;
  imageKind: 'photo' | 'render' | string;
  summary: Chu;
  concept: Chu;
  brief: Chu;
  challenges: Chu[];
  solutions: Chu[];
  cover: string;
  // Ảnh mở đầu trang dự án, nếu muốn khác ảnh bìa ở trang danh sách.
  anhDau?: string;
  gallery: string[];
  // Ảnh phụ: hiện nhỏ ở cuối trang, bên dưới các ảnh chính.
  phu?: string[];
  // Quy trình thiết kế: các bước theo thứ tự, mỗi bước vài ảnh.
  quyTrinh?: BuocQuyTrinh[];
}
export const DU_AN = du_an as DuAn[];

// Nhóm để lọc ở trang danh sách (không đổi dữ liệu gốc: gom theo mã dự án).
export const NHOM_LOC = [
  { ma: 'noi-that', vi: 'Nội thất', en: 'Interiors' },
  { ma: 'nha-o', vi: 'Nhà ở', en: 'Houses' },
  { ma: 'an-uong-vui-choi', vi: 'Ăn uống và vui chơi', en: 'Food and play' },
  { ma: 'lam-dep', vi: 'Làm đẹp và studio', en: 'Beauty and studio' },
] as const;
const NHOM_THEO_DU_AN: Record<string, string> = {
  'penthouse-quan-5': 'noi-that',
  'empire-apartment': 'noi-that',
  'celesta-rise': 'noi-that',
  'van-phong': 'noi-that',
  'gv-house': 'nha-o',
  'nha-ben-ho-boi': 'nha-o',
  mervyn: 'an-uong-vui-choi',
  'nha-hang-ba-ria': 'an-uong-vui-choi',
  'kid-tan-binh': 'an-uong-vui-choi',
  'kid-thu-duc': 'an-uong-vui-choi',
  'hacchic-studio': 'lam-dep',
  her: 'lam-dep',
  'thom-esthetic': 'lam-dep',
};
export const nhomCua = (slug: string) => NHOM_THEO_DU_AN[slug] ?? 'noi-that';

// Kích thước ảnh (đọc khi dựng trang) để trình duyệt giữ chỗ trước, trang không giật khi ảnh tải xong.
const boNho = new Map<string, { w: number; h: number } | null>();
export async function kichThuoc(src: string): Promise<{ w: number; h: number } | null> {
  if (boNho.has(src)) return boNho.get(src)!;
  let kq: { w: number; h: number } | null = null;
  try {
    const { default: sharp } = await import('sharp');
    const { join } = await import('node:path');
    const m = await sharp(join(process.cwd(), 'public', src)).metadata();
    if (m.width && m.height) kq = { w: m.width, h: m.height };
  } catch {
    kq = null;
  }
  boNho.set(src, kq);
  return kq;
}
