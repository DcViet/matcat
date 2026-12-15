// Tạo bản WebP thu nhỏ của ảnh trong public/images/ vào public/anh-nho/ (không đưa vào git).
// Chạy tự động mỗi lần dựng trang (xem astro.config.mjs). Ảnh đã có bản mới hơn ảnh gốc thì bỏ qua.
import { readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

export async function taoAnhNho(goc = process.cwd()) {
  const vao = join(goc, 'public', 'images');
  const ra = join(goc, 'public', 'anh-nho');
  mkdirSync(ra, { recursive: true });
  let moi = 0;
  for (const tep of readdirSync(vao)) {
    if (!/\.(jpe?g|png)$/i.test(tep)) continue;
    const nguon = join(vao, tep);
    const ten = tep.replace(/\.(jpe?g|png)$/i, '');
    for (const rong of [480, 960]) {
      const dich = join(ra, `${ten}-${rong}.webp`);
      if (existsSync(dich) && statSync(dich).mtimeMs >= statSync(nguon).mtimeMs) continue;
      try {
        await sharp(nguon).rotate().resize({ width: rong, withoutEnlargement: true }).webp({ quality: 74 }).toFile(dich);
        moi++;
      } catch {
        // ảnh hỏng hoặc định dạng lạ: trang sẽ dùng ảnh gốc
      }
    }
  }
  return moi;
}
