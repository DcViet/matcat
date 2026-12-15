// Ảnh đại diện: bản thu nhỏ WebP (do tools/anh-nho.mjs tạo vào public/anh-nho/) và hình vẽ dự phòng cho bài chưa có ảnh.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { duong } from './khu';

export const CO_NHO = [480, 960] as const;

const tenNho = (cover: string, rong: number) =>
  `/anh-nho/${cover.replace(/^\/images\//, '').replace(/\.(jpe?g|png|webp)$/i, '')}-${rong}.webp`;

// Trả về src và srcset cho một ảnh bìa. Không có bản thu nhỏ (svg, ảnh ngoài, chưa tạo) thì dùng ảnh gốc.
export function anhBia(cover: string): { src: string; srcset?: string } {
  const goc = cover.startsWith('/') ? duong(cover) : cover;
  if (!cover.startsWith('/images/')) return { src: goc };
  const ds = CO_NHO.filter((r) => existsSync(join(process.cwd(), 'public', tenNho(cover, r))));
  if (ds.length === 0) return { src: goc };
  return { src: duong(tenNho(cover, ds[ds.length - 1])), srcset: ds.map((r) => `${duong(tenNho(cover, r))} ${r}w`).join(', ') };
}

// Hình vẽ dự phòng: chọn theo thẻ và tên bài. Đây là hình minh họa ý, không phải bản vẽ của công trình nào.
const LUAT: [RegExp, string][] = [
  [/đất dốc|đồi/i, 'dat-doc'],
  [/bảo tàng|museum/i, 'mat-cat-bao-tang'],
  [/cầu thang|bậc|stair/i, 'cau-thang'],
  [/giếng|lấy sáng|light well/i, 'gieng-troi'],
  [/sân trong|sân trời|courtyard|sky terrace/i, 'san-trong'],
  [/cửa sổ|window/i, 'cua-so'],
  [/mái|roof/i, 'mai-nha'],
  [/nội thất|căn hộ|phòng|interior|apartment/i, 'noi-that'],
  [/tranh|hội họa|vẽ|nghệ thuật|paint|art/i, 'bo-cuc'],
];
export const TEN_DU_PHONG = ['mat-cat-nha', 'mat-cat-bao-tang', 'dat-doc', 'cua-so', 'cau-thang', 'gieng-troi', 'mai-nha', 'san-trong', 'noi-that', 'bo-cuc', 'phac-thao'];

export function duPhong(data: { title?: string; tags?: string[] }, khu?: string): string {
  const chuoi = [...(data.tags ?? []), data.title ?? ''].join(' | ');
  const m = LUAT.find(([r]) => r.test(chuoi));
  return `/du-phong/${m ? m[1] : khu === 'nghe-thuat' ? 'bo-cuc' : 'mat-cat-nha'}.svg`;
}
