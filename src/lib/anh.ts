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

// Bài chưa có ảnh bìa thì danh sách dùng sơ đồ đầu tiên trong chính bài đó (không gắn hình chung).
export function soDoTrongBai(body = ''): string | undefined {
  return body.match(/!\[[^\]]*\]\((\/images\/[^)\s]+)/)?.[1];
}
